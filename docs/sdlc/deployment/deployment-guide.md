# Deployment Guide

> Maintained by QuorQ AI SDLC. Text between `sdlc:auto` markers is regenerated; anything outside them is yours and is kept.

<!-- sdlc:auto:start how-it-deploys -->
Pushes to `main` run `.github/workflows/deploy.yml`, which builds the API image (if there is a backend) and deploys the SPA to AWS Amplify. Commits touching only `docs/sdlc/**` don't deploy. Deployments can also be started from the platform's Deployment tab.
<!-- sdlc:auto:end how-it-deploys -->

<!-- sdlc:auto:start environments -->
| Name | Service | Runtime | Scaling | Environment |
|---|---|---|---|---|
| Angular SPA (S3 + CloudFront) | Static web hosting for the built Angular 22 app | Amazon S3 with CloudFront CDN | CDN edge cache, effectively unlimited for static assets | dev |
| Express API (EC2 / ECS Fargate) | Express 5 REST API container | Node.js 22 on a single small AWS compute instance | Single instance for the lightweight build; vertical resize or add instances behind an ALB later | dev |
| PostgreSQL (RDS) | Managed PostgreSQL 16 | Amazon RDS for PostgreSQL 16, single small instance | Single managed instance with automated backups; grow instance class or add a read replica later | dev |
<!-- sdlc:auto:end environments -->

<!-- sdlc:auto:start live -->
**Frontend URL:** https://p8e5390203f27.dshared.amplifyapp.local

**Backend URL:** https://8e5390203f27.local.awsapprunner.local

**Database:** PostgreSQL · aisdlc_8e5390203f27

**Version:** 982de6ed2d65

**Commit:** `982de6e`

**Finished:** 2026-12-18
<!-- sdlc:auto:end live -->

<!-- sdlc:auto:start topology -->
```mermaid
graph LR
  n_Angular_SPA__S3___CloudFront_["Angular SPA (S3 + CloudFront)<br/>Static web hosting for the built Angular 22 app"]
  n_Express_API__EC2___ECS_Fargate_["Express API (EC2 / ECS Fargate)<br/>Express 5 REST API container"]
  n_PostgreSQL__RDS_["PostgreSQL (RDS)<br/>Managed PostgreSQL 16"]
  n_Angular_SPA__S3___CloudFront_ -->|"HTTPS"| n_Express_API__EC2___ECS_Fargate_
  n_Express_API__EC2___ECS_Fargate_ -->|"TCP/TLS (5432)"| n_PostgreSQL__RDS_
```
<!-- sdlc:auto:end topology -->
