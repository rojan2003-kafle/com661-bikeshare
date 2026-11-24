from datetime import datetime, timedelta, timezone
from flask import Blueprint, g
import globals
from decorators import jwt_required, role_required
from utils import ApiError, respond, get_data, require_fields, parse_enum, check_id, next_id, now
from blueprints.rentals.rentals import (grab_bike, new_rental, check_no_open_rental,
                                        expire_old_reservations, MIN_BATTERY)

bookings_bp = Blueprint("bookings_bp", __name__)

MIN_NOTICE = timedelta(minutes=15)     # book at least 15 minutes ahead
MAX_AHEAD = timedelta(days=7)          # and no more than 7 days ahead
COLLECT_WINDOW = timedelta(minutes=15) # collect from 15 min before to 15 min after the booked time
MAX_UPCOMING = 3                       # a rider can hold up to 3 future bookings
BIKE_TYPES = ["any", "standard", "electric"]


def parse_start(value):
    """validate the TYPE (a real date and time) and the RANGE (not in the past, not too far ahead)"""
    text = str(value).strip().replace("Z", "+00:00")      # Python 3.9 doesn't read a trailing Z
    try:
        start = datetime.fromisoformat(text)
    except ValueError:
        raise ApiError(400, "'start_at' must be a date and time like 2026-12-01T08:30:00Z")
    if start.tzinfo is None:
        start = start.replace(tzinfo=timezone.utc)
    start = start.astimezone(timezone.utc)
    t = now()
    if start < t:
        raise ApiError(400, "You can't book a ride in the past - choose a later date and time")
    if start < t + MIN_NOTICE:
        raise ApiError(400, "Please book at least 15 minutes ahead (or use Reserve / Ride now)")
    if start > t + MAX_AHEAD:
        raise ApiError(400, "You can book up to 7 days ahead")
    return start


def mark_missed(user_id):
    """bookings nobody collected within the window become 'missed' (lazy, like reservations)"""
    globals.bookings.update_many(
        {"user_id": user_id, "status": "upcoming", "start_at": {"$lt": now() - COLLECT_WINDOW}},
        {"$set": {"status": "missed"}})


def find_booking(booking_id):
    check_id(booking_id, "B", "booking")
    booking = globals.bookings.find_one({"booking_id": booking_id}, {"_id": 0})
    if booking is None:
        raise ApiError(404, f"Booking {booking_id} not found")
    if booking["user_id"] != g.user_id and g.role != "admin":
        raise ApiError(403, "This booking belongs to another user")
    return booking


# ---------- POST: book a ride for later ----------
@bookings_bp.route("/bookings", methods=["POST"])
@role_required("rider")
def create_booking():
    data = get_data()
    require_fields(data, ["station_id", "start_at"])
    station_id = check_id(str(data["station_id"]).strip(), "ST", "station")
    station = globals.stations.find_one({"station_id": station_id}, {"_id": 0, "name": 1})
    if station is None:
        raise ApiError(404, f"Station {station_id} not found")
    start = parse_start(data["start_at"])
    bike_type = parse_enum(data.get("bike_type", "any"), "bike_type", BIKE_TYPES)

    mark_missed(g.user_id)
    upcoming = list(globals.bookings.find({"user_id": g.user_id, "status": "upcoming"}))
    if len(upcoming) >= MAX_UPCOMING:
        raise ApiError(409, f"You already have {MAX_UPCOMING} upcoming bookings - cancel one first")
    for b in upcoming:
        if abs(b["start_at"] - start) < timedelta(hours=1):
            raise ApiError(409, f"You already have a booking ({b['booking_id']}) within an hour of that time")

    booking = {"booking_id": next_id("bookings", globals.bookings, "booking_id", "B", 5),
               "user_id": g.user_id, "station_id": station_id, "station_name": station["name"],
               "bike_type": bike_type, "start_at": start, "status": "upcoming",
               "created_at": now(), "rental_id": None}
    globals.bookings.insert_one(booking)
    booking.pop("_id", None)
    return respond({"message": f"Booked at {station['name']} for {start.strftime('%d %b %Y %H:%M')} UTC",
                    "booking": booking}, 201)


# ---------- GET: my bookings ----------
@bookings_bp.route("/bookings/mine", methods=["GET"])
@jwt_required
def my_bookings():
    mark_missed(g.user_id)
    upcoming = list(globals.bookings.find({"user_id": g.user_id, "status": "upcoming"}, {"_id": 0})
                    .sort("start_at", 1))
    t = now()
    for b in upcoming:
        # can the rider collect it right now?
        b["can_collect"] = b["start_at"] - COLLECT_WINDOW <= t <= b["start_at"] + COLLECT_WINDOW
    past = list(globals.bookings.find({"user_id": g.user_id, "status": {"$ne": "upcoming"}}, {"_id": 0})
                .sort("start_at", -1).limit(10))
    return respond({"upcoming": upcoming, "past": past}, 200)


# ---------- PATCH: cancel ----------
@bookings_bp.route("/bookings/<string:booking_id>/cancel", methods=["PATCH"])
@jwt_required
def cancel_booking(booking_id):
    mark_missed(g.user_id)
    booking = find_booking(booking_id)
    if booking["status"] != "upcoming":
        raise ApiError(409, f"Only upcoming bookings can be cancelled - this one is {booking['status']}")
    globals.bookings.update_one({"booking_id": booking_id}, {"$set": {"status": "cancelled"}})
    return respond({"message": "Booking cancelled"}, 200)


# ---------- POST: collect - turn the booking into a 10-minute reservation ----------
@bookings_bp.route("/bookings/<string:booking_id>/collect", methods=["POST"])
@role_required("rider")
def collect_booking(booking_id):
    mark_missed(g.user_id)
    booking = find_booking(booking_id)
    if booking["status"] != "upcoming":
        raise ApiError(409, f"This booking is {booking['status']}")
    t = now()
    if t < booking["start_at"] - COLLECT_WINDOW:
        raise ApiError(409, "Too early - you can collect from 15 minutes before your booked time")
    expire_old_reservations()
    check_no_open_rental(g.user_id)

    # pick a usable bike of the requested type at the station
    query = {"station_id": booking["station_id"], "status": "available"}
    if booking["bike_type"] != "any":
        query["type"] = booking["bike_type"]
    for bike in globals.bikes.find(query, {"_id": 0}):
        if bike["type"] == "electric" and (bike["battery_level"] or 0) < MIN_BATTERY:
            continue
        try:
            taken = grab_bike(bike["bike_id"], "reserved")      # atomic, like a normal reservation
        except ApiError:
            continue                                            # someone else got it first - try the next
        rental = new_rental(taken, "reserved")
        globals.bookings.update_one({"booking_id": booking_id},
                                    {"$set": {"status": "collected", "rental_id": rental["rental_id"]}})
        return respond({"message": f"Bike {taken['bike_id']} is reserved for you for 10 minutes",
                        "rental": rental}, 201)
    raise ApiError(409, f"Sorry - no {'' if booking['bike_type'] == 'any' else booking['bike_type'] + ' '}"
                        f"bikes are free at {booking['station_name']} right now")