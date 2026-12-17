# Planning

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
### EPIC-001 · approved · source: planning:EPIC-001

Account registration and access control: self-service sign-up, sign-in/out, and restricting signed-out visitors to the sign-in page.

Self-service registration with email and password, sign in and sign out, and the rule that signed-out visitors see only the sign-in page. Covers session security outcomes and the explicit absence of any password-recovery flow (no email exists in this product).

**Related:** US-001, US-002, US-003, US-004, US-005

### EPIC-002 · approved · source: planning:EPIC-002

Shelf management: creating, naming, listing, renaming, and deleting shelves with name rules.

Creating, naming, listing, renaming and deleting shelves. Shelf names are at most 100 characters and unique per user; duplicates are rejected as 'name is taken'. Deleting a shelf removes its books. Rename obeys the same length and uniqueness rules as creation (stated assumption).

**Related:** US-006, US-007, US-008, US-009

### EPIC-003 · approved · source: planning:EPIC-003

Book management within a shelf: add, view, edit, toggle read status, delete, and enforce the per-shelf capacity limit.

Adding books with required title and author, editing title/author, marking read/unread, deleting, and viewing a shelf's books newest-first showing title, author and read status. Enforces the per-shelf capacity limit with a shelf-full message.

**Related:** US-010, US-011, US-012, US-013, US-014, US-015

### EPIC-004 · approved · source: planning:EPIC-004

Per-user data isolation: another user's shelf or book is never visible or editable.

Strict isolation so that each user can only see and change their own shelves and books; any attempt to reach another user's shelf or book returns 'not found'.

**Related:** US-016

### EPIC-005 · approved · source: planning:EPIC-005

Platform, data and commercial constraints: responsive web app backed by PostgreSQL, free of charge.

Non-functional context: a responsive web application (no native mobile/desktop), backed by PostgreSQL, free with no payments or subscriptions. These are stated assumptions to be surfaced; no scale or availability targets were set.

**Related:** US-017, US-018
<!-- sdlc:auto:end narrative -->
