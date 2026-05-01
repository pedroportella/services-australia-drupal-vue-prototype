# Citizen Service Record Prototype

Interview prototype for a Services Australia-style digital service platform.

This repository demonstrates a production-style architecture using:

- Vue 3, TypeScript, Vite, Pinia, Vue Router and Sass for the frontend
- Drupal 10, PHP 8.3, Symfony-style services and a custom Drupal module for the backend
- MariaDB locally, with configuration kept Aurora-ready
- Docker and Nginx for local development
- GitLab CI/CD pipeline skeleton
- Accessibility, testing, release and support documentation

## Prototype domain

The prototype uses generic, interview-safe terminology:

- Citizen Service Record
- Applicant details
- Contact details
- Related parties and dependants
- Supporting documents
- Review and submit
- Staff list/search
- Read-only record view

## Repository structure

```txt
frontend/   Vue 3 application
backend/    Drupal 10 backend and custom module
docker/     Local Docker/Nginx/PHP configuration
docs/       Architecture and interview documentation
```

## Phase 1 scope

Phase 1 is the architecture skeleton only. It gives us a clean foundation before implementing detailed business logic.

Included:

- Frontend routing skeleton
- Pinia store skeleton
- API service placeholder
- Drupal custom module placeholder
- REST route/controller/service placeholder
- Docker Compose baseline
- GitLab CI baseline
- Architecture documentation

## Local development

```bash
docker compose up --build
```

Frontend local dev only:

```bash
cd frontend
pnpm install
pnpm run dev
```

Backend dependency install only:

```bash
cd backend
composer install
```

## Interview positioning

This prototype is designed to show end-to-end architecture thinking, not just isolated frontend implementation. It demonstrates how a senior engineer can structure a secure, accessible, testable government-style digital service using modern frontend practices and a Drupal/Symfony backend.


## Phase 2 vertical slice

Phase 2 adds the first working end-to-end journey:

- Vue multi-step service record wizard
- Pinia draft state
- frontend validation
- review and submit step
- Drupal API endpoints
- repository persistence boundary
- submitted records list and read-only record view

Run locally:

```bash
docker compose up --build
```

Open:

- Frontend: http://localhost:5173
- Backend API: http://localhost:8080/api/service-records

See `docs/phase-2-vertical-slice.md` for the delivery narrative.

## Phase 3 status

The prototype now includes Phase 3 frontend and API hardening:

- per-step wizard validation;
- session draft persistence;
- supporting document metadata capture;
- staff list search and status filtering;
- Drupal-side request validation with HTTP 422 responses.

See `docs/phase-3-frontend-hardening.md` for the implementation notes and interview talking points.
