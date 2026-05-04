# Phase 3.1 and 3.2 - Document upload persistence

This phase moves supporting documents from local-only metadata to an API-backed upload flow.

## What changed

- Vue uploads each selected supporting document immediately through `POST /api/service-records/documents`.
- Drupal stores the binary as a managed file entity under `public://citizen-service-records`.
- The upload response returns file metadata used by the wizard and final service-record payload.
- The controller attempts to create a `document` media entity when Drupal media support and the bundle are available.
- The final application payload stores the uploaded file id, optional media id, URL, category, notes and file metadata.
- Playwright now covers adding a supporting document and submitting the application.
- Drupal admin pages receive a prototype admin CSS layer and `/admin/citizen-service-records` lists applications with related files.

## Manual check

```bash
docker compose up -d
pnpm --dir frontend test:e2e
```

Then open:

- `http://localhost:5173/records/new`
- `http://localhost:8080/admin/citizen-service-records`
