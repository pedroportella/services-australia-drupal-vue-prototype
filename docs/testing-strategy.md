# Testing Strategy

## Overview

The project includes automated testing for frontend logic and browser-based user journeys.

The testing approach validates that the delivered service record workflow works consistently and that core user journeys remain stable during development.

## Delivered Capabilities

- Frontend unit tests with Vitest.
- Browser automation with Playwright.
- Scenario-based service record journeys.
- Headless and headed browser execution.
- Interactive Playwright UI support.
- CI-compatible test commands.

## Unit Testing

Vitest is used for frontend unit testing.

Coverage is focused on frontend behaviour that can be validated without a browser, including logic and component-level expectations where applicable.

Current frontend unit coverage includes service record validation and API error mapping for backend validation responses.

It also covers the frontend mock API used for fast FE-only development.

Command:

```bash
pnpm --dir frontend test
```

The backend validation and document policy contracts have focused PHPUnit coverage for custom module services.

Command:

```bash
composer --working-dir=backend test:unit
```

Current backend unit coverage includes payload validation, supporting document policy, shared constants, status labels, derived accepted MIME types, API response correlation behavior, list-query parsing, repository list metadata, status counts, batch status request validation and status-transition rules.

## End-to-End Testing

Playwright validates complete user journeys in the browser.

By default the Playwright suite uses a mocked API for fast, repeatable browser coverage. Set `E2E_USE_MOCK=false` to exercise the Drupal-backed prototype stack; in that mode successful submissions are cleaned up through the real `DELETE /api/service-records/{id}` endpoint.

For manual frontend-only development, use:

```bash
pnpm --dir frontend dev:mock
```

This generates runtime config with `SE_FRONTEND_MOCK_API=true` and starts Vite, so routed pages use the frontend mock service instead of Docker or Drupal.

The real E2E script sets `E2E_API_BASE_PATH=http://localhost:8080/api` so cleanup calls go directly to Drupal rather than the Vite frontend origin. Real upload fixtures must contain bytes that match their declared extension and MIME type because the Drupal backend applies server-side document policy checks.

The E2E scripts generate the browser runtime config before Playwright starts. Mock E2E writes `SE_FRONTEND_MOCK_API=true`; real E2E writes `SE_FRONTEND_MOCK_API=false` and `SE_FRONTEND_API_BASE_URL=http://localhost:8080/api`.

Covered behaviours include:

- Application load.
- Service record form completion.
- Related party scenarios.
- Supporting document flow.
- Review and submission behaviour.
- Records list search, status tabs, sorting, pagination, row actions and selection behaviour.
- Selected-record batch review updates in mock mode and Drupal-backed mode.
- Keyboard focus and validation visibility.
- Mobile viewport overflow checks.

Commands:

```bash
# Stop local frontend dev servers on known prototype ports.
pnpm --dir frontend dev:stop

# Generate frontend runtime config from local or CI environment values.
pnpm --dir frontend config:local

# Run the frontend app against the mock API.
pnpm --dir frontend dev:mock

# Run all E2E tests headless.
pnpm --dir frontend test:e2e

# Run E2E tests with a visible browser.
pnpm --dir frontend test:e2e:headed

# Run E2E tests against the Docker Drupal API.
pnpm --dir frontend test:e2e:real

# Open the Playwright UI runner.
pnpm --dir frontend test:e2e:ui

# Debug a scenario interactively.
pnpm --dir frontend test:e2e:debug -- service-record-full-related-party-yes.spec.ts
```

## Test Structure

```txt
frontend/apps/citizen-portal/src/tests/e2e/
  helpers/    Page objects, test harness utilities and API mocks
  utils/      Dynamic scenario data generators
  *.spec.ts   Scenario specifications
```

## Administration Verification

After running Playwright scenarios against a local Drupal-backed environment, submitted applications can be reviewed through the Drupal administration page.

```txt
http://localhost:8080/admin/citizen-service-records
```

Authenticate with the local prototype administrator account:

```txt
Username: admin
Password: admin
```

## CI Integration

The current GitLab CI pipeline uses the same frontend command structure as local development for install, lint, unit test and production build checks, and validates backend Composer metadata.

Current automated CI coverage:

- Linting.
- Unit testing.
- Production build.
- Backend Composer validation.

Playwright browser automation is documented and runnable locally through the commands above. It should be added to CI once the pipeline has the required browser dependencies and service orchestration.

Failures should block progression until resolved.
