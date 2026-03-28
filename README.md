# Zinfinite Dispatch Board v6

This version expands the starter app with:
- live GPS tracking page (Google Maps embed starter)
- driver check calls page
- BOL / POD upload page using Firebase Storage
- DAT / Truckstop broker integration center UI
- invoice generator starter
- rate confirmation snapshot page elements
- profit dashboard
- factoring readiness tracking

## Firebase setup
Add the same Firebase variables from `.env.example`.

## Storage
Enable Firebase Storage so document uploads work.

Example Storage rule for authenticated users while testing:

```txt
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /documents/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

## Important note on DAT / Truckstop / factoring
This package includes the workflow screens and placeholders for those integrations.
Live broker and factoring connections still require your vendor credentials and the exact API/provider you want to use.


## Responsive update
This version includes a mobile/tablet-friendly sidebar drawer, responsive spacing, touch-friendly tables, and iPhone/Android-safe layout behavior for desktop, tablet, and phone screens.


Includes Vercel SPA rewrites and Firebase-safe demo mode when environment variables are not set.


New in this version: preferred brokers and shippers management, plus improved logo display across the app.


Branding update: full logo integration, branded loading screen, favicon/app icons, web manifest, service worker, business contact strip, and updated color palette.


Fuel estimator update: calculates estimated gallons and fuel cost per load using the nearest weekly EIA on-highway diesel price for the pickup region and pickup week.


Carrier Profiles added: store carrier business info, truck identification fields, and trailer/capacity details with add/remove support in the app.


Header update: added a top fuel price widget showing current EIA diesel price, region, and pickup week.


## Firestore live mode for carriers and preferred contacts
This package now connects these sections to Firestore when Firebase environment variables are present:

- `carriers`
- `preferredContacts`

In demo mode, both sections still fall back to local browser storage.

### Required Firestore collections
Create these collections in Firestore:
- `carriers`
- `preferredContacts`

### Firestore rules starter
```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /carriers/{docId} {
      allow read, write: if request.auth != null;
    }
    match /preferredContacts/{docId} {
      allow read, write: if request.auth != null;
    }
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null &&
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin";
    }
  }
}
```


## Firestore live mode for loads
This package now connects the Dispatch Board to Firestore when Firebase environment variables are present.

### Required Firestore collection
Create:
- `loads`

### Example load document
```json
{
  "id": "10854",
  "broker": "TQL",
  "pickup": "Atlanta, GA",
  "delivery": "Dallas, TX",
  "driver": "Andre",
  "status": "In Transit",
  "rate": 2800,
  "odh": 35,
  "loadedMiles": 781,
  "ddh": 18,
  "truckMpg": 7.2,
  "truckNumber": "T001",
  "trailer": "40FT Flatbed",
  "pickupDate": "2026-03-20",
  "deliveryDate": "2026-03-22",
  "dispatcher": "Tasha Jones",
  "commodity": "Industrial equipment",
  "currentLocation": "Atlanta, GA",
  "driverPay": 720,
  "otherCost": 130
}
```

### Firestore rules addition
```txt
match /loads/{docId} {
  allow read, write: if request.auth != null;
}
```


## Live Firebase Storage + Firestore metadata for documents
This package now uploads documents to Firebase Storage and writes document metadata to the Firestore `documents` collection when Firebase is connected.

### Required Firebase resources
Create or enable:
- Storage bucket
- Firestore collection: `documents`
- Firestore collection: `loads`

### Firestore document metadata example
```json
{
  "loadId": "10854",
  "type": "BOL",
  "fileName": "bol_10854.pdf",
  "storagePath": "documents/10854/bol/1712345678-bol_10854.pdf",
  "downloadURL": "https://...",
  "uploadedBy": "authenticated-user",
  "uploadedAt": "server timestamp"
}
```

### Firestore rules addition
```txt
match /documents/{docId} {
  allow read, write: if request.auth != null;
}
```

### Storage rules starter
```txt
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /documents/{allPaths=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```


## Firestore live mode for check calls
This package now connects Driver Check Calls to Firestore when Firebase environment variables are present.

### Required Firestore collection
Create:
- `checkCalls`

### Example check call document
```json
{
  "id": "CC-10854-01",
  "loadId": "10854",
  "driver": "Andre",
  "type": "Morning Check Call",
  "scheduledAt": "2026-03-21T12:00",
  "status": "Due",
  "notes": "Confirm current location, loaded status, and next fuel stop."
}
```

### Firestore rules addition
```txt
match /checkCalls/{docId} {
  allow read, write: if request.auth != null;
}
```


## Firestore live mode for dashboard and finance
This package now connects the Dashboard and Finance pages to Firestore load data when Firebase environment variables are present.

### Live metrics now sourced from `loads`
- total revenue
- fuel cost
- gallons
- CPM loaded
- CPM with deadhead
- gross profit
- average margin
- ready-to-factor counts

### Firestore requirement
Create:
- `loads`

### Firestore rules addition
```txt
match /loads/{docId} {
  allow read, write: if request.auth != null;
}
```


## Live Firestore admin user management
This package upgrades the Admin Panel to manage Firestore user profiles directly in-app.

### What the Admin Panel can do now
- read users from the `users` collection
- create or update a Firestore user profile by UID
- change roles in-app
- delete Firestore user profiles
- store driver-specific fields like:
  - `truckNumber`
  - `trailerType`
  - `driverStatus`

### Important limitation
This manages Firestore user profiles, not Firebase Authentication account creation.
To let someone sign in, create the Authentication user in Firebase Authentication first, then use that UID in the Admin Panel or Firestore.

### Required Firestore collection
Create:
- `users`

### Example user profile document
```json
{
  "name": "Dispatcher User",
  "email": "dispatcher@zinfinitelogistics.com",
  "role": "dispatcher",
  "truckNumber": "",
  "trailerType": "",
  "driverStatus": ""
}
```

### Firestore rules
```txt
match /users/{userId} {
  allow read: if request.auth != null;
  allow write: if request.auth != null &&
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == "admin";
}
```


## Route-based mileage formulas for loads
This package upgrades the load form so mileage can be calculated from addresses.

### New address fields
- `shipperAddress`
- `receiverAddress`
- `originDeadheadAddress`
- `destinationDeadheadAddress`

### Formula behavior
- `O-DH` = route miles from `originDeadheadAddress` to `shipperAddress`
- `LOADED MILES` = route miles from `shipperAddress` to `receiverAddress`
- `D-DH` = route miles from `receiverAddress` to `destinationDeadheadAddress`
- `ALL MILES` = `O-DH + LOADED MILES + D-DH`
- `CPM (LOADED MILES)` = `Rate / LOADED MILES`
- `CPM (LOADED MILES) W/ DH` = `Rate / ALL MILES`

### Google Maps requirement
To auto-calculate miles from addresses, add this environment variable:
```env
VITE_GOOGLE_MAPS_API_KEY=your_google_maps_routes_api_key
```

This key must have Google Maps billing enabled and the Routes API enabled in your Google Cloud project.

Without that key, the load form still works, but route-mile auto-calculation will not run and you can enter O-DH, LOADED MILES, and D-DH manually.


## Auto-route mode for Pickup and Delivery labels
This package adds an auto-route mode toggle on the load form.

### When auto-route mode is ON
- `Pickup` is auto-filled from the shipper address
- `Delivery` is auto-filled from the receiver address
- those label fields are locked from manual editing
- route miles auto-recalculate when address fields change

### When auto-route mode is OFF
- `Pickup` and `Delivery` can be edited manually
- you can still click `Calculate Route Miles` to refresh O-DH, LOADED MILES, and D-DH
