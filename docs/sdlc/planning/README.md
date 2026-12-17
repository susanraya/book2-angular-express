# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Covers self-service registration and sign-in/sign-out, the rule that signed-out visitors see only the sign-in page, and the explicit absence of any password-recovery flow since the product sends no email.

Goal: deliver account registration and access control with secure session handling. Scope explicitly includes the stated assumption that a forgotten password is unrecoverable (no email capability in this product).

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Covers creating, listing, renaming and deleting shelves, with a 100-character name limit and per-user name uniqueness enforced via a 'name is taken' rejection.

Goal: shelf management. Deleting a shelf cascades to delete its books. Rename follows the same length and uniqueness rules as creation (stated assumption in the epic description).

**Related:** US-006, US-007, US-008, US-009

### EPIC-003 · approved · source: planning:EPIC-003

Covers adding books (required title and author), editing, toggling read/unread, deleting, and viewing a shelf's books newest-first with title, author and read status.

Goal: book management within a shelf. Enforces the per-shelf capacity limit (MAX_BOOKS_PER_SHELF) with a shelf-full message when the limit is reached.

**Related:** US-010, US-011, US-012, US-013, US-014, US-015

### EPIC-004 · approved · source: planning:EPIC-004

Covers strict per-user data isolation: any attempt to reach another user's shelf or book returns 'not found' rather than revealing its existence.

Goal: per-user data isolation across all shelf and book operations (view, rename, delete, add, edit, toggle).

**Related:** US-016

### EPIC-005 · approved · source: planning:EPIC-005

Non-functional context: a responsive web app (no native mobile/desktop) backed by PostgreSQL, free with no payments or subscriptions.

Goal: capture platform, data and commercial constraints as stated assumptions; no scale or availability targets were set.

**Related:** US-017, US-018

### SPRINT-1 · approved · source: planning:SPRINT-1

Sprint 1 goal: deliver EPIC-001 (account registration and access control). Capacity 30 points.

Items: US-001 (3 pts, backend-agent), US-002 (2 pts, backend-agent), US-003 (3 pts, backend-agent), US-004 (2 pts, frontend-agent), US-005 (1 pt, frontend-agent). Plan version 1, approved.

**Related:** EPIC-001, US-001, US-002, US-003, US-004, US-005

### SPRINT-2 · approved · source: planning:SPRINT-2

Sprint 2 goal: deliver EPIC-002 (shelf management). Capacity 30 points.

Items: US-006 (3 pts, backend-agent), US-007 (3 pts, frontend-agent), US-008 (3 pts, backend-agent), US-009 (3 pts, backend-agent). Plan version 1, approved.

**Related:** EPIC-002, US-006, US-007, US-008, US-009

### SPRINT-3 · approved · source: planning:SPRINT-3

Sprint 3 goal: deliver EPIC-003 (book management within a shelf) plus EPIC-004 (per-user data isolation). Capacity 30 points.

Items: US-010 (3 pts, backend-agent), US-011 (2 pts, backend-agent), US-012 (3 pts, frontend-agent), US-013 (3 pts, backend-agent), US-014 (2 pts, backend-agent), US-015 (2 pts, backend-agent), US-016 (5 pts, security-agent). Plan version 1, approved.

**Related:** EPIC-003, EPIC-004, US-010, US-011, US-012, US-013, US-014, US-015, US-016

### SPRINT-4 · approved · source: planning:SPRINT-4

Sprint 4 goal: non-functional requirements and validation. Capacity 30 points.

Items: US-017 (3 pts, frontend-agent), US-018 (1 pt, qa-agent). Plan version 1, approved.

**Related:** EPIC-005, US-017, US-018
<!-- sdlc:auto:end narrative -->
