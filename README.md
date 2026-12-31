# Campus Programme

CSC337 Advanced Web Technologies · Muhammad Zain Nadeem · FA23-BCS-111

Variant 1 pairs campus events with reservations. The final frontend uses Next.js App Router, TypeScript, Tailwind, NextAuth Credentials and TanStack Query. Next.js Route Handlers and shared server-side operations run on Vercel and persist events and reservations in Neon PostgreSQL. The live application no longer calls Render. The interface includes selectable photographic event covers, interactive programme previews, role-aware navigation, searchable staff reservations, and visual student passes. The original Express/Socket.IO service and Vite midterm client remain in the repository as legacy reference code.

## Live application

[Open Campus Programme](https://campus-programme.vercel.app) · [Health check](https://campus-programme.vercel.app/api/health)

![Campus Programme home](evidence/home.png)

## Run locally

Use Node.js 22 or newer. From the repository root in PowerShell:

```powershell
npm ci
Copy-Item .env.example .env.local
```

Set independent random values for NEXTAUTH_SECRET and JWT_SECRET in .env.local. Set NEXTAUTH_URL=http://localhost:3000. Configure DATABASE_URL for a development PostgreSQL database, or set LOCAL_PG_DIR=./.campus-pg for local embedded PostgreSQL (PGlite). Run `npm run dev` and open http://localhost:3000. No separate API process is required.

| Role | Username | Password |
| --- | --- | --- |
| Student | student1 | pass1234 |
| Staff | staff1 | pass1234 |

Browse or search public events, open an event and reserve seats. The student desk shows the reservation during submission. A capacity conflict removes the temporary item and displays the API message. Staff can confirm, complete or cancel eligible reservations.

## Staff event management

Sign in as staff1 and choose **Manage events** in the navigation. Select **Create event** to open the accessible dialog. Enter a name, venue, local start time, description and seat capacity, then choose a cover from four curated photos or Automatic. The image choice is stored in PostgreSQL and appears on catalogue cards, details and student passes. Edit an event from its card, or use the delete confirmation dialog. Active bookings block deletion and set the minimum capacity. The catalogue and detail pages reflect successful changes. The only accounts are student1 and staff1.

## Using the redesigned workspace

- **Student** — browse the catalogue, search, sort by upcoming date, available seats or name, then reserve. My pass separates upcoming reservations from history and shows cover, date, venue, seat count and status.
- **Staff** — use status filters and search on Reservations. The table becomes readable cards on mobile. Confirm pending requests, complete confirmed visits, or cancel eligible requests to release seats.
- **Navigation** — the current page is highlighted, staff management links appear only for staff, and signed-in users can sign out from any page.
- **Feedback** — loading skeletons, empty states, success messages, inline validation and exact API conflict messages explain what is happening. Sign-in checks the integrated backend and database readiness before authenticating.

Cover selection uses bundled, optimized images. It does not upload files or depend on external image URLs. Existing events automatically retain their previous cover selection behavior during the database migration.

## Midterm review

The submitted service correctly separated events and reservations, held seats while pending, released seats on cancellation, invalidated the catalogue cache and scoped private Socket.IO updates. Its authenticated catalogue, email login, unversioned routes and Vite UI differed from the final specification. The original README referenced documentation missing from the submission.

The v1 routes now provide public search and pagination, username login, validation with 422, the required roles and a staff desk. The deployed Next.js backend preserves the reservation and transition rules. The separate legacy Express routes and Socket.IO service are retained only for the midterm client. Seeded events have stable URLs and event edits validate dates and capacities. Production stores events and reservations in Neon PostgreSQL. Row locks and transactions keep seat counts consistent across concurrent requests. The seed marker prevents a restart from re-creating deleted events. Local development uses embedded PostgreSQL (PGlite) when DATABASE_URL is absent and LOCAL_PG_DIR is explicitly configured. Tests use a separate ephemeral database.

## API and observability

| Method | Path | Access |
| --- | --- | --- |
| POST | /api/v1/auth/login | Public; username and password |
| GET | /api/v1/resources?page=1&limit=3&q=studio&sort=upcoming | Public |
| GET | /api/v1/resources/:id | Public |
| POST | /api/v1/bookings | Student; resourceId and quantity |
| GET | /api/v1/bookings/mine | Student |
| GET | /api/v1/bookings | Staff |
| PATCH | /api/v1/bookings/:id/status | Staff; status |

NextAuth stores the API token in its encrypted session cookie. Route Handlers check the role, and shared backend operations independently validate the API token and permissions. Server Components call the shared backend directly; browser clients use same-origin API routes. GET /api/health checks backend initialization and PostgreSQL connectivity, returning status, uptime, timestamp and dependencies.api, with HTTP 200 when healthy and 503 when unavailable. Pino logs request start and completion with the correlation ID provided or generated by middleware. Use `curl.exe -i -H "x-correlation-id: exam-FA23-BCS-111" https://campus-programme.vercel.app/api/health` to check the live service.

## Tests

Run `npm run build`, `npx playwright install chromium`, then `npm test`. To use installed Microsoft Edge on Windows, set `$env:PLAYWRIGHT_CHANNEL='msedge'`. Playwright starts the production Next.js server on port 3100 with an isolated PGlite database; it does not start Express. The eight tests comprise two component tests, three health tests, two existing student/staff browser workflows and one integrated API test. Coverage includes login, reservation persistence, optimistic rollback, event CRUD, permissions, responsive behavior, API validation and concurrent last-seat requests (one 201 and one 409). Migration verification passed the build and all eight tests. Existing screenshots and evidence files are retained from earlier runs; they are not newly captured migration evidence.

## Deployment

Deploy the repository root to the existing Vercel project using the Next.js preset. Configure DATABASE_URL (the pooled Neon connection), JWT_SECRET, NEXTAUTH_URL and NEXTAUTH_SECRET in Vercel's environment settings. Keep the same database and secrets during migration to preserve stored data and token compatibility. API_BASE_URL is no longer used. Both the site and /api/health URLs remain unchanged. Render is not required by the deployed application; its old service has not been deleted. The original midterm code can still be run separately for reference.

See [backend migration details](BACKEND_MIGRATION.md).

See [rendering decisions](DECISIONS.md) and [submission evidence](evidence/).

| Evidence | Current application view |
| --- | --- |
| [Home](evidence/home.png) | Interactive photographic programme preview |
| [Catalogue](evidence/catalogue.png) | Event images, search and pagination |
| [Event details](evidence/event.png) | Venue, date and availability |
| [Student dashboard](evidence/dashboard.png) | Visual passes, upcoming/history filters and booking form |
| [Staff desk](evidence/staff.png) | Status filters and responsive reservation table |
| [Event management](evidence/event-management.png) | Searchable event cards |
| [Event editor](evidence/event-editor.png) | Accessible dialog and persistent image picker |
| [Mobile staff desk](evidence/staff-mobile.png) | Reservation cards on a narrow screen |
| [Mobile](evidence/mobile.png) | Responsive homepage |
| [Tests](evidence/tests.png) | Passing npm test output |
| [Logs](evidence/logs.txt) | Live health response and correlated request logs |

