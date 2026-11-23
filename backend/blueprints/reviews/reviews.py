from bson import ObjectId
from flask import Blueprint, g
import globals
from decorators import jwt_required
from utils import (ApiError, respond, get_data, require_fields, parse_int, parse_str,
                   check_id, now)

reviews_bp = Blueprint("reviews_bp", __name__)


def find_station(station_id):
    check_id(station_id, "ST", "station")
    station = globals.stations.find_one({"station_id": station_id},
                                        {"_id": 0, "station_id": 1, "name": 1, "reviews": 1})
    if station is None:
        raise ApiError(404, f"Station {station_id} not found")
    station.setdefault("reviews", [])      # stations start with no reviews
    return station


def check_review_id(review_id):
    if not ObjectId.is_valid(review_id):
        raise ApiError(400, f"Invalid review ID '{review_id}'")
    return ObjectId(review_id)


def find_review(station_id, review_oid):
    for review in find_station(station_id)["reviews"]:
        if review["_id"] == review_oid:
            return review
    raise ApiError(404, f"Review {review_oid} not found")


def parse_review(data):
    """validate type AND range: stars must be a whole number 1-5, comment 3-500 characters"""
    require_fields(data, ["stars", "comment"])
    return parse_int(data["stars"], "stars", 1, 5), parse_str(data["comment"], "comment", 3, 500)


# ---------- GET all reviews for a station (public) + average rating ----------
@reviews_bp.route("/stations/<string:station_id>/reviews", methods=["GET"])
def get_reviews(station_id):
    station = find_station(station_id)
    reviews = sorted(station["reviews"], key=lambda r: r["created_at"], reverse=True)
    stars = [r["stars"] for r in reviews]
    return respond({"station_id": station_id, "count": len(reviews),
                    "average_rating": round(sum(stars) / len(stars), 1) if stars else None,
                    "reviews": reviews}, 200)


@reviews_bp.route("/stations/<string:station_id>/reviews/<string:review_id>", methods=["GET"])
def get_one_review(station_id, review_id):
    return respond(find_review(station_id, check_review_id(review_id)), 200)


# ---------- POST: add a review (one per user per station) ----------
@reviews_bp.route("/stations/<string:station_id>/reviews", methods=["POST"])
@jwt_required
def add_review(station_id):
    station = find_station(station_id)
    # only riders who have finished a ride from or to this station can review it
    ridden_here = globals.rentals.find_one({
        "user_id": g.user_id, "status": "completed",
        "$or": [{"start_station_id": station_id}, {"end_station_id": station_id}]})
    if ridden_here is None:
        raise ApiError(403, "You can review a station after completing a ride from or to it")
    if any(r["user_id"] == g.user_id for r in station["reviews"]):
        raise ApiError(409, "You have already reviewed this station - edit or delete your review instead")
    stars, comment = parse_review(get_data())
    user = globals.users.find_one({"user_id": g.user_id}, {"name": 1})
    review = {"_id": ObjectId(), "user_id": g.user_id,
              "name": user["name"] if user else g.user_id,
              "stars": stars, "comment": comment, "created_at": now()}
    # $push adds the review to the station's reviews array (sub-document)
    globals.stations.update_one({"station_id": station_id}, {"$push": {"reviews": review}})
    return respond({"message": "Review added", "review": review}, 201)


# ---------- PUT: edit your own review ----------
@reviews_bp.route("/stations/<string:station_id>/reviews/<string:review_id>", methods=["PUT"])
@jwt_required
def edit_review(station_id, review_id):
    oid = check_review_id(review_id)
    if find_review(station_id, oid)["user_id"] != g.user_id:
        raise ApiError(403, "You can only edit your own review")
    stars, comment = parse_review(get_data())
    # the positional operator $ means "the array element that matched the query"
    globals.stations.update_one({"station_id": station_id, "reviews._id": oid},
                                {"$set": {"reviews.$.stars": stars, "reviews.$.comment": comment,
                                          "reviews.$.edited_at": now()}})
    return respond({"message": "Review updated", "review": find_review(station_id, oid)}, 200)


# ---------- DELETE: your own review, or any review if you are an admin ----------
@reviews_bp.route("/stations/<string:station_id>/reviews/<string:review_id>", methods=["DELETE"])
@jwt_required
def delete_review(station_id, review_id):
    oid = check_review_id(review_id)
    if find_review(station_id, oid)["user_id"] != g.user_id and g.role != "admin":
        raise ApiError(403, "You can only delete your own review")
    # $pull removes the matching element from the array
    globals.stations.update_one({"station_id": station_id}, {"$pull": {"reviews": {"_id": oid}}})
    return respond({}, 204)