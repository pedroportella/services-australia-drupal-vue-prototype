# Citizen Service Record Prototype Agent Guide

You are working in the Citizen Service Record prototype.

## Codex Instruction Model

- Treat this `AGENTS.md` file as the source of truth for durable repository guidance.
- Keep ordinary engineering conventions, verification expectations and handoff rules here.
- Keep private research, delivery planning and implementation diary notes outside the public repo; do not copy private planning history into public repo docs.
- Do not move project guidance to `.codex/AGENTS.md`. Codex reads `$CODEX_HOME/AGENTS.md` as global guidance and repo-root or nested `AGENTS.md` files as project guidance; a checked-in `.codex/AGENTS.md` only applies when Codex is deliberately launched with `CODEX_HOME` pointed at that directory.
- Reserve `.codex/config.toml`, Codex rules, hooks or plugins for Codex settings, command approvals, lifecycle enforcement or reusable workflows. Do not use them for ordinary prose guidance unless the repo needs that capability.
- Add nested `AGENTS.md` files only when a subtree needs stable rules that differ from this root guidance.
- Keep `.cursorrules` as a legacy compatibility pointer only. Do not duplicate the full instruction set there.

## Project Intent

- This is a working interview prototype for a Senior Drupal Software Engineer role.
- Frame it as a government-style Citizen Service Record workflow.
- Optimise for reviewer clarity: runnable locally, easy to inspect, honest about boundaries, and production-shaped where useful.
- Do not describe it as an official Services Australia system.
- Do not imply real citizen data, production identity, official branding, production accreditation, confidential agency integration, production hosting, production security controls or real agency endorsement.
- Prefer "prototype", "production-shaped", "review environment", "future integration point", "backend-authoritative validation", "governance boundary" and "production-next" where accurate.
- Internal delivery labels and planning shorthand belong outside the public repo. Do not add private planning labels to README, docs, `AGENTS.md`, `.cursorrules` or UI copy.

## Repo Shape

- The git repo root is `services-australia-drupal-vue-prototype/`.
- `frontend/` owns Vue, Vite, Pinia, Vue Router, Sass, TypeScript, Vitest and Playwright.
- `frontend/apps/citizen-portal` owns routed workflow composition for the Citizen Service Record frontend.
- `frontend/packages/ui-library` owns reusable Vue-native design-system components and layout primitives.
- `frontend/packages/ui-library/src/theme` owns the component-library theme entrypoint.
- `frontend/packages/ui-tokens` owns shared colors, spacing, typography, border widths, focus widths, radii and form-control sizing.
- `frontend/packages/ui-assets` owns Services Australia brand assets, shared icon source and reusable asset helpers.
- `frontend/packages/services` owns frontend API clients, mock API clients, runtime config access, DTOs, draft factories, draft normalisation and frontend validation.
- `frontend/packages/utils` owns shared formatting, validation patterns, option lists, labels, dashboard fixtures and status mappings.
- `backend/` owns Drupal, Composer dependencies, custom modules and Drupal runtime files.
- `backend/web/modules/custom/citizen_service_record/` owns the custom service record module.
- `docker/` owns local Nginx, PHP-FPM and Docker runtime configuration.
- `docs/` owns reviewer-facing architecture, setup, testing, CI/CD and production-next notes.
- `.gitlab-ci.yml` owns GitLab CI validation for this prototype.
- Planning notes outside the repo are not app source. Do not copy private planning notes into public docs.

## Runtime And Tooling

- Use Node.js 22.12.0 from `.nvmrc` where practical, with pnpm 10.18.3 for the frontend workspace.
- Use PHP 8.3, Composer, Drupal 10, Drush 13 and MariaDB for the backend runtime.
- Prefer TypeScript throughout the Vue app and frontend packages.
- Keep commands rooted in the documented workspace paths, especially `pnpm --dir frontend ...` and `composer --working-dir=backend ...`.
- Do not commit `node_modules`, `frontend/dist`, `frontend/build`, Vite cache, coverage, Playwright reports, Drupal vendor/core scaffolding, local uploads, logs or local env files.
- Do not commit `.env.local`; keep `.env.local.example` browser-safe and current when local config changes.
- Keep changes small, reviewable and easy to commit.
- Check `git status` before editing and never overwrite user changes.

## Runtime Config

- Browser-facing runtime config is generated through `pnpm --dir frontend config:local`.
- The generated browser runtime file is `frontend/apps/citizen-portal/public/assets/runtime-config.js`; do not treat it as the source of truth.
- Use `SE_FRONTEND_*` variables for frontend runtime configuration intended for local `.env.local`, Docker and future GitLab CI/CD.
- Do not put secrets in `SE_FRONTEND_*` variables because runtime config is served to the browser.
- Keep mock mode explicit and visually obvious in the app shell when mock data is active.
- Mock API fixtures must stay aligned with Drupal API contracts.

## Frontend Rules

- Use Vue 3 Composition API and TypeScript.
- Keep Vue implementation idiomatic: reusable components should be Single File Components, with folder-per-component structure when tests, exports, types or helpers are needed.
- Use `frontend/packages/ui-library/src/components` for reusable Vue-native design-system components.
- Each reusable `ui-library` component should own a colocated `.scss` file with a single clear root class and BEM-style descendants/modifiers to avoid specificity traps.
- Components should import their own SCSS and export through local barrels. Package barrels should re-export component barrels.
- Use `ui-library` components for repeated buttons, alerts, text inputs, select controls, file inputs, textarea controls, tables, summary lists, panels, progress indicators, empty states, cards, app shell and page rhythm before adding app-local markup or styles.
- Keep reusable icon source and base icon styling in `frontend/packages/ui-assets`. Components may pass icon names and add local layout classes, but they should not reimplement SVG paths, stroke/fill defaults, sizing primitives or base `.se-icon` styling locally.
- Keep app shell primitives in `frontend/packages/ui-library/src/components/Layout`; routed app pages should consume `Layout`, `AppLayout` or `FormPageLayout` instead of scattering skip-link, header, main, footer, container and vertical spacing rules locally.
- Use `AppLayout` for dashboard, list and detail routes; use focus mode for high-attention form routes such as `/records/new`.
- Use `FormPageLayout` for multi-step form pages and `AgdsProgressIndicator` as the only left-column navigation. Keep the progress indicator closed by default on mobile.
- Do not mix progress navigation with side nav or unrelated sidebar content on form routes.
- Keep focus-mode content on the light body surface; hide sidebar and account dropdown while preserving the app header brand and app footer variant.
- Keep service-record feature code under `frontend/apps/citizen-portal/src/features/service-records` until it is deliberately extracted into packages.
- Keep Pinia state in `frontend/apps/citizen-portal/src/stores`.
- App routes and stores should consume API clients, mocks, DTOs, draft helpers and validation through `@se/services`, not ad hoc fetch wrappers or duplicated domain defaults.
- Keep DTOs in `frontend/packages/services/src/serviceRecordTypes.ts` aligned with Drupal API responses.
- Keep repeated frontend option lists, labels, policy values, workflow display primitives and validation patterns in `@se/utils`.
- Preserve form state on recoverable errors and prevent duplicate submissions where practical.
- Use semantic forms with labels, fieldsets, legends, clear errors, visible focus and keyboard-operable controls.
- Every routed page should preserve one clear `h1`, useful landmarks, readable contrast and no text overflow at supported viewport widths.
- Frontend visual polish should preserve usable mobile widths for validation states, filters, tables and summary/detail views; add Playwright no-overflow coverage when changing those surfaces.
- Avoid marketing-page composition. The UI should feel like a clear public-service workflow, not a product landing page.
- Avoid card nesting. Use cards for repeated items, modals or framed tools, not as a default page-section wrapper.
- Do not scatter colors, shadows, radii, spacing or focus styles through route pages when a token, theme rule or shared component is more appropriate.

## AgDS Adapter Rules

- Use Agriculture Design System Next (`agriculturegovau/agds-next`) as the frontend design-system dependency and implementation reference where relevant.
- AgDS is React and Emotion based; do not mount React components directly inside Vue routes unless a deliberate bridge is designed and documented.
- Prefer Vue-native adapters that follow AgDS markup, styles, tokens, accessibility behaviour and interaction patterns.
- When implementing AgDS adapters, compare the rendered Vue component against the public AgDS component documentation and source.
- Match useful AgDS HTML structure, visual states and interaction/accessibility behaviour where practical, rewritten into Vue conventions rather than copied as React implementation.
- Name reusable Vue-native AgDS adapter components with the established `Agds*` prefix, such as `AgdsButton`, `AgdsFooter`, `AgdsProgressIndicator` and `AgdsSidebarNav`.
- Reserve unprefixed names such as `Layout`, `AppLayout` and `FormPageLayout` for local shell/layout wrappers rather than direct AgDS component adapters.
- Prefer `AgdsProgressIndicator` over the older `AgdsProgressNav` for production-shaped multi-step forms.
- Treat AgDS and related repositories as design-system references, not as proof that every runtime behaviour is production-ready.
- Keep adapter boundaries visible in code and docs: design-system markup/styles in, local Vue behaviour and tests out.
- Be especially careful with file upload: implement real file input behaviour, accessible errors, validation hooks and backend policy integration. Do not ship a status-only mock as a completed upload component.

## Backend Rules

- Preserve Drupal 10 conventions.
- Keep controllers focused on HTTP coordination, route integration, JSON responses and Drupal admin render arrays.
- Put validation, normalisation, document policy, status transitions and business rules in services where practical.
- Keep persistence details in repositories or Drupal storage-specific services.
- Drupal is authoritative for persistence, validation, permissions, stored data, upload policy and service record lifecycle.
- Do not rely on frontend validation for backend safety.
- Keep the custom module service boundaries clear:
  - `ServiceRecordController` for HTTP request parsing, JSON responses and admin render arrays.
  - `ServiceRecordPayloadValidator` for backend-authoritative payload validation.
  - `ServiceRecordApiResponseFactory` for JSON response shaping and safe correlation ID headers.
  - `ServiceRecordSubmissionService` for validate-and-create orchestration.
  - `ServiceRecordListQuery` for search, status filters, sorting and pagination query parsing.
  - `ServiceRecordBatchStatusRequest` for batch status request parsing and payload validation.
  - `ServiceRecordStatusTransitionValidator` for workflow transition validation.
  - `ServiceRecordRepository` for database persistence, record retrieval, list querying and status updates.
  - `SupportingDocumentPolicy` for file size, extension, MIME and filename policy.
  - `SupportingDocumentUploadService` for upload handling, Drupal file writes and optional media creation.
- Shared constants and policy values should live in `ServiceRecordConstants` or the relevant single-source service.
- Return consistent, user-safe JSON errors for API failures.
- Keep API error responses support-safe. Use correlation IDs for traceability, but do not expose stack traces, raw exception messages, personal data, secrets or infrastructure details in public JSON responses.
- Escape admin-rendered output.
- Treat local `admin` / `admin` credentials as prototype-only.
- Do not imply myGov, PRODA, SSO, enterprise IAM, row-level security, malware scanning, private file storage, retention governance or production authorization exists unless implemented.
- Use module-specific Drupal permissions for admin surfaces instead of broad admin permissions where practical.
- Document any public API route that exists for prototype review, local demo use or E2E cleanup so it is not mistaken for production authorization.

## Document Upload Rules

- Keep file size and allowed type rules explicit.
- Keep document policy constants single-source. For example, do not maintain both a flat accepted-MIME list and an extension-to-MIME map; derive accepted MIME checks from the extension-to-MIME map.
- Treat extension checks as insufficient for production by themselves.
- Future production handling should consider MIME/content validation, malware scanning, private file storage, access control, retention and audit.
- Keep upload errors clear and safe for users.
- Real E2E tests must use file fixtures whose bytes match their declared extension and MIME type because the Drupal backend applies server-side document policy checks.

## Contracts And Workflows

- Frontend DTOs, mock API responses, Playwright helpers and backend response shapes must stay aligned.
- Record creation, list, view, delete, batch status and document upload contracts should be documented when changed.
- If adding workflow states, document the lifecycle before or alongside implementation.
- If adding writes, add focused tests and do not show saved/submitted state until the backend confirms success.
- The public API can persist the first workflow transition from `SUBMITTED` to `UNDER_REVIEW` for selected records.
- `ACTION_REQUIRED` and `COMPLETED` remain prototype lifecycle values for display and future workflow expansion unless fully implemented.
- Real E2E cleanup should call the Drupal API directly, not a relative frontend `/api` path.

## AI And Automation

- No model provider is currently integrated.
- Do not add AI claims before governance, evidence, human approval, data sensitivity, risk and audit boundaries are clear.
- AI must not make or imply citizen-impacting decisions.
- Safe automation ideas should be staff-supporting or deterministic unless explicitly governed.

## Security And Configuration

- Keep secrets server-side only.
- Do not put secrets, tokens, database URLs, private backend URLs or deployment credentials in frontend public config.
- Do not commit `.env` files except safe examples.
- Validate all input on the backend with explicit Drupal/PHP services and tests where practical.
- Apply CORS and public API access deliberately. The current local API openness is a prototype review and E2E convenience, not a production access model.
- Add rate limiting, request size limits and safe upload limits before treating backend surfaces as public production endpoints.
- Logs and responses should include useful correlation metadata where implemented, but avoid personal data and sensitive payloads.

## Testing And Quality Gates

- Add focused tests when behaviour changes.
- Use Vitest for frontend utilities, stores, services and Vue components where practical.
- Use Playwright for routed UI, keyboard access, viewport, validation, no-overflow checks and core workflow smoke coverage.
- Add Drupal/PHP tests when backend behaviour changes where practical.
- Keep backend service constants and policy helpers covered by focused PHPUnit tests, especially where one canonical mapping derives secondary values.
- Keep API response/correlation behaviour covered when response shapes change.
- Prefer `composer --working-dir=backend test:unit` for the custom module unit test suite.
- FE-only mock development:
  - `pnpm --dir frontend dev:stop`
  - `pnpm --dir frontend config:local`
  - `pnpm --dir frontend dev:mock`
- Standard frontend checks:
  - `pnpm --dir frontend lint`
  - `pnpm --dir frontend test`
  - `pnpm --dir frontend build`
  - `pnpm --dir frontend test:e2e`
- Real backend browser check:
  - `pnpm --dir frontend test:e2e:real`
- Full-stack smoke:
  - `docker compose build`
  - `docker compose up -d mariadb php nginx frontend`
  - `curl -i http://localhost:8080/api/service-records`
  - `curl -i http://localhost:5173`

## Commit Message Handoff

- Every implementation wrap-up should include a suggested git commit message.
- Read nearby planning notes before suggesting a commit message when they are available, so the summary reflects the documented implementation work.
- Match the repository's recent commit style: concise Conventional Commits, scope-free, lower-case summary text.
- Prefer the observed phrasing style:
  - `feat: improved ...`
  - `feat: added ...`
  - `fix: corrected ...`
  - `chore: resolved ...`
- Keep the subject line direct and past-tense where it reads naturally.
- Do not include private planning labels in commit messages.
- Format suggested commit messages in final user wrap-ups as copyable code blocks containing only the commit subject. Do not include `git commit -m`, shell commands, quotes or extra prose inside the code block.

## Step Handoff

- After completing a meaningful chunk, update private planning notes only when the user has asked for that workflow or existing repo practice clearly expects it.
- Public docs should receive professional system documentation only, not private implementation diary notes.
- Final user wrap-ups should mention the important files changed, verification run, known caveats and suggested commit message.

## Docs And Reviewer Handoff

- Keep docs technical and reviewer-friendly, not marketing copy.
- README should clearly answer: what this is, how to run it, how to verify it, what is real, what is simulated and what production-next would require.
- Update `README.md`, `docs/architecture-overview.md`, `docs/backend-architecture.md`, `docs/frontend-architecture.md`, `docs/testing-strategy.md`, `docs/ci-cd.md`, `docs/auth-permissions-boundary.md`, `docs/local-development-runbook.md` and `docs/reviewer-handover.md` when architecture, commands, runtime config, API surface, Docker, CI, reviewer flow or prototype boundaries change.
- Document Docker and GitLab CI as review infrastructure, not Services Australia production hosting.
- Document public live links only after they exist and smoke checks pass.
- Do not publish internal planning notes or private delivery shorthand in public docs.
- Keep screenshots intentional and refresh them only after runtime mode, content and theme are stable.

## Implementation Style

- Prefer small, reviewable vertical slices that prove real behaviour end to end.
- Reuse existing components, services, packages and helpers before creating new abstractions.
- Add abstractions only when repeated behaviour has stabilised or the boundary is architecturally meaningful.
- Check for duplication before and after changes.
- Prefer one source of truth for shared constants, policy rules, mappings, validation logic and response shapes.
- Derive secondary views from canonical policy maps instead of maintaining parallel lists.
- Keep route/page code thin; move reusable behaviour into stores, services, packages or backend modules.
- Keep comments short and useful. Avoid narrating obvious code.
- Do not rewrite unrelated files or planning notes while implementing a scoped repo change.
- Before finishing a change, scan for endpoint leaks, generated artifacts, accidental secrets, misleading production claims and public docs containing internal planning labels.
