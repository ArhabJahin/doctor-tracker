# Doctor Tracker project status

## Architecture and decisions

- `frontend/` is a Next.js App Router application with strict TypeScript, Tailwind CSS, shadcn/ui configuration, and a TanStack Query provider. Lucide React, React Hook Form, Zod, and Recharts are available for the feature stages.
- `backend/` is a standalone Express application with strict TypeScript and a validated Mongoose connection. The browser uses `/api/*` on Next.js, which proxies to the server-only `API_ORIGIN`. Express binds to loopback by default.
- Next.js page entry points live in `frontend/src/app/`. Place feature components, hooks, and form schemas in `frontend/src/features/<feature>/`. Shared components and utilities belong in `components/`, `hooks/`, and `lib/` under `src/`.
- Place Express routers, controllers, services, Mongoose models, and request schemas in `backend/src/features/<feature>/` as they are needed. Keep shared middleware in `backend/src/middleware/` and environment and database configuration in `backend/src/config/`.
- Frontend ESLint 9 satisfies the peer ranges of the official Next.js lint preset and its plugins. The backend uses ESLint 10.
- Express shares one MongoDB pool across Mongoose models, sessions, and login throttling. Database indexes are initialized explicitly with `npm run db:indexes`.
- Public authentication endpoints are limited to login and CSRF bootstrap. Versioned private routes require a live administrator account. Mutations also require the configured frontend origin and a session-bound CSRF token. Private Next.js pages check the session on the server.

## Completed

- **Stage 1 · Foundation.** Initialized both packages, npm lockfiles, ESLint, environment examples, setup documentation, and persistent development rules. Added the Next.js starter page, `/api/health` liveness endpoint, API error handling, and same-origin rewrite.
- **Stage 2 · Database and authentication.** Added validated User, Doctor, and Patient collections, timestamped records, normalized search keys, a Doctor `ObjectId` reference, and indexes for the planned list queries. Added administrator provisioning, bcrypt login, MongoDB-backed sessions and rate limits, CSRF and origin checks, logout, and server-side route protection. Added a functional sign-in form and a protected dashboard shell.
- Both packages passed lint and type checks. A disposable MongoDB and browser smoke check verified index setup, repeat administrator provisioning, model validation, sign-in, direct URL protection, logout, session rotation and expiry, rejection of invalid CSRF and origins, rate limiting, and production-mode cookie attributes. Deployment ingress remains environment-specific.
- **Stage 3 · Doctor and patient REST API.** Added all ten protected routes with separate controllers, services, and validation. Lists use indexed filters, escaped prefix search, inclusive UTC creation dates, projected results, and bounded deterministic pagination. Patient creation validates the doctor, edits preserve the relationship, and nested deletion matches both IDs. Updated the index declarations and added the [API reference](docs/API.md).
- Backend lint and type checks passed. A disposable MongoDB smoke check covered all ten routes, authentication and CSRF guards, UTC boundaries, pagination ties, escaped search, and relationship safeguards.
- **Stage 4 · Design system and application shell.** Added Geist typography, navy and teal design tokens, a photographic sign-in page, responsive navigation, breadcrumbs, and profile sign-out. Shared UI includes headers, cards, stat cards, desktop and scrollable mobile tables, search, filter dialogs, pagination, confirmation dialogs, toasts, skeletons, and empty and error states.
- The dashboard shows live directory totals. The Doctors and Patients routes provide read-only browsing with API-backed search, filters, and pagination. The primary teal token is used for the brand, with a darker teal for accessible button text contrast.
- Frontend lint and type checks passed. In-app browser verification with disposable MongoDB covered desktop reference layouts, the 768px tablet layout, 360px sign-in and table views, sidebar collapse, drawer focus return, password visibility, live search, filters, pagination, and profile sign-out. A simulated outage verified the error and retry flow and a sign-out failure verified the toast.
- **Stage 5 · Doctor and patient management.** Completed `/doctors`, `/doctors/[doctorId]`, and `/patients` with validated forms, doctor profiles, related-patient management, assigned-doctor filtering, and confirmed deletion actions. Existing endpoints return doctor patient counts and patient doctor names using batched lookups.
- Management requests use a typed same-origin client and TanStack Query. List keys include search, filters, pagination, and the server sort order. URL-backed filters and pagination work with browser history. Patient search text and cached records stay in memory. Mutations invalidate affected directories, profiles, and dashboard totals. Logout and expired sessions clear private query data.
- Both packages passed lint and type checks. A browser smoke check against disposable MongoDB verified pagination, debounced search, all filters, doctor creation and details, adding and editing patients, the 360px dialogs, confirmation cancellation, refreshed counts, and logout. A separate API smoke check verified both deletion routes, the doctor scope check, CSRF enforcement, and updated counts.

## Remaining stages

6. **Dashboard analytics.** Add Recharts views for patients per doctor and date-based statistics. Optimize the MongoDB queries as the aggregations are implemented.
7. **Final verification and delivery.** Verify builds and core workflows, capture desktop and mobile screenshots, and complete the README and submission details.
