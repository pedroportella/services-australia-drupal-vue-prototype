# Playwright E2E testing

The E2E suite follows the same production-style pattern as the RBDM tests:

- scenario specs live in `src/tests/e2e/*.spec.ts`
- page-object flow lives in `src/tests/e2e/helpers/CitizenServiceRecordPO.ts`
- review assertions live in `src/tests/e2e/helpers/assertions/ReviewAssertionsPO.ts`
- scenario data and file payloads live in `src/tests/e2e/utils/generateCitizenServiceRecordData.ts`
- API mocking, run isolation, and cleanup live in `src/tests/e2e/helpers`

## Default frontend-only mode

```bash
pnpm --dir frontend test:e2e
```

This runs with `E2E_USE_MOCK=true` by default. Playwright intercepts `/api/service-records` and no Drupal record is created.

## Real backend mode

```bash
pnpm --dir frontend test:e2e:real
```

This runs with `E2E_USE_MOCK=false`, so the Vue app calls the real `/api` endpoint through the Vite proxy.

By default, real backend mode also sets `E2E_CLEANUP_RECORDS=true`. The test harness tracks records created by `POST /api/service-records` and attempts to delete them using `DELETE /api/service-records/:id` after each test.

The cleanup helper tolerates `404` and `405` so the suite still works while the Drupal cleanup endpoint is being implemented.

## Keep records for manual inspection

```bash
pnpm --dir frontend test:e2e:real:keep-records
```

Use this when you intentionally want to inspect created records in Drupal after a headed run.

## Headed real backend mode

```bash
pnpm --dir frontend test:e2e:real:headed
```

## Optional run isolation ID

```bash
E2E_RUN_ID=csr-e2e-local-001 pnpm --dir frontend test:e2e:real
```

If omitted, the suite creates a unique run ID automatically. The generated applicant emails and file names include this run ID, which keeps parallel or repeated runs isolated.
