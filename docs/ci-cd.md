# CI/CD Pipeline

## Overview

The project includes GitLab CI/CD configuration to validate the frontend application, automated tests, and build output before changes are considered ready for handover or deployment.

The pipeline is designed around repeatable local commands so failures can be reproduced outside CI.

## Delivered Capabilities

- Dependency installation with pnpm.
- Frontend lint validation.
- Frontend unit testing.
- Production build validation.
- Backend Composer metadata validation.
- Pipeline-friendly reporting.

## Validation Coverage

The CI/CD process validates:

- Code quality through linting.
- Frontend logic through unit tests.
- Application build integrity.
- Backend Composer metadata.

Playwright browser workflow checks are currently documented as local commands and should be promoted into CI once browser dependencies and local service orchestration are added to the pipeline.

## Pipeline Responsibilities

| Area | Responsibility |
| --- | --- |
| Install | Prepare frontend dependencies |
| Lint | Validate code style and maintainability rules |
| Unit tests | Validate frontend logic |
| Build | Confirm production bundle generation |
| Backend validation | Validate Composer metadata |
| Security placeholder | Reserve space for dependency and SAST checks |
| Deploy placeholder | Reserve space for future environment deployment |

## Local Command Parity

The following commands represent the expected local equivalents for CI validation.

```bash
pnpm --dir frontend install
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend exec playwright install chromium
pnpm --dir frontend test:e2e
```

The first four frontend commands match the current GitLab CI jobs. The Playwright commands remain the local browser equivalent until browser automation is wired into CI.

## Artefacts and Reports

Playwright can produce browser test reports and failure artefacts depending on the configured reporter and retry settings.

Common artefacts include:

- HTML test report.
- Screenshots on failure.
- Traces for debugging.
- Video capture when enabled.

## Administration Review After Test Execution

For local handover verification, records produced during browser journeys can be reviewed in Drupal at:

```txt
http://localhost:8080/admin/citizen-service-records
```

Local administrator credentials:

```txt
Username: admin
Password: admin
```

## Operational Notes

- CI should use the same pnpm command paths documented in the root README.
- Browser dependencies must be installed before local or future CI Playwright execution.
- E2E failures should be reviewed with the Playwright trace or UI runner before rerunning repeatedly.
- Deployment should only proceed after lint, unit test, build, backend validation and browser checks pass.

## DigitalOcean Review Release

The short-lived public review deployment is a frontend-only static site that
uses seeded browser-local sample data. It does not expose the Drupal API,
administrator routes or MariaDB.

The tracked App Platform template lives at `.do/app.template.yml`. Validate it
with:

```bash
doctl apps spec validate .do/app.template.yml
```

See [DigitalOcean review deployment](digitalocean-deployment.md) for the deploy,
smoke-test and teardown workflow. DigitalOcean is review infrastructure only;
the full-stack Docker runtime remains local evidence and production hosting
hardening remains production-next.
