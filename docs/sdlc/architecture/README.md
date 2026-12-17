# Architecture

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start narrative -->
## Overview

### ARCH-001 · approved · source: architecture:summary

Lightweight personal bookshelf app built on the approved stack (Angular 22 SPA, Express 5 REST API, PostgreSQL 16) deployed on AWS, with opaque server-side session tokens for auth and strict per-user data isolation.

Approved v1 architecture. Users self-register with email/password (bcrypt hash only, never stored raw), sign in to receive an opaque server-side session token returned in the login response body, and send it as Authorization: Bearer on every call; sign-out or idle expiry revokes the token server-side. Users create/rename/list/delete shelves (names 1-100 chars, unique per user) and add/edit/toggle-read/view(newest-first)/delete books, bounded by a per-shelf capacity limit (MAX_BOOKS_PER_SHELF, default 50). PostgreSQL enforces per-user isolation, name uniqueness, and cascade delete at the data layer, so any other user's shelf or book returns not found. Explicitly out of scope: email sending, payments, file uploads.

### ARCH-COMP-WEB · approved · source: architecture:component:web

Angular 22 responsive SPA for sign-in/registration, shelves and books.

Stores the opaque session token and sends it as Authorization: Bearer on every API call. Shows only the sign-in page when no valid token is held (US-004). Surfaces validation errors, 'name is taken', and shelf-full messages from the API.

**Related:** US-004

### ARCH-COMP-API · approved · source: architecture:component:api

Stateless Express 5 REST API enforcing auth, isolation and business rules.

Enforces authentication via opaque session tokens, per-user authorization/isolation, shelf and book validation, name-uniqueness, the shelf capacity limit, and password hashing. Reads MAX_BOOKS_PER_SHELF and session expiry from configuration rather than hardcoding them.

### ARCH-COMP-DB · approved · source: architecture:component:db

PostgreSQL 16 stores users, sessions, shelves and books, and enforces core invariants at the data layer.

Enforces per-user unique shelf names, foreign keys with cascade delete (shelf->books, user->shelves), and strict row ownership for per-user isolation.

### ARCH-PATH-REGISTER-LOGIN · approved · source: architecture:critical_path:register_signin

Registration validates and hashes credentials, opens a session, and returns an opaque token; sign-in verifies and does the same.

A signed-out visitor registers with a well-formed email and non-empty password. The API validates input, rejects duplicate emails, hashes the password with bcrypt, creates the user, opens a session, and returns an opaque token in the body. Sign-in verifies the password hash and returns a token; any failure (bad email or password) returns one generic message, not a distinguishing one.

**Related:** ARCH-COMP-API, ARCH-COMP-DB

### ARCH-PATH-ADD-BOOK · approved · source: architecture:critical_path:add_book

Adding a book resolves the session, confirms shelf ownership, checks capacity, validates fields, then inserts as unread.

A signed-in user adds a book to a shelf they own. The API resolves the session token, confirms the shelf belongs to the user (else not found), counts existing books against MAX_BOOKS_PER_SHELF, validates required title and author, and inserts the book marked unread.

**Related:** ARCH-COMP-API, ARCH-COMP-DB

### ARCH-PATH-ISOLATION · approved · source: architecture:critical_path:isolation

All shelf and book operations are filtered by authenticated user_id so another user's resources are invisible.

Every shelf and book read/mutate operation filters by the authenticated user_id. A request for another user's resource matches no row and returns not found, revealing nothing about its existence.

**Related:** ARCH-COMP-DB

### ARCH-DATA-MODEL · approved · source: architecture:entities

Four tables: users, sessions, shelves, books, supporting auth, ownership and listing.

users(id, email, password_hash, created_at); sessions(id, user_id, token_hash, created_at, expires_at, revoked_at); shelves(id, user_id, name, created_at); books(id, shelf_id, title, author, is_read, created_at). Session tokens are stored hashed, not in plaintext. Shelf/book rows carry owning user_id (directly or via shelf_id) to support per-user isolation and cascade delete.

**Related:** ARCH-COMP-DB

### ARCH-API-AUTH · approved · source: architecture:endpoints:auth

Three auth endpoints: register, login, logout.

POST /auth/register - creates an account with a well-formed email and non-empty password, then signs in; rejects duplicate email ('email already in use') and invalid input (validation message). POST /auth/login - verifies email and password, opens a session, returns an opaque token in the body; on failure returns a single generic message. POST /auth/logout - revokes the current session token server-side so it can no longer be used.

**Related:** ARCH-PATH-REGISTER-LOGIN

### ARCH-API-SHELVES · approved · source: architecture:endpoints:shelves

CRUD endpoints for shelves, scoped to the authenticated user, with name validation and uniqueness.

GET /shelves - lists the authenticated user's own shelves (empty array when none). POST /shelves - creates a shelf with a name of 1-100 characters; rejects duplicate name ('name is taken') and empty/over-length names (validation). PATCH /shelves/:id - renames an owned shelf under the same length/uniqueness rules; another user's shelf returns not found. DELETE /shelves/:id - deletes an owned shelf and cascade-deletes its books; another user's shelf returns not found.

**Related:** ARCH-PATH-ISOLATION

### ARCH-API-BOOKS · approved · source: architecture:endpoints:books

Endpoints to list, add, edit and delete books on an owned shelf, with capacity and validation enforcement.

GET /shelves/:id/books - lists books on an owned shelf newest-first with title, author and read status (empty array for an empty shelf; another user's shelf returns not found). POST /shelves/:id/books - adds a book with required title and author (unread by default) to an owned shelf; rejects missing title/author, returns shelf-full at MAX_BOOKS_PER_SHELF, and returns not found for another user's shelf. PATCH /books/:id - edits an owned book's title and/or author (both non-empty when saving) and/or toggles is_read; another user's book returns not found. DELETE /books/:id - deletes an owned book, leaving other books on the shelf intact; another user's book returns not found.

**Related:** ARCH-PATH-ADD-BOOK, ARCH-PATH-ISOLATION

### ARCH-DEPLOY-WEB · approved · source: architecture:deployment_node:web

Angular SPA served as a static site via S3 + CloudFront.

Static web hosting for the built Angular 22 app on Amazon S3 with a CloudFront CDN in front, as a separate origin from the API host.

**Related:** ARCH-COMP-WEB

### ARCH-DEPLOY-API · approved · source: architecture:deployment_node:api

Express API runs as a container on a single small compute instance.

Express 5 REST API container running Node.js 22 on a single small AWS compute instance (EC2 / ECS Fargate).

**Related:** ARCH-COMP-API

### ARCH-DEPLOY-DB · approved · source: architecture:deployment_node:db

PostgreSQL runs as a managed single small RDS instance.

Managed PostgreSQL 16 via Amazon RDS for PostgreSQL 16, single small instance; no scale targets were specified.

**Related:** ARCH-COMP-DB

### ARCH-TECH-FRONTEND · approved · source: architecture:tech_decision:frontend

Angular 22 chosen over React/Vue as the approved frontend framework.

Delivers the responsive SPA with reactive forms for client-side validation of email, password, shelf name length and required book fields, and a router guard that shows only the sign-in page when no valid session token is held (US-004). Alternatives considered: React, Vue.

**Related:** US-004

### ARCH-TECH-BACKEND · approved · source: architecture:tech_decision:backend

Express 5 chosen over NestJS/Fastify as the approved backend framework.

A thin REST layer is judged sufficient for auth, shelves and books; middleware enforces Bearer-token sessions, per-user isolation and the shelf capacity limit, with MAX_BOOKS_PER_SHELF and session expiry supplied via configuration. Alternatives considered: NestJS, Fastify.

### ARCH-TECH-DATABASE · approved · source: architecture:tech_decision:database

PostgreSQL 16 chosen over MySQL/SQLite as the approved database.

A unique index on (user_id, name) enforces 'name is taken' per user; foreign keys with ON DELETE CASCADE remove a shelf's books on deletion; user_id row filtering guarantees isolation at the data layer. Data persists across sign-ins. Alternatives considered: MySQL, SQLite.

### ARCH-TECH-CLOUD · approved · source: architecture:tech_decision:cloud

AWS chosen over Azure/Google Cloud as the approved cloud provider.

S3+CloudFront for the SPA plus a single small compute instance and RDS PostgreSQL match the lightweight build with no stated scale targets; the two-origin split (CDN host vs API host) is native to AWS. Alternatives considered: Azure, Google Cloud.
<!-- sdlc:auto:end narrative -->

<!-- sdlc:auto:start building-blocks -->
## Building Block View

| ID | Name | Technology | Responsibility | Depends on |
|---|---|---|---|---|
| web | Angular Web SPA | Angular 22 | Responsive single-page UI for sign-in/registration, shelves and books. Stores the opaque session token and sends it as Authorization: Bearer on every API call. Shows only the sign-in page when no valid token is held and surfaces validation, name-taken and shelf-full messages. | api |
| api | Express REST API | Express 5 | Stateless HTTP API enforcing authentication (opaque session tokens), per-user authorization and isolation, shelf and book validation, name-uniqueness, shelf capacity limit, and password hashing. Reads MAX_BOOKS_PER_SHELF and session expiry from configuration. | db |
| db | PostgreSQL Database | PostgreSQL 16 | Stores users, sessions, shelves and books. Enforces per-user unique shelf names, foreign keys with cascade delete (shelf->books, user->shelves), and strict row ownership for isolation. | — |

```mermaid
graph TD
  c_web["Angular Web SPA"]
  c_api["Express REST API"]
  c_db["PostgreSQL Database"]
  c_web --> c_api
  c_api --> c_db
```
<!-- sdlc:auto:end building-blocks -->

<!-- sdlc:auto:start runtime -->
## Runtime View

### Register and sign in

A signed-out visitor registers with a well-formed email and non-empty password. The API validates input, rejects duplicate emails, hashes the password with bcrypt, creates the user, opens a session, and returns an opaque token in the body. Sign-in verifies the hash and returns a token; failure returns one generic message.

- **Components:** web, api, db
- **Modules:** auth.routes, auth.service, password.util, session.service, validation.schemas
- **Key functions:** register(email, password), login(email, password), hashPassword(password), verifyPassword(password, hash), createSession(userId), issueToken(session)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: POST /auth/register email, password
  A->>A: validate email and password
  A->>D: select user by email
  D-->>A: none found
  A->>A: hash password with bcrypt
  A->>D: insert user
  A->>D: insert session with expiry
  A-->>U: 201 token in body
  U->>U: store token, send Bearer on next calls
```

### Add a book with capacity and ownership checks

A signed-in user adds a book to a shelf they own. The API resolves the session token, confirms the shelf belongs to the user (else not found), counts existing books against MAX_BOOKS_PER_SHELF, validates required title and author, and inserts the book marked unread.

- **Components:** web, api, db
- **Modules:** books.routes, books.service, shelves.service, auth.middleware, config
- **Key functions:** requireAuth(req), getOwnedShelf(userId, shelfId), countBooks(shelfId), addBook(userId, shelfId, title, author)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: POST /shelves/:id/books Bearer token, title, author
  A->>D: select session by token
  D-->>A: valid session userId
  A->>D: select shelf where id and user_id
  D-->>A: shelf or empty
  alt not owned
    A-->>U: 404 not found
  else owned
    A->>D: count books on shelf
    alt at MAX_BOOKS_PER_SHELF
      A-->>U: 409 shelf is full
    else below limit
      A->>A: validate title and author present
      A->>D: insert book read=false
      A-->>U: 201 book
    end
  end
```

### Per-user isolation on read and mutate

Every shelf and book operation filters by the authenticated user_id. A request for another user's resource matches no row and returns not found, revealing nothing.

- **Components:** api, db
- **Modules:** auth.middleware, shelves.service, books.service
- **Key functions:** requireAuth(req), getOwnedShelf(userId, shelfId), getOwnedBook(userId, bookId)

```mermaid
sequenceDiagram
  participant U as Web SPA
  participant A as Express API
  participant D as PostgreSQL
  U->>A: PATCH /books/:id Bearer token
  A->>D: select session by token
  D-->>A: userId
  A->>D: select book join shelf where book.id and shelf.user_id = userId
  D-->>A: empty
  A-->>U: 404 not found
```
<!-- sdlc:auto:end runtime -->

<!-- sdlc:auto:start deployment-view -->
## Deployment View

| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Angular SPA (S3 + CloudFront) | Static web hosting for the built Angular 22 app | Amazon S3 with CloudFront CDN | CDN edge cache, effectively unlimited for static assets | dev |
| Express API (EC2 / ECS Fargate) | Express 5 REST API container | Node.js 22 on a single small AWS compute instance | Single instance for the lightweight build; vertical resize or add instances behind an ALB later | dev |
| PostgreSQL (RDS) | Managed PostgreSQL 16 | Amazon RDS for PostgreSQL 16, single small instance | Single managed instance with automated backups; grow instance class or add a read replica later | dev |

| Source | Target | Protocol |
|---|---|---|
| Angular SPA (S3 + CloudFront) | Express API (EC2 / ECS Fargate) | HTTPS |
| Express API (EC2 / ECS Fargate) | PostgreSQL (RDS) | TCP/TLS (5432) |

```mermaid
graph LR
  n_Angular_SPA__S3___CloudFront_["Angular SPA (S3 + CloudFront)<br/>Static web hosting for the built Angular 22 app"]
  n_Express_API__EC2___ECS_Fargate_["Express API (EC2 / ECS Fargate)<br/>Express 5 REST API container"]
  n_PostgreSQL__RDS_["PostgreSQL (RDS)<br/>Managed PostgreSQL 16"]
  n_Angular_SPA__S3___CloudFront_ -->|"HTTPS"| n_Express_API__EC2___ECS_Fargate_
  n_Express_API__EC2___ECS_Fargate_ -->|"TCP/TLS (5432)"| n_PostgreSQL__RDS_
```
<!-- sdlc:auto:end deployment-view -->

<!-- sdlc:auto:start decisions -->
## Architecture Decisions

| Layer | Choice | ADR |
|---|---|---|
| Frontend | Angular 22 | [ADR-0001](adr/frontend.md) |
| Backend | Express 5 | [ADR-0002](adr/backend.md) |
| Database | PostgreSQL 16 | [ADR-0003](adr/database.md) |
| Cloud | AWS | [ADR-0004](adr/cloud.md) |
<!-- sdlc:auto:end decisions -->

<!-- sdlc:auto:start links -->
## Related Documents

- [Data Model](data-model.md)
- [API Specification](api/openapi.yaml)
- [Architecture Decision Records](adr/README.md)
<!-- sdlc:auto:end links -->
