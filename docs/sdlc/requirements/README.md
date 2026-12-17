# Product Requirements

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Summary

### REQ-TECH-STACK · approved · source: requirements:technology-stack

Approved application framework stack: Express 5 for the backend, Angular 22 for the frontend.

Product owner approved an exact framework stack to design against, with no substitutions: Backend = Express 5; Frontend = Angular 22. Requirements version 1, status approved, lightweight delivery scope.

### REQ-SERVICES · approved · source: requirements:technology-stack

Approved hosting and data services: AWS cloud hosting and a PostgreSQL 16 managed database.

Cloud: AWS - rationale given: a responsive web app plus a PostgreSQL database is the most ordinary thing to host on AWS; with no stated scale/availability targets, a single small server and a managed Postgres instance will comfortably run this, with room to grow later without changing platforms. Database: PostgreSQL 16 - rationale given: explicitly requested, and it fits because shelves-own-books with cascade delete, a unique constraint for 'name is taken' per user, and strict per-user row filtering are native relational features; this enforces isolation and uniqueness at the data layer even if application code has a bug.

### REQ-SCOPE · approved · source: requirements:scope

Defines the capabilities built in this lightweight delivery and what is explicitly excluded.

In scope: self sign-up with email+password; sign in/sign out; sign-in page as the only view for signed-out visitors; create a shelf (name up to 100 chars); reject duplicate shelf name as 'name is taken'; add a book with required title and author; view a shelf's books newest-first with title, author, read status; list of the user's own shelves; mark a book read/unread; edit a book's title and author; delete a book; rename a shelf (same length/uniqueness rules as creation); delete a shelf (removes its books); per-user isolation returning 'not found' for another user's shelf or book; shelf-full message at an operator-configured MAX_BOOKS_PER_SHELF (default 50, not user-editable); no password recovery; free app with no payments/billing/subscriptions; responsive web app only (no native mobile/desktop app). Out of scope - not to be designed or built: no email of any kind (so no email verification and no password-reset-by-email flow); no file uploads (e.g. no book cover images).

### REQ-FEAT-SIGNIN-ACCOUNTS · approved · source: requirements:functional:sign-in-accounts

Self-service registration, sign-in, sign-out, and restricting signed-out visitors to the sign-in page only.

- Create an account: signed-out visitor registers with a well-formed email and a password; account is created and visitor is signed in; rejected with a clear message if email already has an account, is missing/malformed, or password is empty.
- Sign in: registered user signs in with email and password and is taken to their shelf list; wrong email or password fails sign-in with a single generic message.
- Sign out: signed-in user can sign out, ending the session and returning to the sign-in page; after sign-out, any shelf/book page requires signing in again.
- Only sign-in when signed out: a signed-out visitor sees only the sign-in/registration page; opening the app or any shelf/book address directly shows the sign-in page and no shelf/book content.
- No password reset offered: the sign-in page offers no forgot-password option and makes clear a forgotten password cannot be recovered, because the app sends no email.

### REQ-FEAT-YOUR-SHELVES · approved · source: requirements:functional:your-shelves

Creating, listing, renaming, and deleting shelves, with name-length and per-user uniqueness rules.

- Create a shelf: signed-in user creates a shelf with a name of 1-100 characters; appears in their list; a name duplicating an existing shelf of theirs is rejected with 'name is taken'; empty/over-length name rejected with a validation message.
- See your shelves: signed-in user sees a list of only their own shelves; an empty state invites them to create one when they have none.
- Rename a shelf: signed-in user renames a shelf to a name of 1-100 characters; a name already used by another of their shelves is rejected with 'name is taken'; empty/over-length name is rejected with a validation message, leaving the name unchanged.
- Delete a shelf: signed-in user deletes one of their shelves; the shelf and all its books are removed and it no longer appears in their list.

### REQ-FEAT-BOOKS-ON-SHELF · approved · source: requirements:functional:books-on-a-shelf

Adding, viewing, editing, toggling read status, and deleting books on a shelf, with a per-shelf capacity limit.

- Add a book: signed-in user adds a book to a shelf with required title and author; appears at top of newest-first list, marked unread by default; missing title or author blocks the add with a validation message.
- Shelf-full message: when a shelf has reached its maximum number of books, adding another is prevented and the user is told the shelf is full.
- View books newest-first: opening a shelf shows its books newest-added first, each showing title, author, and read/unread status; empty state shown when no books.
- Edit a book: signed-in user changes title and author of a book they own and saves; an edit with empty title or author is rejected with a validation message, book unchanged.
- Mark read or unread: signed-in user toggles a book they own between read and unread; new status shows in the shelf list.
- Delete a book: signed-in user deletes a book from their shelf; removed from the list while other books remain.

### REQ-FEAT-USING-THE-APP · approved · source: requirements:functional:using-the-app

The entire app is free to use, with no payment, billing, or subscription steps anywhere.

Free to use: every feature of the app is free; the user is never asked to pay, enter payment details, or subscribe.

### NFR-001 · approved · source: requirements:NFR-001

Privacy: each user can only view or change their own shelves and books.

Category: privacy. Any attempt to view, rename, delete, add to, edit, toggle, or remove another user's shelf or book returns 'not found' and reveals nothing about it.

**Related:** REQ-FEAT-YOUR-SHELVES, REQ-FEAT-BOOKS-ON-SHELF

### NFR-002 · approved · source: requirements:NFR-002

Security: passwords are stored only as hashes, never plain text.

Category: security. A user's password is stored only in hashed form, never as plain text.

**Related:** REQ-FEAT-SIGNIN-ACCOUNTS

### NFR-003 · approved · source: requirements:NFR-003

Security: sessions end on sign-out and expire after a configured idle period.

Category: security. Signing out ends the user's session, and a session also becomes invalid once it reaches its configured expiry without activity; in both cases the user must sign in again before reaching any shelf or book page.

**Related:** REQ-FEAT-SIGNIN-ACCOUNTS

### NFR-004 · approved · source: requirements:NFR-004

Security: signed-out visitors cannot reach any shelf or book content.

Category: security. A visitor who is not signed in can see only the sign-in and registration page; opening the app or requesting any shelf or book address directly shows the sign-in page and never exposes shelf or book content.

**Related:** REQ-FEAT-SIGNIN-ACCOUNTS

### NFR-005 · approved · source: requirements:NFR-005

Security: a single generic failure message on sign-in, not revealing which field was wrong.

Category: security. When sign-in fails, the user is shown a single generic failure message that does not reveal whether the email or the password was wrong.

**Related:** REQ-FEAT-SIGNIN-ACCOUNTS

### NFR-006 · approved · source: requirements:NFR-006

Usability: the app stays usable and legible on common small and large screen sizes.

Category: usability. The app is a responsive web application whose shelves and books views stay usable and legible on common small and large browser screen sizes, without a native mobile or desktop app.

### NFR-007 · approved · source: requirements:NFR-007

Availability: created or changed shelves and books are persisted and remain across sign-ins.

Category: availability. Shelves and books a user creates or changes are persisted and are still present when they sign in again.

**Related:** REQ-FEAT-YOUR-SHELVES, REQ-FEAT-BOOKS-ON-SHELF

### NFR-008 · approved · source: requirements:NFR-008

Maintainability: the books-per-shelf limit is an operator-configured setting, default 50, not user-editable.

Category: maintainability. The maximum number of books per shelf is an operator-configured deployment setting that defaults to 50 and cannot be changed by end users. Target: default 50 books per shelf (MAX_BOOKS_PER_SHELF).

**Related:** REQ-FEAT-BOOKS-ON-SHELF

### NFR-009 · approved · source: requirements:NFR-009

Usability (accepted risk): no account recovery exists for a lost password.

Category: usability, accepted risk. Because the app sends no email of any kind, there is no password-reset flow and a forgotten password is effectively unrecoverable; this limitation is accepted and made clear to the user.

**Related:** REQ-FEAT-SIGNIN-ACCOUNTS

### NFR-010 · approved · source: requirements:NFR-010

Availability (accepted risk): no specific performance, scale, or availability targets were set.

Category: availability, accepted risk. No specific performance, scale or availability targets have been set; the lightweight build assumes modest single-user-style usage on a small server with managed PostgreSQL, and this is accepted for now.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start summary -->
**Requirements version:** v1  
**Delivery scope:** lightweight  
**Approved:** 2026-12-17

**Capabilities in scope:** Self sign-up with email and password, Sign in and sign out, Sign-in page as the only view for signed-out visitors, Create a shelf with a name up to 100 characters, Reject a duplicate shelf name as "name is taken", Add a book to a shelf with required title and author, View a shelf's books newest-first showing title, author and read status, List of the user's own shelves, Mark a book read or unread, Edit a book's title and author, Delete a book, Rename a shelf (same length and uniqueness rules as creation), Delete a shelf, removing its books, Per-user isolation: another user's shelf or book returns "not found", Shelf-full message when a shelf reaches its book limit, Operator-configured maximum books per shelf (default 50), not user-editable, No password recovery: a forgotten password cannot be reset, Free app with no payments, billing or subscriptions, Responsive web app only (no native mobile or desktop app)

**Approved technology stack:**

| Layer | Choice | Rationale |
|---|---|---|
| backend | Express | — |
| cloud | AWS | A responsive web app plus a PostgreSQL database is the most ordinary thing to host on AWS, and it's the option given. With no stated scale or availability targets, a single small server and a managed Postgres instance will comfortably run this, and you can grow later without changing platforms. |
| database | PostgreSQL | You explicitly asked for PostgreSQL, and it fits: shelves-own-books with cascade delete, a unique constraint for 'name is taken' per user, and strict per-user row filtering are all native relational features. It enforces your rules at the data layer, so isolation and uniqueness hold even if application code has a bug. |
| frontend | Angular | — |
<!-- sdlc:auto:end summary -->

<!-- sdlc:auto:start epics -->
## EPIC-001: Account registration and access control

Self-service registration with email and password, sign in and sign out, and the rule that signed-out visitors see only the sign-in page. Covers session security outcomes and the explicit absence of any password-recovery flow (no email exists in this product).

### US-001: Self-register with email and password

**Priority:** critical

> As a new visitor, I want to create an account using my email address and a password, so that I can start keeping my own bookshelves.

| ID | Given | When | Then |
|---|---|---|---|
| AC-001 | I am a signed-out visitor on the sign-in page | I choose to register and submit a well-formed email address with a password of <my-chosen-password> | my account is created, my password is stored only in hashed form, and I am signed in |
| AC-002 | I submit a registration with an email that already has an account | I attempt to register | registration is rejected and I am told the email is already in use, and no duplicate account is created |
| AC-003 | I submit a registration with a missing or malformed email, or an empty password | I attempt to register | registration is rejected with a validation message and no account is created |

### US-002: Sign in to an existing account

**Priority:** critical

> As a registered user, I want to sign in with my email and password, so that I can reach my shelves and books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-004 | I have a registered account | I submit my correct email and password | I am signed in and taken to my list of shelves |
| AC-005 | I have a registered account | I submit an incorrect email or password | I am not signed in and I am shown a generic sign-in-failed message that does not reveal which field was wrong |

### US-003: Sign out and end the session

**Priority:** high

> As a signed-in user, I want to sign out, so that my session ends and no one using the same device can reach my account.

| ID | Given | When | Then |
|---|---|---|---|
| AC-006 | I am signed in | I sign out | my session is ended and I am returned to the sign-in page |
| AC-007 | I have signed out | I try to open any shelf or book page without signing in again | I am not granted access and I am shown the sign-in page |
| AC-008 | I am signed in | my session reaches its configured expiry without activity | the session is no longer valid and I must sign in again to continue |

### US-004: Signed-out visitors see only the sign-in page

**Priority:** high

> As a signed-out visitor, I want to see only the sign-in (and registration) page, so that no shelves or books are exposed to anyone who is not signed in.

| ID | Given | When | Then |
|---|---|---|---|
| AC-009 | I am not signed in | I open the application or request any shelf or book URL directly | I am shown only the sign-in page and no shelf or book content is displayed |

### US-005: No password recovery when a password is forgotten

**Priority:** medium

> As a user who has forgotten my password, I want to understand that my password cannot be reset, so that I have correct expectations about account recovery in an app that sends no email.

| ID | Given | When | Then |
|---|---|---|---|
| AC-010 | the application sends no email of any kind and offers no reset-by-email flow (stated as an assumption: a forgotten password is effectively unrecoverable) | I am on the sign-in page having forgotten my password | no password-reset or forgot-password option is offered and the inability to recover a lost password is made clear |

## EPIC-002: Shelf management

Creating, naming, listing, renaming and deleting shelves. Shelf names are at most 100 characters and unique per user; duplicates are rejected as "name is taken". Deleting a shelf removes its books. Rename obeys the same length and uniqueness rules as creation (stated assumption).

### US-006: Create a shelf

**Priority:** critical

> As a signed-in user, I want to create a shelf with a name of up to 100 characters, so that I can group my books.

| ID | Given | When | Then |
|---|---|---|---|
| AC-011 | I am signed in and have no shelf named <new-shelf-name> | I create a shelf with a name of 1 to 100 characters | the shelf is created and appears in my list of shelves |
| AC-012 | I already have a shelf named <new-shelf-name> | I try to create another shelf with that same name | creation is rejected with the message "name is taken" and no second shelf is created |
| AC-013 | I am signed in | I submit a shelf name that is empty or longer than 100 characters | creation is rejected with a validation message and no shelf is created |

### US-007: View my list of shelves

**Priority:** high

> As a signed-in user, I want to see a list of my own shelves, so that I can choose one to open.

| ID | Given | When | Then |
|---|---|---|---|
| AC-014 | I am signed in and have one or more shelves | I open my shelves view | I see a list of my own shelves and no shelves belonging to any other user |
| AC-015 | I am signed in and have no shelves yet | I open my shelves view | I see an empty state inviting me to create a shelf |

### US-008: Rename a shelf

**Priority:** medium

> As a signed-in user, I want to rename one of my shelves, so that I can correct or update its name.

| ID | Given | When | Then |
|---|---|---|---|
| AC-016 | I own a shelf | I rename it to a name of 1 to 100 characters that I do not already use | the shelf is saved with the new name |
| AC-017 | I own a shelf | I rename it to a name already used by another of my shelves | the rename is rejected with the message "name is taken" and the name is unchanged |
| AC-018 | I own a shelf | I submit a new name that is empty or longer than 100 characters | the rename is rejected with a validation message and the name is unchanged |

### US-009: Delete a shelf and its books

**Priority:** medium

> As a signed-in user, I want to delete one of my shelves, so that I can remove a collection I no longer want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-019 | I own a shelf that contains books | I delete the shelf | the shelf and all of its books are removed and the shelf no longer appears in my list |

## EPIC-003: Book management within a shelf

Adding books with required title and author, editing title/author, marking read/unread, deleting, and viewing a shelf's books newest-first showing title, author and read status. Enforces the per-shelf capacity limit with a shelf-full message.

### US-010: Add a book to a shelf

**Priority:** critical

> As a signed-in user, I want to add a book with a required title and author to one of my shelves, so that I can record a book in my collection.

| ID | Given | When | Then |
|---|---|---|---|
| AC-020 | I own a shelf that is below its book limit | I add a book providing both a title and an author | the book is added to that shelf and appears at the top of the newest-first list, marked unread by default |
| AC-021 | I own a shelf | I try to add a book with a missing title or a missing author | the book is not added and I am shown a validation message that both are required |

### US-011: Shelf-full limit enforced when adding books

**Priority:** high

> As a signed-in user, I want to be told when a shelf has reached its maximum number of books, so that I understand why I cannot add more to that shelf.

| ID | Given | When | Then |
|---|---|---|---|
| AC-022 | a shelf already holds the maximum number of books (MAX_BOOKS_PER_SHELF, an operator-configured deployment setting defaulting to 50, not user-editable) | I try to add another book to that shelf | the book is not added and the app tells me the shelf is full |

### US-012: View a shelf's books newest-first

**Priority:** high

> As a signed-in user, I want to view the books on a shelf as a list ordered newest-first showing title, author and read status, so that I can see what is on the shelf at a glance.

| ID | Given | When | Then |
|---|---|---|---|
| AC-023 | I own a shelf with several books added at different times | I open the shelf | I see its books ordered newest-added first, each showing title, author and whether it is read or unread |
| AC-024 | I own a shelf with no books | I open the shelf | I see an empty state indicating the shelf has no books yet |

### US-013: Edit a book's title and author

**Priority:** medium

> As a signed-in user, I want to edit the title and author of a book on my shelf, so that I can correct mistakes or update details.

| ID | Given | When | Then |
|---|---|---|---|
| AC-025 | I own a book | I edit it with a non-empty title and a non-empty author and save | the book shows the updated title and author |
| AC-026 | I own a book | I try to save an edit with an empty title or empty author | the change is rejected with a validation message and the book is unchanged |

### US-014: Mark a book read or unread

**Priority:** medium

> As a signed-in user, I want to toggle a book between read and unread, so that I can track my reading progress.

| ID | Given | When | Then |
|---|---|---|---|
| AC-027 | I own a book currently marked unread | I mark it as read | its read status shows as read in the shelf list |
| AC-028 | I own a book currently marked read | I mark it as unread | its read status shows as unread in the shelf list |

### US-015: Delete a book

**Priority:** medium

> As a signed-in user, I want to delete a book from my shelf, so that I can remove entries I no longer want.

| ID | Given | When | Then |
|---|---|---|---|
| AC-029 | I own a book on a shelf | I delete it | the book is removed and no longer appears in the shelf's list, while the other books remain |

## EPIC-004: Per-user data isolation

Strict isolation so that each user can only see and change their own shelves and books; any attempt to reach another user's shelf or book returns "not found".

### US-016: Another user's shelf or book returns not found

**Priority:** critical

> As a signed-in user, I want to be unable to see or change shelves and books that are not mine, so that my data and others' data stay private.

| ID | Given | When | Then |
|---|---|---|---|
| AC-030 | a shelf belongs to another user | I try to view, rename, delete, or add a book to that shelf | the request returns "not found" and nothing about that shelf is revealed or changed |
| AC-031 | a book belongs to another user | I try to view, edit, toggle, or delete that book | the request returns "not found" and nothing about that book is revealed or changed |

## EPIC-005: Platform, data and commercial constraints

Non-functional context: a responsive web application (no native mobile/desktop), backed by PostgreSQL, free with no payments or subscriptions. These are stated assumptions to be surfaced; no scale or availability targets were set.

### US-017: Responsive web application backed by PostgreSQL

**Priority:** medium

> As a user, I want to use the app through a responsive web interface on common screen sizes, so that I can manage my shelves on desktop or mobile browsers without needing a native app.

| ID | Given | When | Then |
|---|---|---|---|
| AC-032 | the product is delivered as a responsive web app only, backed by PostgreSQL, with no native mobile or desktop app (stated assumption, no special performance or availability targets) | I open the app in a browser on a small or large screen | the shelves and books views are usable and legible at that screen size |
| AC-033 | I create or change shelves and books | the data is saved | it is persisted in PostgreSQL and is still present when I sign in again |

### US-018: Free app with no payments

**Priority:** low

> As a user, I want to use the whole app without any charge, so that I never encounter billing, payment or subscription steps.

| ID | Given | When | Then |
|---|---|---|---|
| AC-034 | the app is free with no payments, billing or subscriptions of any kind (stated assumption) | I use any feature of the app | I am never asked to pay, enter payment details, or subscribe |
<!-- sdlc:auto:end epics -->
