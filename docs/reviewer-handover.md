# Reviewer Handover

## What This Is

This is a validated full-stack vertical slice for a government-style Citizen Service Record workflow, with a short-lived frontend review deployment.

It demonstrates a decoupled Vue frontend, Drupal backend, MariaDB persistence, supporting document upload, Drupal administration visibility and automated verification.

It remains a prototype boundary and is not an official Services Australia system.

## Live Review

[Open the Citizen Service Record review demo](https://sa-citizen-service-record-review-w5cfo.ondigitalocean.app/)

The public link uses seeded browser-local sample data and is visibly labelled as
a review demo. It does not expose the Drupal backend, MariaDB, administrator
routes or document storage. Do not enter real personal information.

For a quick review:

1. Open submitted records and inspect a seeded record.
2. Start a new service record and move through the form.
3. Submit sample data and confirm the record appears in the list.
4. Select a submitted record and move it to under review.

Use the local Docker path below to inspect Drupal-owned persistence,
backend-authoritative validation and administration.

## Fast Review Path

1. Start the Docker stack and install Drupal.
2. Open the Vue frontend at `http://localhost:5173`.
3. Create a service record, optionally with related parties and supporting documents.
4. Submit the record.
5. Log in to Drupal at `http://localhost:8080/user/login`.
6. Review submitted applications at `http://localhost:8080/admin/citizen-service-records`.

Local prototype administrator:

```txt
Username: admin
Password: admin
```

## Minimal Run Commands

From the repository root:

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

Quick smoke:

```bash
curl -i http://localhost:8080/api/service-records
curl -i http://localhost:5173
```

## Verification Commands

Fast local checks:

```bash
composer --working-dir=backend test:unit
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend test:e2e
```

Real Docker-backed browser check:

```bash
pnpm --dir frontend test:e2e:real
```

The real browser check talks to the Drupal API at `http://localhost:8080/api` and cleans up created service records after the run.

## What Is Real

- Vue multi-step service record workflow.
- Drupal custom module and routes.
- Backend-authoritative validation.
- Supporting document upload policy and Drupal file writes.
- MariaDB persistence in `citizen_service_record_application`.
- Submitted-record list search, status tabs, sorting, pagination, row actions and selection.
- Selected-record batch workflow for moving submitted records to under review.
- Drupal admin register and detail pages.
- Focused backend PHPUnit coverage.
- Frontend unit tests and Playwright browser coverage.
- Local Docker runtime.

## What Is Simulated Or Prototype-Only

- The service is not an official government system.
- No real citizen data should be used.
- Local `admin` / `admin` credentials are for review only.
- Public API access exists for local prototype review and E2E cleanup.
- No myGov, PRODA, SSO or enterprise IAM integration exists.
- No production authorization, ownership checks or audit trail exists.
- Uploaded files are not malware scanned, privately stored or retention governed.
- Later case-management workflow states beyond the first review transition are not fully implemented.

## Production-Next Priorities

1. Identity and role model for citizens, service officers, leads, administrators and auditors.
2. Authenticated API access, ownership checks and least-privilege admin permissions.
3. Private file storage, access-controlled downloads, malware scanning and retention rules.
4. Audit trail, structured logging, redaction and operational monitoring.
5. Drupal configuration export/import and deployment runbooks.
6. Kernel/browser coverage for route wiring, admin pages and file handling.

## Useful Docs

- [docs/architecture-overview.md](architecture-overview.md)
- [docs/local-development-runbook.md](local-development-runbook.md)
- [docs/backend-architecture.md](backend-architecture.md)
- [docs/frontend-architecture.md](frontend-architecture.md)
- [docs/frontend-roadmap.md](frontend-roadmap.md)
- [docs/testing-strategy.md](testing-strategy.md)
- [docs/auth-permissions-boundary.md](auth-permissions-boundary.md)
- [docs/ci-cd.md](ci-cd.md)
- [docs/digitalocean-deployment.md](digitalocean-deployment.md)
