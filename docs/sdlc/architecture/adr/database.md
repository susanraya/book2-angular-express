<!-- sdlc:auto:start adr -->
# ADR-0003: Use PostgreSQL 16 for Database

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Database technology does the project use? Decided in architecture v1.

## Considered Options

- PostgreSQL 16
- MySQL
- SQLite

## Decision Outcome

Chosen option: PostgreSQL 16, because The approved database. A unique index on (user_id, name) enforces 'name is taken' per user, foreign keys with ON DELETE CASCADE remove a shelf's books, and user_id row filtering guarantees isolation at the data layer (NFR-001). Data persists across sign-ins (NFR-007).

## Consequences

Full relational guarantees for a tiny dataset are more than strictly needed, but they keep the rules correct even if application code has a bug, and the app grows into it without a platform change.
<!-- sdlc:auto:end adr -->