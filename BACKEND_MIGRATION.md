# Backend migration

The deployed application uses Next.js Route Handlers and Neon PostgreSQL. Server Components and authenticated proxy handlers call the shared backend directly, without a separate HTTP server. The existing UI, URLs, database schema and transaction rules are preserved.

## Deployment configuration

Before deploying, copy the existing DATABASE_URL and JWT_SECRET from Render to the existing Vercel project's Production environment. Keep NEXTAUTH_URL and NEXTAUTH_SECRET unchanged. DATABASE_URL must point to the same Neon database to preserve all events and reservations. API_BASE_URL is no longer used by the deployed application.

Deploy only after those values are saved. Verify /api/health, both demo logins, the catalogue and staff/student workspaces. After verification, the Render service can be suspended separately. The original Express/Socket.IO midterm implementation remains in its folder for reference and is not part of the Next.js runtime.

## Local development

Set DATABASE_URL to a development PostgreSQL connection, or set LOCAL_PG_DIR=./.campus-pg for embedded PostgreSQL. Set NEXTAUTH_SECRET and JWT_SECRET, then run npm run dev. No separate API process is needed. Browser tests configure an isolated embedded database automatically.

## Verification

The production build passes. The existing component and browser workflows pass without the Express server. The integrated API test verifies authentication, roles, validation, missing resources, health correlation headers and concurrent last-seat booking (one 201 and one 409). Existing evidence images and the Word report remain unchanged.
