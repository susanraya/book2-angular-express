<!-- sdlc:auto:start adr -->
# ADR-0004: Use AWS for Cloud

Status: Accepted  
Date: 2026-12-17

## Context and Problem Statement

Which Cloud technology does the project use? Decided in architecture v1.

## Considered Options

- AWS
- Azure
- Google Cloud

## Decision Outcome

Chosen option: AWS, because The approved cloud. S3+CloudFront for the SPA and a single small compute instance plus RDS PostgreSQL match the lightweight build with no scale targets (NFR-010), and the two-origin split (CDN host vs API host) is native here.

## Consequences

A single API instance has no automatic failover in dev; acceptable for the stated modest usage and easily extended with an ALB and a second instance later.
<!-- sdlc:auto:end adr -->