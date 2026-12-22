# Doctor Tracker

## Description

Doctor Tracker gives healthcare administrators one secure workspace to manage doctors and their patients. Search and filter the directories, register patients under the right doctor, and track registration patterns and patient distribution from a dashboard backed by live database results.

## Live Deployment Links

| Service                       | Link                                                                                 |
| ----------------------------- | ------------------------------------------------------------------------------------ |
| Frontend and reviewer sign-in | [doctor-tracker-brown-one.vercel.app](https://doctor-tracker-brown-one.vercel.app)   |
| Public Vercel alias           | [doctor-tracker-arhab3.vercel.app](https://doctor-tracker-arhab3.vercel.app/)        |
| Backend API                   | [doctor-tracker-api-jdc6.onrender.com](https://doctor-tracker-api-jdc6.onrender.com) |
| Backend health                | [Check API health](https://doctor-tracker-api-jdc6.onrender.com/api/health)          |

### Sign-in credentials

Email: jahin@gmail.com  
Password: 123456789123456  
Before log in check the Backend health link to start the backend server

## Setup Guide

Use Node.js 24 LTS, npm, and MongoDB 8. Run MongoDB locally for development, or configure a separate Atlas development database. Run the following commands from PowerShell.

**1. Install and configure the API**

```powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Put the generated value in `backend/.env` as `SESSION_SECRET`. Set `MONGODB_URI` to your development database. `APP_ORIGIN` must match the browser's frontend origin, including the port.

**2. Initialize indexes and the administrator**

Stay in the `backend` directory. Enter the name, email, and password when PowerShell prompts you.

```powershell
npm run db:indexes
$env:ADMIN_NAME = Read-Host 'Administrator name'
$env:ADMIN_EMAIL = Read-Host 'Administrator email'
$password = Read-Host 'Administrator password' -AsSecureString
$env:ADMIN_PASSWORD = [pscredential]::new('admin', $password).GetNetworkCredential().Password
npm run db:seed-admin
Remove-Item Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD
Remove-Variable password
npm run dev
```

Use a unique password of at least 14 characters and at most 72 UTF-8 bytes. Running the initializer again for the same email preserves its existing password.

**3. Install and start the frontend**

Keep the backend running. Open a second terminal in the repository root.

```powershell
cd frontend
npm ci
Copy-Item .env.example .env.local
npm run dev
```

Open [Administrator sign-in](http://localhost:3000/login). Check connectivity at [API health](http://localhost:3000/api/health).

### Environment variables

| Settings                                  | Where to set them      | Purpose                                                                                                                                    |
| ----------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `MONGODB_URI`                             | Backend                | Local MongoDB URI or the Atlas driver URI with a database name.                                                                            |
| `APP_ORIGIN`                              | Backend                | Exact frontend origin. Use http://localhost:3000 locally and the canonical HTTPS Vercel origin in production.                              |
| `SESSION_SECRET`                          | Backend                | A unique secret of at least 43 URL-safe characters. Keep it consistent across Express instances.                                           |
| `API_PROXY_SECRET`                        | Both services          | A second, independent secret of at least 43 URL-safe characters. Leave blank locally. Set the same server-only value on Vercel and Render. |
| `API_ORIGIN`                              | Frontend only          | Express origin. Defaults to http://127.0.0.1:4000. Use its HTTPS origin on Vercel.                                                         |
| `HOST, PORT, NODE_ENV`                    | Backend                | Local defaults are 127.0.0.1, 4000, and development. Render supplies PORT. Use 0.0.0.0 and production on Render.                           |
| `TRUSTED_PROXY_IPS`                       | Backend                | Optional allowlist of ingress IPs for self-hosted production without API_PROXY_SECRET.                                                     |
| `ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD` | Admin initializer only | Credentials supplied at provisioning time.                                                                                                 |
| `ENABLE_DEMO_SEED`                        | Demo seeder only       | Explicit opt-in that defaults to false.                                                                                                    |

[Backend environment example](backend/.env.example) · [Frontend environment example](frontend/.env.example)

### Optional fictional demo data

Set `MONGODB_URI` in backend/.env to mongodb://127.0.0.1:27017/doctor_tracker_demo **before** initializing indexes and the admin. Then run these commands in backend/ with `NODE_ENV` set to development.

```powershell
$env:ENABLE_DEMO_SEED = 'true'
npm run db:seed-demo
Remove-Item Env:ENABLE_DEMO_SEED
```

The seeder adds 20 fictional doctors and 100 fictional patients across five hospitals, eight specialties, and several UTC registration dates. It accepts only the dedicated demo database on local MongoDB, adds missing fixture records on reruns, and never deletes or overwrites existing records.

### Production deployment

Push the repository to GitHub before importing it into either host. This repository contains both apps. Render uses the `backend/` directory and Vercel uses the `frontend/` directory.

1. **MongoDB Atlas M0.** Create a Free cluster and a database user with `readWrite` access to the deployment database. Allow the Render service's outbound addresses and the authorized provisioning host. Use the Atlas driver connection string with an explicit database name for `MONGODB_URI`. Atlas credentials stay on the backend. [Atlas Free setup](https://www.mongodb.com/docs/atlas/tutorial/deploy-free-tier-cluster/) · [Render outbound addresses](https://render.com/docs/outbound-ip-addresses)
2. **Render Free.** Import [render.yaml](render.yaml) as a Blueprint or create a Free Node web service with root directory `backend`, build command `npm ci --include=dev && npm run build`, start command `npm start`, and health path `/api/health`. Set `NODE_VERSION=24`, `NODE_ENV=production`, `HOST=0.0.0.0`, and the backend secrets and origin listed above. Render supplies `PORT`. Leave `TRUSTED_PROXY_IPS` unset for the authenticated Vercel proxy. Initialize indexes and the reviewer account from an authorized workstation because Render Free does not provide one-off jobs. [Render Free limitations](https://render.com/docs/free) · [Render monorepo settings](https://render.com/docs/monorepo-support)
3. **Vercel Hobby.** Import the repository as a Next.js project with root directory `frontend`, Node.js 24.x, install command `npm ci`, and build command `npm run build`. Set server-only `API_ORIGIN` to the Render HTTPS origin and use the same `API_PROXY_SECRET` on both services. Set Render's `APP_ORIGIN` to the exact Vercel production origin without a path. Preview domains need their own backend configuration. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build)
4. **Release verification.** With Render awake, check `/api/health`, sign in through the Vercel origin, and confirm the browser receives `__Host-doctor-tracker.sid` with `Secure`, `HttpOnly`, and `SameSite=Lax`. Confirm a direct request to Render's protected API is rejected and that the previous session stops working on sign-out. On a cold start, open the Render health URL and wait for `{"status":"ok"}` before retrying sign-in. [Render Free cold starts](https://render.com/docs/free#spinning-down-on-idle)

Generate two new secrets for production using the command in the setup guide. Put `SESSION_SECRET` in Render only. Put the second value in `API_PROXY_SECRET` on both Render and Vercel.

### Provision the hosted reviewer account

Use a separate Atlas database filled only with fictional or demonstration records. From `backend/` on a workstation allowed to connect to Atlas, install dependencies with `npm ci --include=dev` and run the following PowerShell commands. Paste the same Atlas URI configured in Render when prompted. Use a dedicated reviewer email and a unique password of at least 14 characters. The account has the app's administrator permissions.

```powershell
$atlasUri = Read-Host 'Hosted Atlas URI' -AsSecureString
$password = Read-Host 'New reviewer password' -AsSecureString

try {
    $env:MONGODB_URI = [pscredential]::new('atlas', $atlasUri).GetNetworkCredential().Password
    $env:ADMIN_NAME = 'Doctor Tracker Reviewer'
    $env:ADMIN_EMAIL = Read-Host 'Reviewer email'
    $env:ADMIN_PASSWORD = [pscredential]::new('reviewer', $password).GetNetworkCredential().Password
    npm run db:indexes
    if ($LASTEXITCODE -ne 0) { throw 'Database index initialization failed' }
    npm run db:seed-admin
    if ($LASTEXITCODE -ne 0) { throw 'Reviewer initialization failed' }
} finally {
    Remove-Item Env:MONGODB_URI, Env:ADMIN_NAME, Env:ADMIN_EMAIL, Env:ADMIN_PASSWORD -ErrorAction SilentlyContinue
    Remove-Variable atlasUri, password
}
```

Share only the hosted URL and reviewer login privately. Keep the Atlas URI and both production secrets in the hosting settings. The initializer preserves the password for an existing email, so use a fresh reviewer email for a new account.

## System Architecture

```mermaid
flowchart LR
  Browser["Administrator browser"]
  Next["Next.js App Router · Vercel"]
  Express["Standalone Express REST API · Render"]
  Mongo[("MongoDB · Atlas")]
  Browser <-->|"HTTPS and same-origin cookies"| Next
  Next <-->|"REST proxy and server-side session check"| Express
  Express <-->|"Mongoose, sessions and rate limits"| Mongo
```

The browser uses relative /api URLs. The Next.js handler forwards them to Express, and Server Components verify the administrator before rendering private routes. Express validates the administrator on every protected request. Login verifies a bcrypt hash and rotates the MongoDB-backed session and CSRF token. Writes require the configured browser origin and a session-bound token. Logout destroys the server-side session.

On Vercel and Render, the authenticated proxy conveys the browser's HTTPS status and Vercel's client IP. Express verifies the proxy credential before using this metadata and still requires the administrator session and CSRF token where applicable. Cookies remain scoped to the frontend host and private responses use Cache-Control: private, no-store. [Vercel ingress headers](https://vercel.com/docs/headers/request-headers) · [REST API reference](docs/API.md)

## Technical Decisions

### Referenced MongoDB modeling and indexes

Patient documents reference the doctor through a MongoDB ObjectId. This keeps doctor documents small as the patient list grows and allows mutations and pagination to operate on individual records. The API uses lean projections and resolves related names or counts in batches. Compound indexes lead with the relevant equality filter, such as doctorId or specializationKey, then use createdAt and \_id for the date bounds and stable ordering. Escaped prefix search operates on normalized keys. The initializer creates the declared indexes explicitly, and Express reuses one MongoDB pool for documents, sessions, and rate limits.

Pagination caps page size at 50 and offsets at 10,000. Cursor pagination over createdAt and \_id can handle deeper traversal. Exact counts and broad searches can become more expensive at higher volumes. Analytics starts with indexed UTC date bounds, returns compact aggregates, and caps the period at 366 days. Daily rollups are an option if repeated range scans become a bottleneck. [Index and query details](docs/TECHNICAL_DECISIONS.md#directory-queries-and-indexes)

### Server-side authorization and TanStack Query

Next.js verifies sessions on the server through Express and memoizes that check within the request. Private record requests use no-store. On the client, TanStack Query keys directory data by filters, sort order, and page. It cancels obsolete requests, keeps prior data during pagination, and invalidates affected directory, profile, and analytics queries after mutations. Private query data lives in memory and is cleared on logout or session expiry.

Recharts loads only on the dashboard when there is data to display. MongoDB supplies the time buckets and counts, so the browser can render charts without receiving raw collections. Shared MongoDB session and rate-limit collections allow Express instances to serve the same session. [Scaling and security details](docs/TECHNICAL_DECISIONS.md)

## Visual Evidence

Screenshots of the Doctor Tracker application.

### Desktop dashboard

![Doctor Tracker desktop dashboard](docs/screenshots/desktop-dashboard.png)

### Desktop doctors

![Desktop doctors directory with contact details, filters, and patient counts](docs/screenshots/desktop-doctors.png)

### Desktop patients

![Desktop patients directory with conditions, assigned doctors, and record actions](docs/screenshots/desktop-patients.jpg)

### Mobile doctors and patients

| Doctors                                                                                                             | Patients                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| ![Mobile dashboard with compact navigation, range controls, and total cards](docs/screenshots/mobile-dashboard.png) | ![Mobile patient directory with search, filters, and a scrollable table](docs/screenshots/mobile-patients.jpg) |

### Sign-in

![Desktop administrator sign-in page](docs/screenshots/login.png)

## Submission Checklist

After deploying, verify the links in a private browser window and use **Reply All** on the original assignment email. Include all four links in the reply.

| Required link              | What to include                                                                     |
| -------------------------- | ----------------------------------------------------------------------------------- |
| Frontend GitHub repository | The GitHub link to `frontend/` on the published branch.                             |
| Backend GitHub repository  | The GitHub link to `backend/` on the published branch.                              |
| Live frontend              | The production Vercel URL. Confirm reviewer sign-in works there.                    |
| Live backend API           | The production Render URL. Include its `/api/health` link for a quick public check. |

If the repository is private, give the reviewers access. If login details are needed, supply the dedicated reviewer account privately. Keep a working local setup available for the interview.
