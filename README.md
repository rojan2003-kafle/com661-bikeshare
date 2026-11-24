# Smart Bike Share London

A full-stack bike sharing and maintenance application for London, built for **COM661 Full Stack Development**.

Riders find a docking station, reserve or book a bike, ride, return it to any station with a free dock and pay by the minute or with a pass. Mechanics see reported faults and fix them. Admins manage stations and bikes, moderate reviews and see revenue and usage reports.

- **Back end:** Python, Flask and MongoDB - a REST API at `http://127.0.0.1:5001/api/v1.0`
- **Front end:** Angular, Bootstrap 5 and Leaflet - a single-page app at `http://localhost:4200`

---

## Features

### Riders
- Browse and search 120 docking stations by name or zone, with live bikes and free docks
- Traffic-light labels: green (4+ bikes), amber (1-3) and red (none), the same on the list and the map
- Map with stations near you and a walking route with distance and time to the chosen station
- Reserve a bike for 10 minutes, unlock it, or hire one straight away ("Ride now")
- Book a bike for later - from 15 minutes up to 7 days ahead (dates in the past are rejected)
- Return to any station; if it is full, the nearest stations with free docks are suggested
- Pay as you go, or buy a pass (single rides, 5-ride bundle, weekly, monthly) that covers the unlock fee and the first minutes of every ride
- Ride history with payment labels, receipts and test-card payments
- Rate a station after a ride and read other riders' reviews
- Report a faulty bike, which takes it out of service straight away

### Mechanics
- Open faults with filters, assign a fault, add, edit and delete repair notes, resolve it
- History of resolved faults with time to fix, and a list of bikes with repeat faults

### Admins
- Dashboard: revenue, rides by bike type, zone, hour and weekday, most popular routes
- Rebalancing suggestions (which stations are nearly empty or full) with a one-click "Move bikes"
- Manage stations and bikes (add, edit, delete) with validation
- Review moderation: ratings summary, lowest-rated stations, search and delete reviews
- Look up any ride by ID and refund a payment

---

## Project structure

```
bikeshare_api/
├── backend/
│   ├── app.py                  Flask app - registers the blueprints and error handlers
│   ├── globals.py              MongoDB connection and collections
│   ├── utils.py                validation, pagination and ID helpers
│   ├── decorators.py           jwt_required and role_required
│   ├── blueprints/             one folder per part of the API
│   │   ├── auth/  stations/  bikes/  rentals/  payments/
│   │   ├── maintenance/  admin/  reviews/  passes/  bookings/
│   ├── seed/
│   │   ├── data/               JSON files for mongoimport
│   │   ├── generate_data.py    script that generated the JSON files
│   │   └── add_demo_data.py    adds reviews, passes and bookings
│   ├── postman/                Postman collections and test results
│   └── requirements.txt
└── frontend/
    ├── public/images/          bike and station pictures
    └── src/app/
        ├── components/         one folder per page or reusable component
        ├── services/           one service per part of the API
        ├── guards/             route guard for logged-in users and roles
        └── interceptors/       adds the login token to API requests
```

---

## What you need

- **Python** 3.9 or newer
- **MongoDB** Community Server running on `mongodb://127.0.0.1:27017`, plus the MongoDB Database Tools (`mongoimport`) and `mongosh`
- **Node.js** 20 or newer and npm
- **Angular CLI** 20: `npm install -g @angular/cli`

---

## Setup

### 1. Back end

```bash
cd backend
python3 -m venv ../venv
source ../venv/bin/activate          # Windows: ..\venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Database

Import the data into a database called `bikeshare`:

```bash
cd backend
mongoimport --db bikeshare --collection users               --file seed/data/users.json               --jsonArray
mongoimport --db bikeshare --collection stations            --file seed/data/stations.json            --jsonArray
mongoimport --db bikeshare --collection bikes               --file seed/data/bikes.json               --jsonArray
mongoimport --db bikeshare --collection rentals             --file seed/data/rentals.json             --jsonArray
mongoimport --db bikeshare --collection maintenance_reports --file seed/data/maintenance_reports.json --jsonArray
```

Create the geospatial index used by "stations near me" and the full-station suggestions:

```bash
mongosh bikeshare --eval 'db.stations.createIndex({ location: "2dsphere" })'
```

Add the demo reviews, passes and bookings (with the virtual environment active):

```bash
python seed/add_demo_data.py
```

### 3. Front end

```bash
cd frontend
npm install
```

---

## Running the application

Use two terminal windows.

**Back end** (port 5001):
```bash
cd backend
source ../venv/bin/activate
python app.py
```

**Front end** (port 4200):
```bash
cd frontend
ng serve
```

Then open **http://localhost:4200**.

---

## Demo accounts

| Role     | Email                     | Password       |
|----------|---------------------------|----------------|
| Rider    | rider@bikeshare.test      | `Rider123!`    |
| Mechanic | mechanic@bikeshare.test   | `Mechanic123!` |
| Admin    | admin@bikeshare.test      | `Admin123!`    |

New users can also sign up on the Register page - every new account is a rider.

### Test cards

Payments are simulated - no real card details are used.

| Card                                           | Result                       |
|------------------------------------------------|------------------------------|
| `pm_card_visa`, `pm_card_mastercard`, `pm_card_amex` | Payment succeeds       |
| `pm_card_chargedeclined`                       | Declined                     |
| `pm_card_visa_chargedeclinedinsufficientfunds` | Declined - insufficient funds |

---

## Pricing

| Bike     | Unlock | Per minute |
|----------|--------|------------|
| Standard | £1.00  | 5p         |
| Electric | £1.00  | 20p        |

Rides that start in the outer zone get 10% off. A pass replaces the unlock fee and includes free minutes on every ride. The first monthly pass is 20% off.

---

## API

All endpoints start with `http://127.0.0.1:5001/api/v1.0`. Log in with Basic Auth on `POST /auth/login` and send the returned token in the `x-access-token` header. Errors are returned as JSON: `{"error": "...", "status": 400}`.

| Area | Endpoints |
|------|-----------|
| Auth | `POST /auth/register` · `POST /auth/login` · `POST /auth/logout` · `GET /auth/me` |
| Stations | `GET /stations` (search, zone, min_bikes, pn, ps) · `GET /stations/nearby` · `GET /stations/{id}` · `POST`, `PUT`, `DELETE /stations` (admin) |
| Reviews | `GET`, `POST /stations/{id}/reviews` · `GET`, `PUT`, `DELETE /stations/{id}/reviews/{review_id}` |
| Bikes | `GET /bikes` · `GET /bikes/{id}` · `POST`, `PUT`, `DELETE /bikes` (admin) |
| Rentals | `POST /reservations` · `PATCH /reservations/{id}/cancel` · `POST /rentals` (ride now) · `POST /rentals/{id}/unlock` · `POST /rentals/{id}/return` · `GET /rentals/current` · `GET /rentals/history` · `GET /rentals/{id}` |
| Bookings | `POST /bookings` · `GET /bookings/mine` · `PATCH /bookings/{id}/cancel` · `POST /bookings/{id}/collect` |
| Passes | `GET /passes/plans` · `POST /passes/buy` · `GET /passes/mine` |
| Payments | `POST /payments/create` · `GET /payments/{rental_id}` · `POST /payments/{rental_id}/refund` (admin) |
| Maintenance | `POST /maintenance/report` · `GET /maintenance/open` · `GET /maintenance/resolved` · `GET /maintenance/{id}` · `PATCH /maintenance/{id}/assign` · `PATCH /maintenance/{id}/resolve` · notes: `GET`, `POST /maintenance/{id}/notes`, `GET`, `PUT`, `DELETE /maintenance/{id}/notes/{note_id}` |
| Admin | `GET /admin/revenue` · `GET /admin/analytics` · `GET /admin/rebalancing` · `GET /admin/repeat-faults` · `GET /admin/reviews` |

---

## Testing

The API is tested with two Postman collections in `backend/postman/`:

| Collection | Requests | Tests |
|------------|----------|-------|
| Smart Bike Sharing API (automated tests) | 104 | 357 |
| `Smart_Bike_Sharing_New_Features.postman_collection.json` | 78 | 257 |

Every test passes. Each request checks the status code and response time, and error cases check that a JSON error message is returned. The new-features collection registers a fresh test rider on every run, so it can be run again at any time.

Run a collection in Postman with **Run collection**, or from the terminal with Newman while the back end is running:

```bash
cd backend/postman
npx newman run Smart_Bike_Sharing_New_Features.postman_collection.json
```

Saved results: `Postman_Test_Results.json` and `Postman_Test_Results_New_Features.json`.
