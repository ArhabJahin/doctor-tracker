# Doctor Tracker REST API

All routes below use the same-origin `/api/v1` prefix and require an administrator session cookie. For `POST`, `PATCH`, and `DELETE`, send the configured `Origin` and the current `X-CSRF-Token` from `GET /api/v1/auth/csrf`. Use `Content-Type: application/json` for JSON bodies. See the [authentication setup](../README.md#authentication-api).

## Endpoints

| Method | Path under `/api/v1` | Success |
| --- | --- | --- |
| `POST` | `/doctors` | `201` with the new doctor |
| `GET` | `/doctors` | `200` with paginated doctors |
| `GET` | `/doctors/{doctorId}` | `200` with one doctor |
| `GET` | `/doctors/{doctorId}/patients` | `200` with paginated patients of that doctor |
| `POST` | `/doctors/{doctorId}/patients` | `201` with the new patient |
| `DELETE` | `/doctors/{doctorId}/patients/{patientId}` | `204` after deleting a patient linked to that doctor |
| `GET` | `/patients` | `200` with paginated patients |
| `GET` | `/patients/{patientId}` | `200` with one patient |
| `PATCH` | `/patients/{patientId}` | `200` with the updated patient |
| `DELETE` | `/patients/{patientId}` | `204` after deleting the patient |

Create responses include a `Location` header with the new record's detail URL. Detail and write responses containing a record use `{ "data": { ... } }`. Deletes have an empty body. IDs are 24-character MongoDB ObjectId strings. Records expose `id`, `createdAt`, and `updatedAt`. Date-time values are ISO 8601 UTC strings. Doctor records also include `patientCount` for all patients assigned to that doctor. Patient lists include `doctorName`, which is `null` if the assigned doctor cannot be resolved.

## Request bodies

| Operation | Accepted fields |
| --- | --- |
| Create doctor | `name` and `specialization` up to 120 characters each, `hospital` up to 160, `email` up to 254, and `phone`. All are required. |
| Create patient | `name` up to 120 characters, `age` as an integer from 0 through 130, `gender`, `phone`, and `condition` up to 160 characters. All are required. The URL supplies `doctorId`. |
| Update patient | One or more of the patient fields listed above. The existing `doctorId` stays fixed. |

Phone numbers are strings with 7–20 digits after removing common formatting and may include a leading `+`. Gender accepts `female`, `male`, `non-binary`, `other`, and `undisclosed`. Patient responses include `doctorId` as a string. Unexpected body fields are rejected.

## List parameters

| Parameter | Applies to | Behavior |
| --- | --- | --- |
| `page`, `limit` | All lists | One-based pages. Defaults are `page=1` and `limit=10`. Maximum `limit` is 50. `(page - 1) * limit` must be at most 10,000. |
| `dateFrom`, `dateTo` | All lists | Optional `YYYY-MM-DD` bounds on `createdAt`. Both dates are inclusive UTC calendar days. When both are supplied, `dateFrom` must be on or before `dateTo`. |
| `q` | All lists | A literal prefix of 1–160 characters after normalization. Doctors match name, specialization, hospital, email, or phone. Patients match name, condition, or phone. |
| `specialization`, `hospital` | `/doctors` | Normalized exact matches. Maximum lengths are 120 and 160 characters. |
| `condition`, `gender` | Both patient lists | Normalized exact matches. Condition is limited to 160 characters. Gender uses the patient values above. |
| `doctorId` | `/patients` | Exact match for an existing doctor. The nested list takes the doctor's ID from its path. |

Text search uses Unicode normalization, lowercase keys, and collapsed whitespace. Matching starts at the beginning of the field. Accents remain significant and punctuation is literal. Phone search ignores common formatting and a digits-only prefix can match a stored number with a leading `+`. Encode a literal `+` in a query string as `%2B`. Repeated and unsupported parameters return `400`.

Lists sort by `createdAt` descending, then `_id` descending. An empty page returns an empty `data` array. `hasNextPage` is true only when a further page exists within the offset limit.

```json
{
  "data": [],
  "pagination": { "page": 1, "limit": 10, "total": 0, "totalPages": 0, "hasNextPage": false }
}
```

## Errors

Errors use `{ "error": { "message": "..." } }`. `400` covers invalid IDs, queries, and bodies. `401` indicates that an administrator session is required, and `403` indicates an origin, HTTPS, or CSRF rejection. `404` covers missing doctors or patients, including a patient linked to a different doctor on a nested delete. `413` indicates a body larger than the API limit. `500` uses a generic message.

## Query and index behavior

Run `npm run db:indexes` from `backend/` before deploying these routes. MongoDB applies filters, sort, and pagination. Lists use projected results and exact matching counts. Doctor lists group patient counts by the doctor IDs on the current page, and patient lists resolve assigned doctor names in a single lookup. The number of queries stays fixed as the page grows. A list and its count can observe different states when records change concurrently.

Chronological indexes cover `createdAt` and `_id`. Equality-prefixed indexes support doctor specialization and hospital, plus patient doctor ID, condition, and gender. The leading search keys support case-sensitive prefix lookups on normalized values. Broad searches across several fields may require a database sort. [MongoDB index ordering](https://www.mongodb.com/docs/manual/tutorial/equality-sort-range-guideline/) · [MongoDB regex index behavior](https://www.mongodb.com/docs/manual/reference/operator/query/regex/)

For deeper result sets, a future cursor can encode the last returned `(createdAt, _id)` pair and reuse the same filters and sort. This would let MongoDB resume from that pair without skipping earlier records.
