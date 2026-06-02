# Backend Architecture

## Overview

The backend is implemented with Drupal 10 and provides the API, persistence, document handling, and administration capability for the Citizen Service Record validated full-stack vertical slice.

Drupal owns submitted application data and exposes the required service record endpoints to the Vue frontend.

## Delivered Capabilities

- Custom Drupal module for service record functionality.
- REST API for service record creation, listing, retrieval and deletion.
- REST API for supporting document upload and selected record status updates.
- Supporting document upload handling.
- MariaDB-backed persistence.
- Administrator view for submitted applications.

## Drupal Application

The backend uses Drupal 10 with PHP and Symfony components.

Primary responsibilities:

- Accept service record submissions.
- Validate backend request handling.
- Persist service record data.
- Manage supporting document metadata and storage.
- Provide administrative visibility through Drupal.

## Custom Module Service Boundaries

The custom module keeps HTTP handling, validation, orchestration, persistence and upload handling in separate classes where practical.

| Class | Responsibility |
| --- | --- |
| `ServiceRecordController` | HTTP request parsing, JSON responses and Drupal admin render arrays |
| `ServiceRecordPayloadValidator` | Backend-authoritative payload validation |
| `ServiceRecordApiResponseFactory` | JSON response shaping and safe correlation ID headers |
| `ServiceRecordSubmissionService` | Validate-and-create orchestration for submitted records |
| `ServiceRecordListQuery` | List endpoint query parsing for search, status filters, sorting and pagination |
| `ServiceRecordBatchStatusRequest` | Batch status request parsing and payload validation |
| `ServiceRecordStatusTransitionValidator` | Per-record workflow transition validation |
| `ServiceRecordRepository` | Database persistence, record retrieval, list querying and status updates |
| `SupportingDocumentPolicy` | Supporting document size, extension, MIME and filename policy |
| `SupportingDocumentUploadService` | Supporting document upload handling, Drupal file writes and optional media creation |

The controller remains the integration point for routes, while services own reusable behavior that should be tested or hardened independently.

Shared constants and policy values live in `ServiceRecordConstants`. Derived values, such as accepted document MIME types, should be computed from the canonical extension-to-MIME mapping instead of maintained as separate parallel lists.

## API Surface

The backend exposes service record endpoints consumed by the frontend and automated tests.

| Capability | Endpoint |
| --- | --- |
| List service records | `GET /api/service-records` |
| Create service record | `POST /api/service-records` |
| Upload supporting document | `POST /api/service-records/documents` |
| Mark selected records as under review | `POST /api/service-records/batch-status` |
| View service record | `GET /api/service-records/{id}` |
| Delete service record | `DELETE /api/service-records/{id}` |
| Application administration | `/admin/citizen-service-records` |

The list endpoint supports search, public status filters, sorting and pagination query parameters. Responses include `items` and `meta`, where `meta` carries pagination details and public status counts for `SUBMITTED`, `UNDER_REVIEW` and `COMPLETED`.

The batch status endpoint currently supports the public `SUBMITTED` to `UNDER_REVIEW` transition. It returns successfully updated record summaries, per-record errors for records that cannot transition, and refreshed list metadata. `ACTION_REQUIRED` remains an admin/backend-only lifecycle value and is not accepted as a public batch target.

## Auth And Permissions Boundary

The local API routes are intentionally open to the Vue frontend for prototype review and automated test cleanup. This includes `DELETE /api/service-records/{id}`, which is a local E2E cleanup convenience rather than a production access model.

The Drupal administration register and detail pages require the module-specific `administer citizen service records` permission. The local `admin` / `admin` account is prototype-only.

Production would need authenticated API access, ownership checks, least-privilege service-officer roles, private file access and auditable workflow permissions before any real citizen data could be handled.

See `docs/auth-permissions-boundary.md` for the full boundary.

## Validation Contract

Drupal is authoritative for service record payload validation. The Vue frontend validates for user experience, but `POST /api/service-records` still validates the submitted payload before persistence.

Invalid JSON returns `400`:

```json
{
  "message": "Invalid JSON payload.",
  "meta": {
    "correlationId": "generated-or-supplied-id"
  }
}
```

Validation failures return `422` with field-keyed errors:

```json
{
  "message": "Validation failed.",
  "errors": {
    "applicant.firstName": "Enter the applicant first name.",
    "contact.email": "Enter a valid email address."
  },
  "meta": {
    "correlationId": "generated-or-supplied-id"
  }
}
```

The validation service checks required applicant/contact fields, date/email/phone formats, related party list shape, supporting document list shape, document count, document metadata, size and supported MIME type metadata.

The administration page is available after Drupal installation and module enablement.

```txt
http://localhost:8080/admin/citizen-service-records
```

Local prototype administrator credentials:

```txt
Username: admin
Password: admin
```

## Observability Boundary

API responses include an `X-Correlation-ID` response header. When callers provide a safe `X-Correlation-ID` request header, the backend reflects it; otherwise it generates a random prototype correlation ID.

Error responses also include the same value in `meta.correlationId` so support or review notes can refer to a safe error reference without exposing personal data.

This is a prototype observability foundation only. Production would still need structured logs, redaction rules, log routing, dashboards, alerting, SIEM integration and retention controls.

## Data Model

The backend persists service record information including:

- Applicant details.
- Contact details.
- Related parties.
- Supporting document references.
- Submission metadata.

## Supporting Documents

Document handling is managed by the backend so uploaded files and metadata remain associated with the submitted service record.

Backend responsibilities include:

- Receiving uploaded file payloads.
- Applying prototype upload policy for size, extension, MIME metadata and extension/MIME consistency.
- Sanitising uploaded filenames.
- Storing file content through the Drupal-managed file system.
- Persisting document metadata.
- Linking documents to service records.

Production document handling would still need malware scanning, private storage, access-controlled downloads, retention policy, audit events and operational alerting.

## Database

MariaDB provides local relational persistence for Drupal and submitted prototype applications.

The custom module creates and owns the `citizen_service_record_application` table. The table stores list-friendly fields such as reference number, applicant name, status, and submitted timestamp, plus the full submitted record payload as JSON so the prototype can preserve the current API shape without extra Drupal entity configuration.

Typical local database access:

```bash
docker compose exec mariadb mariadb -uroot -proot
```

Application-user access:

```bash
docker compose exec mariadb mariadb -ucitizen_service -pcitizen_service citizen_service
```

## Operational Commands

```bash
# Install backend dependencies.
docker compose run --rm php composer install

# Install Drupal locally.
docker compose exec php vendor/bin/drush site:install minimal \
  --site-name="Citizen Service Record" \
  --account-name=admin \
  --account-pass=admin \
  -y

# Enable the custom module.
docker compose exec php vendor/bin/drush pm:enable citizen_service_record -y

# Apply module schema updates for existing local installs.
docker compose exec php vendor/bin/drush updatedb -y

# Rebuild Drupal cache.
docker compose exec php vendor/bin/drush cache:rebuild

# Check Drupal status.
docker compose exec php vendor/bin/drush status
```

## Backend Test Command

Focused custom-module unit tests can be run from the repository root:

```bash
composer --working-dir=backend test:unit
```

This currently covers backend-authoritative payload validation, document upload policy, shared service-record constants, list-query parsing, repository list metadata, status-count behaviour, batch status request validation and status-transition rules. Drupal kernel/browser coverage is still a production-next test harness gap.

## Integration Points

- Vue frontend submits records through REST APIs.
- Playwright test journeys exercise the frontend submission experience.
- Drupal admin users review submitted applications through the admin page.
- MariaDB stores persisted application data in `citizen_service_record_application`.

## Administration Review Workflow

The Drupal administration area provides a prototype review register at `/admin/citizen-service-records`.

Current admin capabilities:

- search by reference, applicant, record id or contact email;
- filter by status;
- inspect uploaded file and related party counts;
- view applicant, contact, related party and uploaded file details;
- see the intended review lifecycle.

The public API can persist the first workflow transition from `Submitted` to `Under review` for selected records. `Action required` and `Completed` remain prototype lifecycle values for display and future workflow expansion rather than complete case-management transitions.

## Administration Theme Refinement

The prototype uses Drupal's Claro administration theme for service record admin routes and user account administration surfaces. The custom module adds a lightweight preheader and scoped admin CSS so application review, standard admin pages and user account pages share one visual shell.

The admin layout deliberately follows the preheader content rail: content header and main layout containers are centred on the same `1240px` rail with `1rem` side padding. The outer Claro page shell is left flat, while only the application dashboard panels retain light one-pixel frames. This avoids nested card styling around `/admin/citizen-service-records`, `/user/1` and `/user/1/edit`.
