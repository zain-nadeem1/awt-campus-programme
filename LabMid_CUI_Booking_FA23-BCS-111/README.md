# CUI Campus Resource Booking Service — No Database Version

**Variant 1: Event (A) → Reservation (B)** · Capacity conflict: HTTP `409` · Live event: `seats:changed`.

## Stack
- React + Vite frontend
- Node.js + Express REST API
- JavaScript in-memory arrays for users, events and reservations (**no database**)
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
The API starts at `http://localhost:4000`. The backend creates demo accounts and four sample events automatically in memory.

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
| Admin | `admin@cui.edu.pk` | `ChangeMe123!` |
| Staff | `staff@cui.edu.pk` | `Staff123!` |
| Student | `student@cui.edu.pk` | `Student123!` |

Sign in as staff to publish, edit and delete events. Sign in as student to reserve seats and manage their own reservations. Admin can also create accounts through `POST /api/auth/users`.

## Important limitation: volatile data
Users, events and reservations are stored in the backend process's memory. They are recreated from the demo defaults every time the backend starts. Any accounts created during a session, new events, and reservations are lost when the backend stops or restarts. The cache is also process-local and expires after 30 seconds. This is intentional for a temporary, database-free development/demo version.

## Core behaviour
- Students can browse events, reserve seats, view their own reservations and cancel pending/confirmed reservations.
- Staff/admin can publish and manage events and view/manage all reservations.
- A reservation is created as `pending`; valid transitions are `pending → confirmed → completed` or `pending/confirmed → cancelled`.
- Pending reservations hold seats. Cancellation releases the seats.
- If requested seats exceed availability, the API returns `409 No seats left`.
- `seats:changed` broadcasts updated public availability; `reservation:updated` goes only to the student owner and staff/admin rooms.
- The catalogue uses a 30-second in-memory cache, invalidated after changes.

## API and design documentation
See the [terminal API contract and review](../README.md) and [rendering decisions](../DECISIONS.md).

## Before production
Replace in-memory storage with a persistent database and implement durable transactions/concurrency control. In-memory storage is not suitable for multi-instance deployment or permanent records.
