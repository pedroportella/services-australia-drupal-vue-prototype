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

## Phase 2 vertical slice

Phase 2 adds the first working end-to-end journey:

- Vue multi-step service record wizard
- Pinia draft state
- frontend validation
- review and submit step
- Drupal API endpoints
- repository persistence boundary
- submitted records list and read-only record view

See `docs/phase-2-vertical-slice.md` for the delivery narrative.

## Phase 3 status

The prototype now includes Phase 3 frontend and API hardening:

- per-step wizard validation;
- session draft persistence;
- supporting document metadata capture;
- staff list search and status filtering;
- Drupal-side request validation with HTTP 422 responses.

See `docs/phase-3-frontend-hardening.md` for the implementation notes and interview talking points.

## Local development

### Prerequisites

- Docker Desktop
- Node.js 22 or compatible
- pnpm
- Composer is not required on the host when using Docker, because the PHP container runs Composer for the backend

### Fresh install and full-stack verification

Run these commands from the repository root.

```bash
# 1. Optional clean reset for a fresh local run.
# This removes generated dependencies/build output only.
rm -rf \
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

# 2. Reset Docker containers, networks and database volume.
docker compose down -v

# 3. Build local Docker images.
docker compose build

# 4. Install Drupal/PHP dependencies inside the PHP container.
docker compose run --rm php composer install

# 5. Start the full stack.
docker compose up -d mariadb php nginx frontend

# 6. Check containers are running.
docker compose ps
sleep 10

# 7. Check MariaDB connectivity through PHP.
docker compose exec php php -r '
new PDO("mysql:host=mariadb;dbname=citizen_service", "citizen_service", "citizen_service");
echo "DB OK\n";
'
sleep 10

# 8. Install Drupal using the local settings.php database configuration.
docker compose exec php vendor/bin/drush site:install minimal \
  --site-name="Citizen Service Record" \
  --account-name=admin \
  --account-pass=admin \
  -y
sleep 10

# 9. Enable the custom API module and rebuild Drupal cache.
docker compose exec php vendor/bin/drush pm:enable citizen_service_record -y
docker compose exec php vendor/bin/drush cache:rebuild

# 10. Check the API list endpoint.
curl -i http://localhost:8080/api/service-records

# 11. Create a sample service record through the Drupal API.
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

# 12. Confirm the API still returns records.
curl -i http://localhost:8080/api/service-records

# 13. Confirm the FE works.
curl -i http://localhost:5173

# 14. Install frontend dependencies locally for unit, build and E2E commands.
pnpm --dir frontend install
sleep 10

# 15. Install the Chromium browser used by Playwright.
pnpm --dir frontend exec playwright install chromium
sleep 10

# 16. Run frontend linting.
pnpm --dir frontend lint

# 17. Run frontend unit tests.
pnpm --dir frontend test

# 18. Run a production frontend build.
pnpm --dir frontend build

# 19. Run browser E2E tests.
# These tests mock the API from Playwright, so they can run frontend-only.
pnpm --dir frontend test:e2e

# 20. Open the browser while the E2E flow runs, like the RBDM headed workflow.
pnpm --dir frontend test:e2e:headed

# 21. Open the Playwright UI runner for interactive debugging.
pnpm --dir frontend test:e2e:ui
```

Expected local URLs:

```txt
Frontend:   http://localhost:5173
Drupal API: http://localhost:8080/api/service-records
MariaDB:    localhost:3307
```

### Faster daily check

Use this after the first successful install.

```bash
docker compose up -d mariadb php nginx frontend
docker compose ps
docker compose exec php vendor/bin/drush cache:rebuild
curl -i http://localhost:8080/api/service-records
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend test:e2e
pnpm --dir frontend test:e2e:headed
```

### Playwright scenario tests

The frontend E2E structure now mirrors the RBDM style:

```txt
frontend/src/tests/e2e/
  helpers/    Playwright page objects, test harness and API mocks
  utils/      dynamic scenario data generators
  *.spec.ts   scenario specs such as full record with/without related parties
```

Useful commands:

```bash
# Run all E2E tests headless.
pnpm --dir frontend test:e2e

# Run one scenario with the browser visible.
pnpm --dir frontend test:e2e:headed -- service-record-full-related-party-no.spec.ts

# Open the Playwright UI runner.
pnpm --dir frontend test:e2e:ui

# Debug one scenario step-by-step.
pnpm --dir frontend test:e2e:debug -- service-record-full-related-party-yes.spec.ts
```

### Frontend-only development

```bash
pnpm --dir frontend install
pnpm --dir frontend dev
```

### Backend-only dependency install

```bash
docker compose run --rm php composer install
```

### Useful Docker commands

```bash
# Start the stack with logs attached.
docker compose up --build

# Start the stack in the background.
docker compose up -d mariadb php nginx frontend

# Stop containers but keep the database volume.
docker compose down

# Stop containers and delete the database volume.
docker compose down -v

# View logs.
docker compose logs -f

# View only Drupal/PHP logs.
docker compose logs -f php nginx
```

## Interview positioning

This prototype is designed to show end-to-end architecture thinking, not just isolated frontend implementation. It demonstrates how a senior engineer can structure a secure, accessible, testable government-style digital service using modern frontend practices and a Drupal/Symfony backend.
