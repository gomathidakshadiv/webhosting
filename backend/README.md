# Prana & Earth Yoga Sanctuary — Backend

Node.js + Express.js backend providing studio catalog data, live weekly class availability, mat reservations & cancellations, newsletter subscriptions, breathwork cycle logging, and studio inquiries, while serving the frontend static files.

## Quick Start

```bash
cd backend
npm install
npm start
```

Open `http://localhost:3000` in your browser.

## Run Tests

```bash
cd backend
npm test
```

## API Endpoints

- `GET /api/health` — Service health status
- `GET /api/studio/classes` — Signature classes (optional `?category=flow|restorative|breath`)
- `GET /api/studio/teachers` — Studio instructors
- `GET /api/studio/memberships` — Membership & class pack plans
- `GET /api/studio/summary` — Live studio availability & counts
- `GET /api/schedule` — Weekly schedule (optional `?day=Mon&style=flow`)
- `GET /api/schedule/:id` — Single session details
- `GET /api/bookings` — List bookings (optional `?email=...`)
- `POST /api/bookings` — Reserve a mat or membership pass (decrements session `spots`)
- `DELETE /api/bookings/:id` — Cancel a reservation and restore session `spots`
- `GET /api/newsletter` — List newsletter subscribers
- `POST /api/newsletter` — Subscribe to Sunday Sanctuary Notes
- `GET /api/wellness/breath-logs` — Total 4-4-6 breathing cycles logged
- `POST /api/wellness/breath-logs` — Record completed breath cycles (`{ "cycles": 1 }`)
- `POST /api/wellness/inquiries` — Submit a studio inquiry
