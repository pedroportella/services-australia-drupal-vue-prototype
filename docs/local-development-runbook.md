# Local Development Runbook

This runbook keeps the detailed local commands out of the root README while preserving the full setup and verification path for reviewers and developers.

Run commands from the repository root unless noted otherwise.

## Local Access

| Area | URL | Notes |
| --- | --- | --- |
| Frontend | `http://localhost:5173` | Vue application |
| Drupal API | `http://localhost:8080/api/service-records` | Service record API |
| Drupal admin | `http://localhost:8080/user/login` | Login with `admin` / `admin` after local install |
| Applications admin page | `http://localhost:8080/admin/citizen-service-records` | Authenticated Drupal admin view of submitted applications |
| MariaDB | `localhost:3307` | Local database exposed from Docker |

## Clean Local Verification

Use this when you want a fresh local environment.

```bash
# Optional cleanup of generated dependencies, build output and local artefacts.
rm -rf \
  node_modules \
  frontend/node_modules \
  frontend/dist \
  frontend/build \
  frontend/.vite \
  frontend/coverage \
  backend/vendor \
  backend/web/core \
  backend/web/sites/default/files \
  .DS_Store \
  __MACOSX

# Reset containers, networks and the local database volume.
docker compose down -v

# Build local Docker images.
docker compose build

# Install Drupal/PHP dependencies inside the PHP container.
docker compose run --rm php composer install

# Start the runtime services.
docker compose up -d mariadb php nginx frontend

# Confirm container status.
docker compose ps

# Confirm MariaDB connectivity from the PHP container.
docker compose exec php php -r '
new PDO("mysql:host=mariadb;dbname=citizen_service", "citizen_service", "citizen_service");
echo "DB OK\n";
'

# Install Drupal using the local settings.php database configuration.
docker compose exec php vendor/bin/drush site:install minimal \
  --site-name="Citizen Service Record" \
  --account-name=admin \
  --account-pass=admin \
  -y

# Enable the custom API module and rebuild Drupal cache.
docker compose exec php vendor/bin/drush pm:enable citizen_service_record -y
docker compose exec php vendor/bin/drush updatedb -y
docker compose exec php vendor/bin/drush cache:rebuild

# Check the API list endpoint.
curl -i http://localhost:8080/api/service-records

# Create a sample service record through the Drupal API.
curl -i -X POST http://localhost:8080/api/service-records \
  -H "Content-Type: application/json" \
  -d '{
    "applicant": {
      "firstName": "Maria",
      "lastName": "da Silva",
      "dateOfBirth": "1999-12-31"
    },
    "contact": {
      "email": "maria.dasilva.31121999@email.com",
      "phone": "0499888777",
      "residentialAddress": "100 Anzac Avenue, Brisbane"
    },
    "relatedParties": [
      {
        "relationship": "Husband",
        "firstName": "Joao",
        "lastName": "da Silva"
      }
    ],
    "supportingDocuments": []
  }'

# Confirm records are available from the API.
curl -i http://localhost:8080/api/service-records

# Confirm the frontend responds.
curl -i http://localhost:5173

# Install frontend dependencies for local quality checks.
pnpm --dir frontend install

# Install the Chromium browser used by Playwright.
pnpm --dir frontend exec playwright install chromium

# Run frontend validation.
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend test:e2e
pnpm --dir frontend test:e2e:real
```

## Daily Development Commands

```bash
# Start the local stack in the background.
docker compose up -d mariadb php nginx frontend

# Confirm container status.
docker compose ps

# Rebuild Drupal cache.
docker compose exec php vendor/bin/drush updatedb -y
docker compose exec php vendor/bin/drush cache:rebuild

# Check the service record API.
curl -i http://localhost:8080/api/service-records

# Run frontend tests and build checks.
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend test:e2e
```

## Frontend Commands

```bash
# Install dependencies.
pnpm --dir frontend install

# Generate browser runtime config from .env.local and environment variables.
pnpm --dir frontend config:local

# Stop local frontend dev servers on known prototype ports.
pnpm --dir frontend dev:stop

# Run the Vite dev server against the mock frontend API.
pnpm --dir frontend dev:mock

# Run the Vite dev server.
pnpm --dir frontend dev

# Lint the frontend codebase.
pnpm --dir frontend lint

# Run unit tests.
pnpm --dir frontend test

# Run a production build.
pnpm --dir frontend build

# Run Playwright tests headless.
pnpm --dir frontend test:e2e

# Run Playwright tests with a visible browser.
pnpm --dir frontend test:e2e:headed

# Run the Playwright UI runner.
pnpm --dir frontend test:e2e:ui
```

Use `dev:mock` for fast frontend-only work. It avoids Docker and the Drupal backend by generating runtime config with `SE_FRONTEND_MOCK_API=true`, while preserving the normal `dev` command for environment-driven development.

## Frontend Runtime Config

The frontend reads browser runtime configuration from:

```txt
frontend/apps/citizen-portal/public/assets/runtime-config.js
```

Generate it locally from `.env.local` with:

```bash
pnpm --dir frontend config:local
```

Start from the tracked example:

```bash
cp .env.local.example .env.local
```

Runtime config values can come from the repository root `.env.local`, `frontend/.env.local`, or environment variables. Environment variables win, which keeps the same setup usable in future GitLab CI/CD jobs.

Only browser-safe values belong in `SE_FRONTEND_*` variables because they are written to `runtime-config.js`.

| Variable | Purpose | Example |
| --- | --- | --- |
| `SE_FRONTEND_API_BASE_URL` | Browser-facing API base URL or `mock` | `http://localhost:8080/api` |
| `SE_FRONTEND_MOCK_API` | Use the frontend mock API | `true` or `false` |
| `SE_FRONTEND_ENVIRONMENT_LABEL` | Human-readable runtime label | `Frontend mock mode` |
| `SE_FRONTEND_PORT` | Local/frontend service port convention | `5173` |

## Backend Commands

```bash
# Install backend dependencies.
docker compose run --rm php composer install

# Open a shell in the PHP container.
docker compose exec php bash

# Check Drupal status.
docker compose exec php vendor/bin/drush status

# Rebuild Drupal cache.
docker compose exec php vendor/bin/drush cache:rebuild

# Enable the service record module.
docker compose exec php vendor/bin/drush pm:enable citizen_service_record -y
```

Focused custom-module unit tests can be run from the repository root:

```bash
composer --working-dir=backend test:unit
```

## Database Commands

```bash
# Open MariaDB as root.
docker compose exec mariadb mariadb -uroot -proot

# Open MariaDB as the application user.
docker compose exec mariadb mariadb -ucitizen_service -pcitizen_service citizen_service
```

## Playwright Scenario Tests

The end-to-end test structure is organised for maintainability and scenario coverage.

```txt
frontend/apps/citizen-portal/src/tests/e2e/
  helpers/    Page objects, test harness utilities and API mocks
  utils/      Dynamic scenario data generators
  *.spec.ts   Scenario specifications
```

Useful commands:

```bash
# Run all E2E tests headless.
pnpm --dir frontend test:e2e

# Run E2E tests against the Docker Drupal API.
pnpm --dir frontend test:e2e:real

# Run one scenario with the browser visible.
pnpm --dir frontend test:e2e:headed -- service-record-full-related-party-no.spec.ts

# Open the Playwright UI runner.
pnpm --dir frontend test:e2e:ui

# Debug one scenario interactively.
pnpm --dir frontend test:e2e:debug -- service-record-full-related-party-yes.spec.ts
```

## Docker Commands

```bash
# Start the stack with logs attached.
docker compose up --build

# Start the stack in the background.
docker compose up -d mariadb php nginx frontend

# Stop containers while keeping the database volume.
docker compose down

# Stop containers and delete the database volume.
docker compose down -v

# View all service logs.
docker compose logs -f

# View Drupal/PHP and Nginx logs.
docker compose logs -f php nginx
```

## Operational Notes

- The frontend communicates with Drupal through REST endpoints.
- The Drupal backend owns service record persistence and document storage. Submitted records are stored in the module-managed MariaDB table `citizen_service_record_application`.
- The local administrator account is intended for prototype review and demonstration only.
- Drupal admin review routes require the custom `administer citizen service records` permission.
- The local API remains open for prototype review and E2E cleanup; this is not a production authorization model.
- Playwright tests validate the primary user journeys and can be followed by admin review at `http://localhost:8080/admin/citizen-service-records`.
- Local Docker volumes may be reset with `docker compose down -v` when a clean database state is required.
