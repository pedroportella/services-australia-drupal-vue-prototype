# Local development

## Start the full stack

```bash
docker compose up --build
```

Frontend:

```txt
http://localhost:5173
```

Drupal/Nginx:

```txt
http://localhost:8080
```

Database:

```txt
localhost:3307
```

## Frontend only

```bash
cd frontend
pnpm install
pnpm run dev
```

## Backend only

```bash
cd backend
composer install
```

Drupal installation and configuration will be completed in Phase 2.
