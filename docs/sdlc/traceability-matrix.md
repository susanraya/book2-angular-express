# Traceability Matrix

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start legend -->
Built from recorded links, not written by a model: requirement key → plan item (`source_stable_key`) → development ticket (`stable_key`) → the ticket's test steps → the last live deployment that started after the work finished. **AC tests** counts the story's acceptance criteria that have a test case, and those whose test cases all passed in the latest finished E2E run. **Tests** counts the tests written for the story, and **Result** how many last passed, how many failed and when, as of this page's generation; the Documentation tab shows them live.
<!-- sdlc:auto:end legend -->

<!-- sdlc:auto:start matrix -->
| Requirement | Epic | Title | Plan items | Sprint | Design | Code | Commits | Ticket | Test step | Tests | Result | AC tests | Deployed |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| US-001 | EPIC-001 | Self-register with email and password | US-001 | 1 | POST /auth/register, api, db, sessions, users | backend/src/api-models.ts, backend/src/app.ts, backend/src/auth/service.test.ts, backend/src/auth/service.ts, backend/src/errors.ts +14 more | fb737bd | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 733d77b2cc38 |
| US-002 | EPIC-001 | Sign in to an existing account | US-002 | 1 | POST /auth/login, api, db, sessions, users | backend/src/api-models.ts, backend/src/auth/service.ts, backend/src/errors.ts, backend/src/routes/api.ts, backend/tests/integration/auth.integration.test.ts +5 more | f11fe7c | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 733d77b2cc38 |
| US-003 | EPIC-001 | Sign out and end the session | US-003 | 1 | POST /auth/logout, api, db, sessions | .env.example, README.md, backend/src/api-models.ts, backend/src/auth/service.ts, backend/src/auth/session.ts +13 more | cbfd1ff | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 733d77b2cc38 |
| US-004 | EPIC-001 | Signed-out visitors see only the sign-in page | US-004 | 1 | web | backend/tests/integration/us004-signed-out-visitors.test.ts, frontend/src/app.component.spec.ts, frontend/src/app.component.ts | 77d00c8 | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | 733d77b2cc38 |
| US-005 | EPIC-001 | No password recovery when a password is forgotten | US-005 | 1 | web | backend/tests/integration/us005-no-password-recovery.test.ts, frontend/src/screens/sign-in.component.spec.ts | 67099c4 | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | 733d77b2cc38 |
| US-006 | EPIC-002 | Create a shelf | US-006 | 2 | POST /shelves, api, db, shelves | backend/src/api-models.ts, backend/src/errors.ts, backend/src/routes/api.ts, backend/src/shelves/service.test.ts, backend/src/shelves/service.ts +5 more | 2792831 | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 733d77b2cc38 |
| US-007 | EPIC-002 | View my list of shelves | US-007 | 2 | GET /shelves, api, shelves, web | backend/src/routes/api.ts, backend/src/shelves/service.test.ts, backend/src/shelves/service.ts, backend/tests/integration/us007-view-shelves.test.ts, frontend/src/screens/shelves.component.spec.ts +1 more | 3941bf1 | delivered | succeeded | 0 | No tests | 0/2 tested · 0/2 passing | 733d77b2cc38 |
| US-008 | EPIC-002 | Rename a shelf | US-008 | 2 | PATCH /shelves/:id, api, db, shelves | backend/src/errors.ts, backend/src/routes/api.ts, backend/src/shelves/service.test.ts, backend/src/shelves/service.ts, backend/tests/integration/us008-rename-shelf.test.ts +4 more | 33ce87c | delivered | succeeded | 0 | No tests | 0/3 tested · 0/3 passing | 733d77b2cc38 |
| US-009 | EPIC-002 | Delete a shelf and its books | US-009 | 2 | DELETE /shelves/:id, api, books, db, shelves | backend/src/api-models.ts, backend/src/routes/api.ts, backend/src/schema.ts, backend/src/shelves/service.ts, backend/tests/integration/us009-delete-shelf.test.ts +5 more | a018dcd | delivered | succeeded | 0 | No tests | 0/1 tested · 0/1 passing | 733d77b2cc38 |
| US-010 | EPIC-003 | Add a book to a shelf | US-010 | 3 | POST /shelves/:id/books, api, books, db, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-011 | EPIC-003 | Shelf-full limit enforced when adding books | US-011 | 3 | POST /shelves/:id/books, api, books, shelves | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-012 | EPIC-003 | View a shelf's books newest-first | US-012 | 3 | GET /shelves/:id/books, api, books, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-013 | EPIC-003 | Edit a book's title and author | US-013 | 3 | PATCH /books/:id, api, books, db | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-014 | EPIC-003 | Mark a book read or unread | US-014 | 3 | PATCH /books/:id, api, books | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-015 | EPIC-003 | Delete a book | US-015 | 3 | DELETE /books/:id, api, books | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
| US-016 | EPIC-004 | Another user's shelf or book returns not found | US-016 | 3 | DELETE /books/:id, DELETE /shelves/:id, GET /shelves, GET /shelves/:id/books, PATCH /books/:id, PATCH /shelves/:id, POST /shelves/:id/books, api, books, db, shelves | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-017 | EPIC-005 | Responsive web application backed by PostgreSQL | US-017 | 4 | books, db, shelves, web | — | — | not started | not run | 0 | No tests | 0/2 tested · 0/2 passing | — |
| US-018 | EPIC-005 | Free app with no payments | US-018 | 4 | web | — | — | not started | not run | 0 | No tests | 0/1 tested · 0/1 passing | — |
<!-- sdlc:auto:end matrix -->
