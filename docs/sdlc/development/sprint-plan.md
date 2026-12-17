# Sprint Plan

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start sprints -->
## Sprint 1: Sprint 1

EPIC-001 Account registration and access control

Capacity: 30 points · Committed: 11

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-001 | Story | Self-register with email and password | 3 | backend-agent | — |
| US-002 | Story | Sign in to an existing account | 2 | backend-agent | US-001 |
| US-003 | Story | Sign out and end the session | 3 | backend-agent | US-002 |
| US-004 | Story | Signed-out visitors see only the sign-in page | 2 | frontend-agent | US-002 |
| US-005 | Story | No password recovery when a password is forgotten | 1 | frontend-agent | US-002 |

## Sprint 2: Sprint 2

EPIC-002 Shelf management

Capacity: 30 points · Committed: 12

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-006 | Story | Create a shelf | 3 | backend-agent | US-002 |
| US-007 | Story | View my list of shelves | 3 | frontend-agent | US-006 |
| US-008 | Story | Rename a shelf | 3 | backend-agent | US-006 |
| US-009 | Story | Delete a shelf and its books | 3 | backend-agent | US-006 |

## Sprint 3: Sprint 3

EPIC-003 Book management within a shelf + EPIC-004 Per-user data isolation

Capacity: 30 points · Committed: 20

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-010 | Story | Add a book to a shelf | 3 | backend-agent | US-006 |
| US-011 | Story | Shelf-full limit enforced when adding books | 2 | backend-agent | US-010 |
| US-012 | Story | View a shelf's books newest-first | 3 | frontend-agent | US-010 |
| US-013 | Story | Edit a book's title and author | 3 | backend-agent | US-010 |
| US-014 | Story | Mark a book read or unread | 2 | backend-agent | US-010 |
| US-015 | Story | Delete a book | 2 | backend-agent | US-010 |
| US-016 | Story | Another user's shelf or book returns not found | 5 | security-agent | US-007, US-008, US-009, US-012, US-013, US-014, US-015 |

## Sprint 4: Sprint 4

Non-functional requirements and validation

Capacity: 30 points · Committed: 4

| Key | Type | Title | Points | Role | Depends on |
|---|---|---|---|---|---|
| US-017 | Story | Responsive web application backed by PostgreSQL | 3 | frontend-agent | US-007, US-012 |
| US-018 | Story | Free app with no payments | 1 | qa-agent | — |

## Unscheduled

_Nothing unscheduled._
<!-- sdlc:auto:end sprints -->
