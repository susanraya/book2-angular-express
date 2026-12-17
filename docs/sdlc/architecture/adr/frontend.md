<!-- sdlc:auto:start adr -->
# ADR-0001: Use Angular 22 for Frontend

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Frontend technology does the project use? Decided in architecture v1.

## Considered Options

- Angular 22
- React
- Vue

## Decision Outcome

Chosen option: Angular 22, because The approved frontend. Delivers the responsive SPA (NFR-006) with reactive forms for client-side validation of email, password, shelf name length and required book fields, and a router guard that shows only the sign-in page when no valid session token is held (US-004).

## Consequences

Angular's structure is heavier than a minimal SPA for an app this small, but gives built-in forms, routing and HTTP tooling out of the box. It stores the opaque Bearer token and attaches it via an HTTP interceptor.
<!-- sdlc:auto:end adr -->