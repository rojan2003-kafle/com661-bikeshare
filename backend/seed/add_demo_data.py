"""
Adds demo data for the newer features, so the pages are not empty:
  - station reviews  (only from riders who really rode from or to that station)
  - bought passes    (expired, used up and active)
  - past bookings    (collected, missed and cancelled)

Run it once, after importing the main seed data:
    cd backend
    python seed/add_demo_data.py

It is safe to run again - it stops if the demo data is already there.
"""
import os, sys, random, secrets
from datetime import timedelta
from bson import ObjectId

# let this script import globals.py and utils.py from the backend folder
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import globals
from utils import next_id, now

random.seed(661)
NOW = now()

if globals.counters.find_one({"_id": "demo_data_added"}):
    print("Demo data is already in the database - nothing to do.")
    sys.exit(0)

riders = {u["user_id"]: u["name"] for u in globals.users.find({"role": "rider"}, {"user_id": 1, "name": 1})}
demo_rider = globals.users.find_one({"email": "rider@bikeshare.test"}, {"user_id": 1})
demo_rider_id = demo_rider["user_id"] if demo_rider else None
completed = list(globals.rentals.find({"status": "completed", "user_id": {"$in": list(riders)}}))


# ---------------------------------------------------------------- reviews
COMMENTS = {
    5: ["Always plenty of bikes here, never had to wait.",
        "Great location right by the station, perfect for my commute.",
        "Bikes are in really good condition and the docks work every time.",
        "My go-to station. Quick to unlock and easy to find.",
        "Love the e-bikes here, always well charged.",
        "Spotless and well kept. Five stars."],
    4: ["Good station, just gets a bit busy in the morning rush.",
        "Handy spot. Occasionally full at the end of the day.",
        "Nice bikes, one dock was a bit stiff but otherwise fine.",
        "Reliable most of the time, would recommend.",
        "Good choice of standard and electric bikes."],
    3: ["It's okay. Often only one or two bikes left after 8am.",
        "Average - the bikes are fine but the docks can be slow.",
        "Useful location but hard to find a free dock in the evening."],
    2: ["Frequently empty when I need a bike.",
        "Two of the bikes had flat tyres when I visited.",
        "Docks are often full, had to ride to the next station."],
    1: ["Never any bikes here in the morning.",
        "The bike I got had a broken chain. Not great.",
        "Station was full twice this week and I was charged extra minutes finding another."],
}

# where each rider has completed rides (start or end station) and when they last rode there
rode_at = {}
for r in completed:
    for st in (r["start_station_id"], r.get("end_station_id")):
        if st:
            key = (st, r["user_id"])
            rode_at[key] = max(rode_at.get(key, r["end_time"]), r["end_time"])

by_station = {}
for (st, uid), last_ride in rode_at.items():
    if uid != demo_rider_id:           # keep Rider Demo free to try reviewing themselves
        by_station.setdefault(st, []).append((uid, last_ride))

# the busiest stations get reviews; three of them get poor ones for the admin "lowest rated" list
busiest = sorted(by_station, key=lambda st: len(by_station[st]), reverse=True)[:70]
poor = set(random.sample(busiest[20:], 3))

review_count = 0
for st in busiest:
    station = globals.stations.find_one({"station_id": st}, {"reviews": 1})
    if station is None:
        continue
    already = {rv["user_id"] for rv in station.get("reviews", [])}
    candidates = [c for c in by_station[st] if c[0] not in already]
    random.shuffle(candidates)
    new_reviews = []
    for uid, last_ride in candidates[:random.randint(2, 5)]:
        if st in poor:
            stars = random.choices([1, 2, 3], weights=[45, 40, 15])[0]
        else:
            stars = random.choices([5, 4, 3, 2], weights=[45, 38, 12, 5])[0]
        created = min(last_ride + timedelta(hours=random.randint(1, 72)), NOW - timedelta(hours=1))
        new_reviews.append({"_id": ObjectId(), "user_id": uid, "name": riders[uid], "stars": stars,
                            "comment": random.choice(COMMENTS[stars]), "created_at": created})
    if new_reviews:
        globals.stations.update_one({"station_id": st}, {"$push": {"reviews": {"$each": new_reviews}}})
        review_count += len(new_reviews)


# ---------------------------------------------------------------- passes
PLANS = {   # same plans as blueprints/passes/passes.py
    "single_30": ("30-minute ride", 2.00, 1, 30, 1),
    "single_60": ("1-hour ride", 3.50, 1, 60, 1),
    "bundle_5": ("5-ride bundle", 8.00, 5, 30, 30),
    "weekly": ("Weekly pass", 10.00, None, 30, 7),
    "monthly": ("Monthly pass", 25.00, None, 45, 30),
}
CARDS = ["visa", "mastercard", "amex"]


def add_pass(uid, plan_id, valid_from, status, rides_left=None):
    name, price, rides, minutes, days = PLANS[plan_id]
    if plan_id == "monthly" and not globals.passes.find_one({"user_id": uid, "plan": "monthly"}):
        price = 20.00                   # 20% off the first monthly pass
    globals.passes.insert_one({
        "pass_id": next_id("passes", globals.passes, "pass_id", "P", 5),
        "user_id": uid, "plan": plan_id, "name": name,
        "included_minutes": minutes,
        "rides_left": rides_left if rides_left is not None else rides,
        "valid_from": valid_from, "valid_until": valid_from + timedelta(days=days),
        "status": status,
        "payment": {"payment_id": "pi_test_" + secrets.token_hex(8), "amount": price, "currency": "GBP",
                    "method": "card", "card_brand": random.choice(CARDS), "status": "succeeded",
                    "paid_at": valid_from},
    })


pass_count = 0
others = [uid for uid in riders if uid != demo_rider_id]
# finished passes from the last two months
for uid in random.sample(others, 30):
    plan_id = random.choice(list(PLANS))
    start = NOW - timedelta(days=random.randint(35, 65), hours=random.randint(0, 23))
    rides = PLANS[plan_id][2]
    if rides is not None and random.random() < 0.6:
        add_pass(uid, plan_id, start, "used_up", rides_left=0)
    else:
        add_pass(uid, plan_id, start, "expired", rides_left=rides and random.randint(0, rides))
    pass_count += 1
# passes that are still active today
for uid in random.sample(others, 10):
    plan_id = random.choice(["weekly", "monthly", "bundle_5"])
    start = NOW - timedelta(days=random.randint(0, 5), hours=random.randint(1, 12))
    add_pass(uid, plan_id, start, "active",
             rides_left=random.randint(2, 4) if plan_id == "bundle_5" else None)
    pass_count += 1
# Rider Demo gets one old pass in "previous passes" and no active one, so buying can be shown live
if demo_rider_id:
    add_pass(demo_rider_id, "bundle_5", NOW - timedelta(days=45), "used_up", rides_left=0)
    pass_count += 1


# ---------------------------------------------------------------- bookings
stations = list(globals.stations.find({}, {"_id": 0, "station_id": 1, "name": 1}))
station_name = {s["station_id"]: s["name"] for s in stations}


def add_booking(uid, station_id, start_at, status, bike_type="any", rental_id=None):
    globals.bookings.insert_one({
        "booking_id": next_id("bookings", globals.bookings, "booking_id", "B", 5),
        "user_id": uid, "station_id": station_id, "station_name": station_name.get(station_id, station_id),
        "bike_type": bike_type, "start_at": start_at, "status": status,
        "created_at": start_at - timedelta(hours=random.randint(3, 48)), "rental_id": rental_id,
    })


booking_count = 0
# collected bookings: linked to a real completed ride that started at the booked station
for r in random.sample(completed, 25):
    if r["user_id"] == demo_rider_id or not r.get("start_time"):
        continue
    start_at = r["start_time"].replace(second=0, microsecond=0) - timedelta(minutes=random.randint(2, 12))
    add_booking(r["user_id"], r["start_station_id"], start_at, "collected", r.get("bike_type", "any"),
                r["rental_id"])
    booking_count += 1
# missed and cancelled bookings
for uid in random.sample(others, 20):
    start_at = (NOW - timedelta(days=random.randint(2, 40))).replace(minute=random.choice([0, 15, 30, 45]),
                                                                   second=0, microsecond=0)
    add_booking(uid, random.choice(stations)["station_id"], start_at,
                random.choice(["missed", "cancelled", "cancelled"]),
                random.choice(["any", "standard", "electric"]))
    booking_count += 1
# Rider Demo: one missed and one cancelled booking in "past bookings"
if demo_rider_id:
    for days, status in [(6, "missed"), (3, "cancelled")]:
        start_at = (NOW - timedelta(days=days)).replace(hour=8, minute=30, second=0, microsecond=0)
        add_booking(demo_rider_id, random.choice(stations)["station_id"], start_at, status)
        booking_count += 1


globals.counters.insert_one({"_id": "demo_data_added", "at": NOW})
print(f"Added {review_count} reviews, {pass_count} passes and {booking_count} bookings.")