# Campus Programme

CSC337 Advanced Web Technologies · Muhammad Zain Nadeem · FA23-BCS-111

Variant 1 pairs campus events with reservations. The final frontend uses Next.js App Router, TypeScript, Tailwind, NextAuth Credentials and TanStack Query. The Express backend runs on Render and persists events and reservations in Neon PostgreSQL. The interface includes selectable photographic event covers, interactive programme previews, role-aware navigation, searchable staff reservations, and visual student passes. The Express service also powers the original Vite midterm client.

## Live application

[Open Campus Programme](https://campus-programme.vercel.app) · [Health check](https://campus-programme.vercel.app/api/health)

![Campus Programme home](evidence/home.png)

## Run locally

Use Node.js 22 or newer. From the repository root in PowerShell:

```powershell
npm ci
npm --prefix LabMid_CUI_Booking_FA23-BCS-111/server ci
Copy-Item .env.example .env.local
Copy-Item LabMid_CUI_Booking_FA23-BCS-111/server/.env.example LabMid_CUI_Booking_FA23-BCS-111/server/.env
```

Set independent random values for NEXTAUTH_SECRET in .env.local and JWT_SECRET in the API .env. Generate each value with `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`. Run `npm run api` and `npm run dev` in two terminals. Open http://localhost:3000.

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
- **Feedback** — loading skeletons, empty states, success messages, inline validation and exact API conflict messages explain what is happening. Sign-in checks service readiness and displays a wake-up message while the free Render service starts.

Cover selection uses bundled, optimized images. It does not upload files or depend on external image URLs. Existing events automatically retain their previous cover selection behavior during the database migration.

## Midterm review

The submitted service correctly separated events and reservations, held seats while pending, released seats on cancellation, invalidated the catalogue cache and scoped private Socket.IO updates. Its authenticated catalogue, email login, unversioned routes and Vite UI differed from the final specification. The original README referenced documentation missing from the submission.

The v1 routes now provide public search and pagination, username login, validation with 422, the required roles and a staff desk. Both API versions share the reservation and transition handlers. The legacy routes and Socket.IO service still support the midterm client. Seeded events have stable URLs and event edits validate dates and capacities. Production stores events and reservations in Neon PostgreSQL. Row locks and transactions keep seat counts consistent across concurrent requests. The seed marker prevents a restart from re-creating deleted events. Local development uses embedded PostgreSQL (PGlite) in the ignored .campus-pg folder when DATABASE_URL is absent. Tests use a separate ephemeral database.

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

NextAuth stores the API token in its encrypted session cookie. The proxy reads it server-side and checks the role. The Express routes independently enforce permissions. The Next.js health endpoint retries transient gateway/network failures within a 45-second total budget and returns 503 if the API remains unavailable. The Vercel function permits 60 seconds; sign-in allows two readiness probes with a 50-second client timeout each, then shows a retry message. This handles ordinary free Render wake-up delays but does not hide a genuine backend outage. Use `curl.exe -i -H "x-correlation-id: exam-FA23-BCS-111" http://localhost:3000/api/health` to correlate the front and back end logs.

## Tests

Run `npm run build`, `npx playwright install chromium`, then `npm test`. To use installed Microsoft Edge on Windows, set `$env:PLAYWRIGHT_CHANNEL='msedge'`. The browser test starts its own API and production frontend on ports 4100 and 3100. Component tests exercise form validation and availability. Two browser tests cover login, reservation persistence after reload, conflict feedback and rollback, staff event creation/editing/deletion, saved cover selection, inline validation, status filters, mobile overflow, student history, and student access restrictions. Four health-probe regression tests cover wake-up recovery, bounded outage handling, unhealthy storage and transient network failures. Together with the two component tests and two browser tests, the suite contains eight tests.

## Deployment

Deploy the Express folder to a long-running Node host with its start script, the host-assigned PORT and a generated JWT_SECRET and the pooled Neon DATABASE_URL in the backend environment. For the legacy browser client set CLIENT_ORIGIN to its exact origin. On Vercel, import the repository root using the Next.js preset. Configure API_BASE_URL as the HTTPS origin of the API, NEXTAUTH_URL as the frontend production origin, and NEXTAUTH_SECRET as a separate generated secret. Redeploy after changing variables. Check /api/health and the footer on the deployed site.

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

