# CUI Campus Resource Booking Service

**Variant 1: Event (A) → Reservation (B)** · Capacity conflict: HTTP `409` · Live event: `seats:changed`.

## Stack
- React + Vite frontend
- Node.js + Express REST API
- Neon PostgreSQL stores events and reservations. Two fixed users authenticate with stable account IDs.
- Node.js in-memory TTL cache for the event catalogue (30 seconds)
- Socket.IO for live availability and private reservation updates
- JWT authentication and role-based authorization

## Requirements
Node.js 20.13 or newer. **MongoDB, MongoDB Atlas, MongoDB Compass, Redis and Docker are not required.**

## Run locally (Windows PowerShell)

### 1. Backend
Open PowerShell in the project folder:
```powershell
cd server
Copy-Item .env.example .env
npm install
npm run dev
```
The API starts at `http://localhost:4000`. The backend creates demo accounts and four sample events on first initialization.

### 2. Frontend
Open a second PowerShell window in the project folder:
```powershell
cd client
Copy-Item .env.example .env
npm install
npm run dev
```
Open the Vite URL shown in the terminal, usually `http://localhost:5173`.

## Demo accounts
| Role | Email | Password |
|---|---|---|
| Staff | `staff1@cui.edu.pk` | `pass1234` |
| Student | `student1@cui.edu.pk` | `pass1234` |

Sign in as staff to publish, edit and delete events. Sign in as student to reserve seats and manage their own reservations.

## Persistent data
Production reads DATABASE_URL from the Render environment. Local development uses embedded PostgreSQL. Events and reservations survive API restarts.

## Core behaviour
- Students can browse events, reserve seats, view their own reservations and cancel pending/confirmed reservations.
- Staff can publish and manage events and view/manage all reservations.
- A reservation is created as `pending`; valid transitions are `pending → confirmed → completed` or `pending/confirmed → cancelled`.
- Pending reservations hold seats. Cancellation releases the seats.
- If requested seats exceed availability, the API returns `409 No seats left`.
- `seats:changed` broadcasts updated public availability; `reservation:updated` goes only to the student owner and staff rooms.
- The catalogue uses a 30-second in-memory cache, invalidated after changes.

## API and design documentation
See the [terminal API contract and review](../README.md) and [rendering decisions](../DECISIONS.md).
