<!-- sdlc:auto:start adr -->
# ADR-0002: Use Express 5 for Backend

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Backend technology does the project use? Decided in architecture v1.

## Considered Options

- Express 5
- NestJS
- Fastify

## Decision Outcome

Chosen option: Express 5, because The approved backend. A thin REST layer is enough for auth, shelves and books; middleware enforces Bearer-token sessions, per-user isolation and the shelf capacity limit, and config supplies MAX_BOOKS_PER_SHELF and session expiry.

## Consequences

Express is unopinionated, so validation and structure are added deliberately (zod schemas, a small service layer) rather than provided by the framework.
<!-- sdlc:auto:end adr -->