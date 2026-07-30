# Citizen Service Record

A validated full-stack vertical slice for a government-style Citizen Service Record workflow.

This service slice shows a decoupled Vue frontend, Drupal backend, MariaDB persistence, supporting document upload, submitted-record review, Drupal administration visibility and local/CI validation.

Repository migration push test: GitHub and GitLab remotes can both receive the same project history.

Here, "vertical slice" means one representative workflow cuts through the full product stack rather than showing an isolated frontend mockup or backend API stub:

- Vue captures, validates, submits and lists service records.
- Drupal owns API routes, backend validation, document handling and persistence.
- MariaDB stores submitted application data.
- Drupal admin pages expose submitted records for staff-style review.
- Automated frontend, backend and browser checks validate the delivered path.

It is still a prototype boundary, not an official Services Australia system or production-ready government service.

## Live Review

[Open the Citizen Service Record review demo](https://sa-citizen-service-record-review-w5cfo.ondigitalocean.app/)

The short-lived DigitalOcean build is a frontend-only review environment with
seeded browser-local sample data. It does not expose Drupal, MariaDB,
administrator routes or document storage. Do not enter real personal
information.

## Repository Shape

```txt
frontend/   Vue workspace with app routes, packages, tests and Playwright configuration
backend/    Drupal application, custom module and Composer dependencies
docker/     Local Nginx, PHP-FPM and Docker runtime configuration
docs/       Architecture, testing, runbook and reviewer handover notes
```

## Screenshots

| Frontend dashboard | New service record |
| --- | --- |
| ![Citizen Service Record frontend dashboard](docs/screenshots/services-australia-frontend-home.png) | ![New citizen service record form](docs/screenshots/services-australia-frontend-new-record.png) |

| Submitted records | Submitted record detail |
| --- | --- |
| ![Submitted service records list](docs/screenshots/services-australia-frontend-records-list.png) | ![Submitted service record detail](docs/screenshots/services-australia-frontend-record-detail.png) |

| Drupal admin records | Drupal admin record detail |
| --- | --- |
| ![Drupal admin citizen service records list](docs/screenshots/services-australia-backend-records-admin.png) | ![Drupal admin citizen service record detail](docs/screenshots/services-australia-backend-record-admin-detail.png) |

## What Is Real

- Vue 3 service record workflow with applicant, contact, related party, supporting document, review and submission steps.
- Drupal custom module with service record API routes.
- Backend-authoritative validation for submitted records.
- Supporting document upload policy and Drupal-managed file writes.
- MariaDB persistence for submitted prototype records.
- Submitted-record list/detail surfaces in the Vue app.
- Selected-record batch workflow for moving submitted records to under review.
- Drupal admin register and detail pages for submitted applications.
- Frontend unit tests, backend unit tests and Playwright browser coverage.
- Docker Compose stack for local full-stack review.

## What Is Simulated

- This is not an official government system.
- No real citizen data should be used.
- Local `admin` / `admin` credentials are for review only.
- Public prototype API access exists for local review and automated test cleanup.
- myGov, PRODA, SSO, enterprise IAM, production authorization and audit controls are not implemented.
- Uploaded files are not malware scanned, privately stored or retention governed.
- Later case-management workflow states beyond the first review transition are not fully implemented.

## Tech Stack

- Frontend: Vue 3, Vite, Pinia, Vue Router, Sass, TypeScript.
- Backend: Drupal 10, PHP 8.3, Symfony components, Composer, Drush.
- Database: MariaDB.
- Runtime: Docker, Docker Compose, Nginx, PHP-FPM.
- Testing: Vitest, PHPUnit and Playwright.
- CI/CD: GitLab CI.

## Run Locally

Run from the repository root.

```bash
docker compose build
docker compose run --rm php composer install
docker compose up -d mariadb php nginx frontend
docker compose exec php vendor/bin/drush site:install minimal \
  --site-name="Citizen Service Record" \
  --account-name=admin \
  --account-pass=admin \
  -y
docker compose exec php vendor/bin/drush pm:enable citizen_service_record -y
docker compose exec php vendor/bin/drush updatedb -y
docker compose exec php vendor/bin/drush cache:rebuild
```

Open:

- Frontend: `http://localhost:5173`
- Drupal API: `http://localhost:8080/api/service-records`
- Drupal admin: `http://localhost:8080/user/login` with `admin` / `admin`
- Submitted applications: `http://localhost:8080/admin/citizen-service-records`

For a fuller setup and troubleshooting command list, see [docs/local-development-runbook.md](docs/local-development-runbook.md).

## Verify

```bash
composer --working-dir=backend test:unit
pnpm --dir frontend install
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend exec playwright install chromium
pnpm --dir frontend test:e2e
```

Real Docker-backed browser check:

```bash
pnpm --dir frontend test:e2e:real
```

## Frontend-Only Development

Use the mock API path for fast UI iteration without Drupal.

```bash
pnpm --dir frontend install
pnpm --dir frontend dev:mock
```

The frontend reads browser runtime configuration from `frontend/apps/citizen-portal/public/assets/runtime-config.js`. Regenerate it from local environment values with:

```bash
pnpm --dir frontend config:local
```

## Key Docs

- [Reviewer handover](docs/reviewer-handover.md)
- [DigitalOcean review deployment](docs/digitalocean-deployment.md)
- [Local development runbook](docs/local-development-runbook.md)
- [Architecture overview](docs/architecture-overview.md)
- [Backend architecture](docs/backend-architecture.md)
- [Frontend architecture](docs/frontend-architecture.md)
- [Frontend roadmap](docs/frontend-roadmap.md)
- [Testing strategy](docs/testing-strategy.md)
- [Auth and permissions boundary](docs/auth-permissions-boundary.md)
- [CI/CD](docs/ci-cd.md)

## Production Next Steps

- Add real identity, ownership checks and least-privilege role boundaries.
- Harden document storage, malware scanning, retention and access-controlled downloads.
- Add audit trail, privacy-safe logging, monitoring and operational runbooks.
- Export and govern Drupal configuration for repeatable deployment.
- Expand kernel/browser coverage for admin routes, file handling and production workflow states.
