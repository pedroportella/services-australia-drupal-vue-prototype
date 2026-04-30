# Architecture Overview

## Overview

This prototype demonstrates a modern government service platform using:

- Vue 3 frontend (SPA)
- Drupal 10 backend (headless CMS + API)
- Symfony services for business logic
- MySQL/MariaDB (Aurora-ready)
- Docker for local parity
- GitLab CI/CD for delivery

## Key Principles

### 1. Separation of concerns

- Frontend: presentation + UX
- Drupal: content + API exposure
- Symfony services: business logic

### 2. API-first design

All interactions are via REST endpoints.

This enables:
- future mobile apps
- external integrations
- scalability

### 3. Headless Drupal

Drupal is used for:
- structured content
- validation
- workflow (future)
- auditability (government requirement)

### 4. Stateless frontend

Vue app consumes APIs only.

No business logic leakage.

### 5. Cloud-ready

- Dockerised
- Aurora-compatible DB
- CI/CD pipeline ready for GitLab

## Why this fits Services Australia

- aligns with GovCMS/Drupal ecosystem
- supports accessibility and structured content
- enables integration with external government systems
- scalable and maintainable