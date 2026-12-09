# Doctor Tracker

Doctor Tracker is an administrative portal for managing doctors and their patients and reviewing trends across both groups. Administrators can view live record totals, create doctors, manage each doctor's patient list, and edit or delete patients from the searchable directories. [API reference](docs/API.md)

## Local setup

Use Node.js 24 LTS with npm and a running MongoDB instance. From the project root in PowerShell:

1. In the API terminal, run `cd backend`, `npm ci`, and `Copy-Item .env.example .env`. Set `MONGODB_URI` and `APP_ORIGIN` in `.env`. Generate a unique `SESSION_SECRET` with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"` and put the result in `.env`.
2. Run `npm run db:indexes`, then provision an administrator using the commands below. Start Express with `npm run dev`. It listens on `127.0.0.1:4000` by default and connects to MongoDB before accepting requests.
3. In a second terminal, run `cd frontend`, `npm ci`, `Copy-Item .env.example .env.local`, and `npm run dev`. If the Express origin differs from the default, update `API_ORIGIN` in `.env.local`.
4. Open [Administrator sign in](http://localhost:3000/login) and use the account you provisioned. Use the hostname and port configured in `APP_ORIGIN`. [API health](http://localhost:3000/api/health) reports whether Express responds.

```powershell
$env:ADMIN_NAME = Read-Host 'Administrator name'
$env:ADMIN_EMAIL = Read-Host 'Administrator email'
$env:ADMIN_PASSWORD = Read-Host 'Administrator password' -MaskInput
npm run db:seed-admin
Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
```

Use a unique password of at least 14 characters and at most 72 UTF-8 bytes. The initializer creates one administrator for the supplied email and preserves existing credentials if it runs again. In production, inject the three administrator variables only into the provisioning job.

Both packages expose `dev`, `build`, `start`, `lint`, and `typecheck` scripts. Set the frontend's server-side `API_ORIGIN` before building for production. See [PROJECT_STATUS.md](PROJECT_STATUS.md) for stage progress.

## System architecture

The browser loads the Next.js App Router frontend and sends relative `/api` requests to the same origin. Next.js forwards those requests to private Express. Express uses a shared MongoDB connection for Mongoose models, sessions, and rate limits. The Next.js server verifies administrator sessions through Express before rendering protected pages.

## Authentication API

| Method and path | Behavior |
| --- | --- |
| `GET /api/v1/auth/csrf` | Establishes or resumes the browser session and returns its CSRF token. |
| `POST /api/v1/auth/login` | Accepts `email` and `password`, regenerates the session, and returns the administrator profile. |
| `GET /api/v1/auth/me` | Returns the current administrator profile for a valid session. |
| `POST /api/v1/auth/logout` | Deletes the authenticated session and clears its cookie. |

For each POST, send the session cookie, `Origin` matching `APP_ORIGIN`, and the current token in `X-CSRF-Token`. Fetch the token again after signing in because login regenerates the session and rotates the token. Administrator sessions expire after eight hours. Anonymous CSRF sessions expire after ten minutes. Login allows ten attempts per client network per 15-minute window, with IPv6 clients grouped by `/64`.

## Production setup

- Expose only the HTTPS ingress. Keep Next.js and Express behind it. Configure it to replace client-supplied `X-Forwarded-For` and `X-Forwarded-Proto` with trusted values. Set `NODE_ENV=production`, `APP_ORIGIN` to the public HTTPS origin, and `TRUSTED_PROXY_IPS` to the exact proxy addresses observed by Express. Use `loopback` only for a same-host proxy. Inject the same `SESSION_SECRET` into every Express instance.
- Run `npm run db:indexes` once per release using a deployment identity with permission to create indexes. With compiled artifacts, use `node dist/scripts/init-indexes.js` with `MONGODB_URI` injected. This command adds declared indexes, including session and rate-limit TTL indexes, and leaves existing indexes in place. Resolve duplicate user emails or conflicting index definitions before deploying. API instances leave automatic index creation disabled.
- Run `npm run db:seed-admin` or `node dist/scripts/seed-admin.js` with database access and the administrator variables. Start the applications once index setup succeeds and the initial administrator exists.

## Technical decisions

- **Same-origin sessions.** The proxy lets Express issue host-only `HttpOnly`, `SameSite=Lax` cookies through Next.js. Production adds `Secure` and the `__Host-` prefix. The browser sends the cookie automatically and CORS stays disabled. Express checks the configured origin and a session-bound CSRF token for every state-changing versioned API request.
- **Separate records and explicit indexes.** Patients reference doctors by `doctorId`. Date lists sort by descending creation time and `_id`. Equality-prefixed indexes support doctor specialization and hospital and patient doctor, condition, and gender filters. Names and labels retain display capitalization and use normalized keys for queries. The patient update service writes changed display fields and their search keys together. [Query and index behavior](docs/API.md#query-and-index-behavior)

## Visual evidence

Desktop and mobile screenshots are scheduled for the final stage.
