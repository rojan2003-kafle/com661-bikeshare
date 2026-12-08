"""
Sets up the bikeshare database in one step:
  1. loads the five collections from seed/data (users, stations, bikes,
     rentals, maintenance_reports)
  2. moves all the dates forward (in whole days) so the newest record is
     from the last 24 hours - the dashboard and history always look current
  3. creates the 2dsphere index used by "stations near me" and the
     full-station suggestions
  4. adds the demo reviews, passes and bookings (seed/add_demo_data.py)

MongoDB must be running on mongodb://127.0.0.1:27017 first.

Run it from the backend folder, with the virtual environment active:
    python seed/setup_database.py

Any existing "bikeshare" database is replaced, so it always starts clean.
"""
import os, sys, runpy
from datetime import datetime, timedelta, timezone
from bson import json_util

BACKEND = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(BACKEND, "seed", "data")
sys.path.insert(0, BACKEND)
import globals

COLLECTIONS = ["users", "stations", "bikes", "rentals", "maintenance_reports"]

try:
    globals.client.admin.command("ping")
except Exception:
    print("Cannot connect to MongoDB at 127.0.0.1:27017 - please start MongoDB and try again.")
    sys.exit(1)

def all_dates(value):
    """every datetime inside a document, including inside lists and sub-documents"""
    if isinstance(value, datetime):
        yield value
    elif isinstance(value, dict):
        for v in value.values():
            yield from all_dates(v)
    elif isinstance(value, list):
        for v in value:
            yield from all_dates(v)


def shift(value, delta):
    if isinstance(value, datetime):
        return value + delta
    if isinstance(value, dict):
        return {k: shift(v, delta) for k, v in value.items()}
    if isinstance(value, list):
        return [shift(v, delta) for v in value]
    return value


data = {}
for name in COLLECTIONS:
    with open(os.path.join(DATA, name + ".json"), encoding="utf-8") as f:
        data[name] = json_util.loads(f.read())     # understands {"$date": ...} and {"$oid": ...}

# move every date forward by whole days (so the times of day stay the same)
newest = max(d.replace(tzinfo=d.tzinfo or timezone.utc)
             for docs in data.values() for doc in docs for d in all_dates(doc))
days = (datetime.now(timezone.utc) - newest).days
delta = timedelta(days=max(days, 0))

print("Replacing the bikeshare database...")
globals.client.drop_database("bikeshare")

for name, docs in data.items():
    globals.db[name].insert_many([shift(doc, delta) for doc in docs])
    print(f"  {name:<20} {len(docs):>5} documents")
if delta:
    print(f"  dates moved forward by {delta.days} days")

globals.stations.create_index([("location", "2dsphere")])
print("  2dsphere index created on stations.location")

print("Adding demo reviews, passes and bookings...")
runpy.run_path(os.path.join(BACKEND, "seed", "add_demo_data.py"), run_name="__main__")

print("Done. Start the API with:  python app.py")
