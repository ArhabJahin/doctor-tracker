# Technical decisions

## Deployment and private data

Next.js renders the administration UI. An App Router route handler proxies same-origin `/api` requests to the configured standalone Express origin. Private pages verify the session on the server, and Express checks the current administrator before serving protected REST endpoints. Production uses host-only `Secure`, `HttpOnly`, `SameSite=Lax` cookies. Login rotates the session and CSRF token, and logout deletes the session. Express verifies the configured origin and a session-bound token on writes.

For the Vercel and Render split, Next.js and Express share a dedicated server-to-server secret over HTTPS. Express uses forwarded HTTPS and client IP metadata after verifying that credential. Self-hosted deployments can instead trust explicit ingress IPs when the ingress replaces client-supplied forwarding headers. Private API responses carry `Cache-Control: private, no-store`. The proxy returns a generic `502` when Express is unavailable and logs a fixed message without the upstream URL. Keep private routes out of CDN caches. Configure ingress and APM logs to use route templates and omit query strings, cookies, bodies, and secrets. [Production deployment](../README.md#production-deployment)

Every Express instance uses the same MongoDB database, `APP_ORIGIN`, and `SESSION_SECRET`. MongoDB stores sessions and atomic rate-limit windows in shared collections, so requests can reach different instances without sticky routing. Rate limits group requests by client network, which also groups users behind the same NAT. TTL indexes remove expired rows, and application checks enforce expiry independently. Each Express process reuses one MongoDB pool. Size database connection limits for the combined pools as the instance count grows.

## Directory queries and indexes

Patients live in a separate collection and reference doctors by `ObjectId`. Records are projected and read with `lean()` where suitable. Lists resolve related names or counts in batches. The doctor picker uses a smaller projection and checks one extra row for pagination instead of calculating directory totals.

Run the explicit index initialization command before release. Equality-prefixed compound indexes cover the main filters, with `createdAt` and `_id` providing deterministic newest-first order and indexed date bounds. MongoDB retains the choice of plan for other filter combinations. [Index ordering guidance](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) · [API query behavior](API.md#query-and-index-behavior)

Two `executionStats` checks on disposable MongoDB verified the representative filtered list shapes.

| Query | Winning index | Keys examined | Documents examined | Returned |
| --- | --- | ---: | ---: | ---: |
| Doctors by specialization and creation date | `specializationKey_1_createdAt_-1__id_-1` | 8 | 7 | 7 |
| Patients by doctor and creation date | `doctorId_1_createdAt_-1__id_-1` | 11 | 10 | 10 |

## Scaling limits

- **Pagination.** Full directories return exact totals and allow offsets up to 10,000. High offsets and broad counts cost more as the dataset grows. Keyset pagination over `(createdAt, _id)` can replace offset pagination for deeper traversal. Exact totals can become optional where the UI only needs a next-page indicator.
- **Search.** Escaped prefixes on normalized fields support indexed matching. Broad multi-field searches can require sorting. Add a dedicated search index if substring matching, fuzzy matching, or relevance ranking becomes a product requirement.
- **Analytics.** The dashboard reads exact totals and runs indexed UTC aggregations over at most 366 calendar days. Wide ranges and popular dashboards still repeat scans. If query latency warrants preaggregation, maintain daily counts by doctor and condition and define how patient edits and deletions correct those counts. Keep raw registries out of shared analytics caches.
- **Frontend.** Authenticated data stays in the in-memory TanStack Query cache and clears on logout or an expired-session response. Charts load on the dashboard when data is available. Edits invalidate the patient and analytics queries, while creates and deletes also refresh doctor counts.
