# Testing strategy

## Frontend

- Unit tests for stores, validators and payload builders
- Component tests for wizard sections
- Playwright tests for critical user journeys

## Backend

- PHP unit tests for services
- Kernel tests for Drupal integration
- API tests for REST endpoints

## End-to-end journeys

Core journeys:

1. Create a service record
2. Review before submit
3. Submit record
4. Search submitted records
5. View submitted record
6. Upload supporting documents

## Playwright scenario structure

The Vue prototype now follows the same testing style used in the RBDM project:

```txt
frontend/src/tests/e2e/
  helpers/
    CitizenServiceRecordPO.ts
    serviceRecordsApiMock.ts
    testHarness.ts
  utils/
    generateCitizenServiceRecordData.ts
  service-record-full-related-party-no.spec.ts
  service-record-full-related-party-yes.spec.ts
```

The helpers keep form navigation and assertions out of individual specs. The data generator creates unique applicant names, emails and file names so the same flow can run repeatedly without hard-coded collisions.

The Playwright harness mocks the service-record API at the browser boundary. This keeps the frontend E2E tests fast and reliable while still exercising the complete Vue wizard, Pinia store, file-upload UI, review page and submitted record view.

## Useful commands

```bash
# Run all browser tests headless.
pnpm --dir frontend test:e2e

# Run a single scenario and watch Chromium open.
pnpm --dir frontend test:e2e:headed -- service-record-full-related-party-no.spec.ts

# Open the Playwright UI runner.
pnpm --dir frontend test:e2e:ui

# Debug one scenario step by step.
pnpm --dir frontend test:e2e:debug -- service-record-full-related-party-yes.spec.ts
```
