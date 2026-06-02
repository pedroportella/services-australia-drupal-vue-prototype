# Architecture Overview

## Overview

The Citizen Service Record is a validated full-stack vertical slice for a government-style service workflow. It uses a decoupled architecture with a Vue frontend, Drupal backend, MariaDB database, Docker-based local runtime, and automated validation through unit and browser tests.

The architecture supports independent frontend and backend development while keeping integration points clear and testable. It remains a prototype boundary rather than an official or production-ready government system.

## Delivered Capabilities

- Frontend service record workflow.
- Backend service record API.
- Supporting document upload capability.
- Database-backed persistence.
- Drupal administration visibility for submitted applications.
- Automated frontend and browser test coverage.
- GitLab CI validation.

## Frontend Layer

The frontend is responsible for the user-facing application experience.

- Vue 3 application built with Vite.
- Pinia-based application state.
- Vue Router navigation.
- Form workflow, validation feedback, review, and submission handling.
- REST API communication with the backend.

## Backend Layer

The backend is responsible for data ownership, persistence, and administrative visibility.

- Drupal 10 application.
- PHP and Symfony component foundations.
- Custom service record module.
- REST endpoints for record creation, listing, retrieval, document upload and selected status updates.
- Supporting document handling.
- Drupal admin page for submitted applications.

Submitted records can be reviewed by an authenticated Drupal administrator at:

```txt
http://localhost:8080/admin/citizen-service-records
```

Local prototype credentials:

```txt
Username: admin
Password: admin
```

The admin pages require the custom Drupal permission `administer citizen service records`. The local public API access is a prototype and testability boundary, not a production authorization model. See `docs/auth-permissions-boundary.md`.

## Data Layer

MariaDB stores the service record data managed by Drupal. The custom module owns the `citizen_service_record_application` table for submitted prototype applications.

The backend persists:

- Applicant details.
- Contact details.
- Related party details.
- Supporting document metadata.
- Submitted application records.

## Runtime Layer

Docker Compose provides the local runtime.

- Nginx routes HTTP traffic.
- PHP-FPM executes the Drupal application.
- MariaDB provides the local database.
- The frontend service runs the Vue development server.

## Testing Layer

Automated testing validates the primary application behaviour.

- Vitest validates frontend logic.
- Playwright validates browser-based journeys.
- CI executes repeatable quality gates.

## Integration Boundaries

| Boundary | Responsibility |
| --- | --- |
| Frontend to Backend | REST API submission, listing, retrieval, document upload and selected status updates |
| Backend to Database | Drupal-managed persistence |
| Browser Tests to Frontend | User journey validation |
| Drupal Admin to Backend Data | Administrative review of submitted applications |

## Design Principles

- Clear separation between user experience and backend persistence.
- API-driven integration between frontend and backend.
- Backend ownership of stored service record data.
- Automated tests aligned to delivered user journeys.
- Documentation focused on handover, operation, and delivered capability.

For a concise reviewer walkthrough, see `docs/reviewer-handover.md`.
