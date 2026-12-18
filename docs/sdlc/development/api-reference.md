# API Reference

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start endpoints -->
| Method | Path | Handler | Source | Summary |
|---|---|---|---|---|
| POST | /auth/login | — | `backend/src/routes/api.ts:125` | — |
| POST | /auth/logout | — | `backend/src/routes/api.ts:165` | — |
| POST | /auth/register | — | `backend/src/routes/api.ts:74` | — |
| DELETE | /books/{id} | — | `backend/src/routes/api.ts:531` | — |
| PATCH | /books/{id} | — | `backend/src/routes/api.ts:483` | — |
| GET | /health | — | `backend/src/app.ts:29` | Liveness probe, and the only handler here that is not a stub. |
| GET | /shelves | — | `backend/src/routes/api.ts:195` | — |
| POST | /shelves | — | `backend/src/routes/api.ts:236` | — |
| DELETE | /shelves/{id} | — | `backend/src/routes/api.ts:339` | — |
| PATCH | /shelves/{id} | — | `backend/src/routes/api.ts:293` | — |
| GET | /shelves/{id}/books | — | `backend/src/routes/api.ts:374` | — |
| POST | /shelves/{id}/books | — | `backend/src/routes/api.ts:423` | — |
<!-- sdlc:auto:end endpoints -->

<!-- sdlc:auto:start drift -->
**Designed but missing:**

- DELETE /books/:id
- DELETE /shelves/:id
- GET /shelves/:id/books
- PATCH /books/:id
- PATCH /shelves/:id
- POST /shelves/:id/books

**Code only:**

- DELETE /books/{id}
- DELETE /shelves/{id}
- GET /shelves/{id}/books
- PATCH /books/{id}
- PATCH /shelves/{id}
- POST /shelves/{id}/books
<!-- sdlc:auto:end drift -->

<!-- sdlc:auto:start source -->
Generated from commit `733d77b`
<!-- sdlc:auto:end source -->
