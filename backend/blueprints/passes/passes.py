import secrets
from datetime import timedelta
from flask import Blueprint, g
import globals
from decorators import jwt_required, role_required
from utils import ApiError, respond, get_data, require_fields, parse_enum, next_id, now
from blueprints.payments.payments import SUCCEED, DECLINE

passes_bp = Blueprint("passes_bp", __name__)

# ---------- the plans a rider can choose ----------
# minutes = free minutes included in EACH ride (longer rides pay the normal per-minute rate after that)
# rides   = how many rides the pass covers (None = unlimited while it is valid)
PLANS = {
    "payg":      {"name": "Pay as you go", "price": 0.00, "rides": None, "minutes": 0, "days": 0,
                  "description": "No upfront cost. £1 to unlock, then 5p a minute (standard) or 20p a minute (electric)."},
    "single_30": {"name": "30-minute ride", "price": 2.00, "rides": 1, "minutes": 30, "days": 1,
                  "description": "One ride with the first 30 minutes included. Valid for 24 hours."},
    "single_60": {"name": "1-hour ride", "price": 3.50, "rides": 1, "minutes": 60, "days": 1,
                  "description": "One ride with the first hour included. Valid for 24 hours."},
    "bundle_5":  {"name": "5-ride bundle", "price": 8.00, "rides": 5, "minutes": 30, "days": 30,
                  "description": "Five rides of up to 30 minutes each. Valid for 30 days.",
                  "offer": "Save 20% compared with five single rides"},
    "weekly":    {"name": "Weekly pass", "price": 10.00, "rides": None, "minutes": 30, "days": 7,
                  "description": "Unlimited rides for 7 days, first 30 minutes of every ride included."},
    "monthly":   {"name": "Monthly pass", "price": 25.00, "rides": None, "minutes": 45, "days": 30,
                  "description": "Unlimited rides for 30 days, first 45 minutes of every ride included.",
                  "offer": "20% off your first monthly pass"},
}
BUYABLE = [p for p in PLANS if p != "payg"]
FIRST_MONTHLY_DISCOUNT = 0.20


def price_for(user_id, plan_id):
    """the price this user pays - first-time monthly buyers get the intro offer"""
    price = PLANS[plan_id]["price"]
    if plan_id == "monthly" and (user_id is None or
                                 globals.passes.count_documents({"user_id": user_id, "plan": "monthly"}) == 0):
        price = round(price * (1 - FIRST_MONTHLY_DISCOUNT), 2)
    return price


def find_active_pass(user_id):
    """the rider's current pass, or None. Passes past their end date are marked expired first."""
    globals.passes.update_many({"user_id": user_id, "status": "active", "valid_until": {"$lt": now()}},
                               {"$set": {"status": "expired"}})
    return globals.passes.find_one({"user_id": user_id, "status": "active"}, {"_id": 0})


def use_pass(active_pass):
    """called when a ride ends: take one ride off a ride pass / bundle"""
    if active_pass["rides_left"] is None:            # unlimited pass
        return
    left = active_pass["rides_left"] - 1
    globals.passes.update_one({"pass_id": active_pass["pass_id"]},
                              {"$set": {"rides_left": left, "status": "used_up" if left == 0 else "active"}})


# ---------- GET the plans (public) ----------
@passes_bp.route("/passes/plans", methods=["GET"])
def list_plans():
    plans = []
    for plan_id, plan in PLANS.items():
        plans.append({"id": plan_id, **plan, "buyable": plan_id != "payg",
                      "intro_price": price_for(None, plan_id) if plan_id == "monthly" else None})
    return respond({"currency": "GBP", "plans": plans}, 200)


# ---------- POST: buy a pass with a test card ----------
@passes_bp.route("/passes/buy", methods=["POST"])
@role_required("rider")
def buy_pass():
    data = get_data()
    require_fields(data, ["plan"])
    plan_id = parse_enum(data["plan"], "plan", BUYABLE)
    method = parse_enum(data.get("payment_method", "pm_card_visa"), "payment_method",
                        list(SUCCEED) + list(DECLINE))

    current = find_active_pass(g.user_id)
    if current:
        raise ApiError(409, f"You already have an active {current['name']} until "
                            f"{current['valid_until'].strftime('%d %b %Y %H:%M')} - use it up first")
    if method in DECLINE:
        raise ApiError(402, f"Payment declined: {DECLINE[method]}")

    plan = PLANS[plan_id]
    price = price_for(g.user_id, plan_id)
    t = now()
    new_pass = {
        "pass_id": next_id("passes", globals.passes, "pass_id", "P", 5),
        "user_id": g.user_id, "plan": plan_id, "name": plan["name"],
        "included_minutes": plan["minutes"], "rides_left": plan["rides"],
        "valid_from": t, "valid_until": t + timedelta(days=plan["days"]),
        "status": "active",
        "payment": {"payment_id": "pi_test_" + secrets.token_hex(8), "amount": price, "currency": "GBP",
                    "method": "card", "card_brand": SUCCEED[method], "status": "succeeded", "paid_at": t},
    }
    globals.passes.insert_one(new_pass)
    new_pass.pop("_id", None)
    return respond({"message": f"{plan['name']} bought for £{price:.2f}", "pass": new_pass}, 201)


# ---------- GET my passes ----------
@passes_bp.route("/passes/mine", methods=["GET"])
@jwt_required
def my_passes():
    active = find_active_pass(g.user_id)
    history = list(globals.passes.find({"user_id": g.user_id}, {"_id": 0}).sort("valid_from", -1))
    return respond({"active": active, "history": history}, 200)