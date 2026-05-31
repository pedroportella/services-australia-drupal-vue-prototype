# Frontend Architecture

For current frontend gaps and planned parity work, see `docs/frontend-roadmap.md`.

## Overview

The frontend is a Vue 3 application that provides the user-facing service record workflow.

It is responsible for guiding users through data entry, validation, document selection, review, and submission to the Drupal backend.

## Delivered Capabilities

- Service record creation workflow.
- Applicant and contact detail capture.
- Related party capture.
- Supporting document interface.
- Review before submission.
- REST API integration.
- Unit and browser-test coverage.

## Technology Stack

- Vue 3.
- TypeScript.
- Vite.
- Pinia.
- Vue Router.
- Sass.
- Vitest.
- Playwright.

## Workspace Shape

The frontend is organised as a pnpm workspace. The runnable Vue app lives under `frontend/apps/citizen-portal`, while reusable frontend boundaries live under `frontend/packages`.

Current shape:

```txt
frontend/
  apps/
    citizen-portal/
  packages/
    ui-library/
      src/
        components/
        theme/
    ui-tokens/
    ui-assets/
    services/
    utils/
```

`apps/citizen-portal` owns routed workflow composition. Reusable UI, design tokens, assets, API/mock services and utilities live in packages.

The reusable UI package should be named `ui-library` to keep the workspace package naming clear and stable.

Inside `ui-library`, use a clear component-library shape:

```txt
frontend/packages/ui-library/src/
  components/
  theme/
  index.ts
```

`components` owns Vue-native reusable components. `theme` owns the component-library stylesheet entrypoint that joins AgDS-aligned base styles, token package outputs and Services Australia prototype adjustments.

The token package layers AgDS palette variables first, then Services Australia prototype overrides, then the existing `--csr-*` aliases consumed by components. New components should prefer the AgDS variables where they are directly implementing AgDS patterns and keep `--csr-*` aliases for existing prototype surfaces.

## AgDS And Vue Component Strategy

The frontend will use Agriculture Design System Next (`agriculturegovau/agds-next`) as the real design-system dependency and reference source for markup, visual rules, accessibility behaviour and interaction patterns.

AgDS is React and Emotion based. In this Vue prototype, AgDS should inform Vue-native adapters rather than being mounted directly as React components inside Vue screens.

The installed frontend dependencies include `@ag.ds-next/react`, `@emotion/react` and `@emotion/cache` so the package and source patterns remain available while the runtime components stay Vue-native.

When building or reviewing an adapter, compare the rendered Vue output against the public AgDS component documentation and package source. The target is equivalent HTML structure, visual states and interaction/accessibility behaviour, expressed through Vue props, events and scoped component conventions.

The current TextInput and Select adapters follow the AgDS field pattern: label, optional secondary label, hint, validation message before the control, invalid left border, AgDS-style control sizing, disabled/invalid states and max-width/block variants. The panel surface follows the AgDS card structure with `data-card` root and inner regions.

Reusable design-system components should live in `frontend/packages/ui-library` using Vue Single File Components with a folder per component:

```txt
frontend/packages/ui-library/src/components/AgdsButton/
  AgdsButton.vue
  AgdsButton.scss
  AgdsButton.test.ts
  index.ts
```

Each component owns its own `.scss` file. Component styles should start from one root class, such as `.se-button` or `.se-alert`, with BEM-style descendants and modifiers. The package theme entrypoint imports those component styles rather than becoming a large specificity-heavy stylesheet.

Layout should be a first-class reusable component group:

```txt
frontend/packages/ui-library/src/components/Layout/
  AppLayout.vue
  AppLayout.test.ts
  Layout.vue
  FormPageLayout.vue
  Layout.test.ts
  FormPageLayout.test.ts
  index.ts
```

The app should consume `Layout` for skip link, header region, main landmark, footer region, responsive page width and vertical spacing instead of scattering app-shell styles through routed pages.

Authenticated application-style pages can consume `AppLayout` for the AgDS-style app shell: header, account area, optional sidebar navigation, main landmark, footer and focus mode. Use focus mode when a route should hide sidebar navigation to support task completion.

The citizen portal app shell now uses `AppLayout`. Dashboard, list and detail routes show the app sidebar on desktop; the sidebar is hidden on mobile to follow the AgDS app-layout behaviour. The create-record route marks itself as focus mode so the service-record form keeps progress navigation as its only left-column navigation, hides account/sidebar chrome, uses the light body background and uses a streamlined light footer.

Multi-step form pages should consume `FormPageLayout` for the AgDS-style page structure: optional progress aside, optional back slot, H1 and lead text, content slot and action area. The create-record wizard uses this layout with `AgdsProgressIndicator` in the progress slot.

Shared design values live in `frontend/packages/ui-tokens`. Feature pages should consume `@se/ui-library` components and tokenized styles instead of hardcoding design-system details.

Shared frontend constants live in `frontend/packages/utils`. Repeated workflow option lists, labels and document-policy display values should be exported from that package and consumed by pages, components and validation.

Application landing/dashboard display constants also live in `frontend/packages/utils`. Route pages should consume the shared dashboard account, navigation, action-card, service-card and support-link fixtures rather than hardcoding the landing page model locally.

Current `ui-library` Vue adapters:

- `AgdsActionCard`
- `AgdsAlert`
- `AgdsAvatar`
- `AgdsButton`
- `AgdsCardGrid`
- `AgdsCheckbox`
- `AgdsDivider`
- `AgdsDocumentList`
- `AgdsDropdownMenu`
- `AgdsDropdownMenuButton`
- `AgdsDropdownMenuDivider`
- `AgdsDropdownMenuGroup`
- `AgdsDropdownMenuItem`
- `AgdsDropdownMenuItemLink`
- `AgdsDropdownMenuItemRadio`
- `AgdsDropdownMenuPanel`
- `AgdsEmptyState`
- `AgdsFeatureLinkList`
- `AgdsField`
- `AgdsFileInput`
- `AgdsFooter`
- `AgdsHeader`
- `AgdsNotificationBadge`
- `AgdsPageContent`
- `AgdsPagination`
- `AgdsPanel`
- `AgdsProgressIndicator`
- `AgdsProgressNav`
- `AgdsReviewGrid`
- `AgdsSearchInput`
- `AgdsSelect`
- `AgdsSidebarNav`
- `AgdsStack`
- `AgdsStatusBadge`
- `AgdsSummaryList`
- `AgdsTable`
- `AgdsTableActionMenu`
- `AgdsTableAnnouncement`
- `AgdsTableBatchActionsBar`
- `AgdsTableBatchActionsTitle`
- `AgdsTableHeader`
- `AgdsTableSortHeader`
- `AgdsTabPanel`
- `AgdsTabs`
- `AgdsTag`
- `AgdsTextInput`
- `AgdsTextarea`
- `Layout`
- `AppLayout`
- `FormPageLayout`

Routed pages should consume these components for repeated controls, messaging, tables, panels, summaries, progress indicators, sidebar navigation, dropdown menus, dashboard sections, app cards and empty states rather than keeping app-local reusable markup or styling. App-local styles should remain focused on page composition, workflow layout and feature-specific states.

Use `AgdsProgressIndicator` for AgDS-style multi-step form navigation. The older `AgdsProgressNav` is a simple horizontal progress display and should not be the default for production-shaped multi-page form layouts.

Workflow display primitives such as review grids, document lists and status badges also live in `ui-library`. Service-record-specific formatting helpers, status labels and status tone mappings live in `@se/utils` so pages and tests do not need to duplicate display logic.

Service-record DTOs, draft factories, draft normalisation and frontend validation live in `@se/services`. The app store should consume those helpers rather than owning its own copies.

`AgdsSidebarNav` owns grouped app navigation rendering. It supports context rows, icon-led items, current-page resolution, child links, badge-style end labels and chevron affordances for collapsible branches. `AppLayout` owns the desktop sidebar column, mobile drawer state, focus trapping and focus return, while the sidebar component owns navigation semantics and visual states.

`AgdsDropdownMenu` and its primitives are the reusable menu wrapper set for account menus and row/action menus. Keep the compound shape rather than creating opaque one-off menus: trigger button, panel, grouped items, links, radio items and decorative dividers should remain separately testable. The current app header uses those primitives for the represented service profile account menu.

`AgdsPageContent`, `AgdsStack` and `AgdsCardGrid` own common page rhythm and responsive grid behaviour. Dashboard, list and detail pages should use those layout primitives before adding route-local spacing. `AgdsTag`, `AgdsDivider`, `AgdsAvatar` and `AgdsFeatureLinkList` cover the current selected-service-profile dashboard pattern.

`AgdsFooter` supports the public streamlined footer and an app-layout `variant="app"` surface. Authenticated app pages and focus-mode form pages should use the app variant so footer links, divider, acknowledgement text and copyright sit on the light app content surface.

The `frontend/packages/ui-assets` package owns production-derived Services Australia brand assets and shared icons. It currently exports the Services Australia symbol, wordmark, combined logo, asset provenance metadata and `AgdsIcon`. App routes and layout components should consume those package exports rather than embedding SVG path data locally.

Focus-mode rules:

- Use focus mode for multi-step or high-attention form routes such as `/records/new`.
- Hide the app sidebar and account dropdown in focus mode.
- Keep the app header brand and app footer variant visible so the user remains inside the service shell.
- Use `FormPageLayout` for the task grid, `AgdsProgressIndicator` as the only left-column navigation, and step actions modelled on AgDS button groups.
- Keep focus-mode content on the light body surface; do not stack app sidebar navigation beside progress navigation.

## Application Responsibilities

The frontend manages the interactive user experience.

Responsibilities include:

- Rendering the service record workflow.
- Managing form state.
- Displaying validation feedback.
- Preparing submission payloads.
- Calling backend APIs.
- Supporting automated browser testing.

## State Management

Pinia provides centralised frontend state for the service record workflow.

The store supports:

- Form data across workflow sections.
- Related party details.
- Supporting document metadata.
- Review screen data.
- Submission state.

## Routing

Vue Router manages navigation between application views and workflow sections.

The routing layer keeps the frontend focused on user flow while the backend remains responsible for persistence.

## API Integration

The frontend communicates with the Drupal backend through REST APIs.

The API boundary lives in `frontend/packages/services` and is consumed through `@se/services`. That package owns:

- service record API DTOs;
- service record draft factory and normalisation helpers;
- service record frontend validation and wizard step keys;
- runtime config reading;
- real service record API calls;
- mock service record API calls for frontend-only development;
- upload progress handling;
- API error mapping.

Primary integration target:

```txt
http://localhost:8080/api/service-records
```

Submitted records can be reviewed in Drupal after authentication at:

```txt
http://localhost:8080/admin/citizen-service-records
```

Local administrator credentials:

```txt
Username: admin
Password: admin
```

Frontend routes do not implement citizen authentication. The current local API access exists for prototype review and automated tests; production would need identity, ownership checks and role-based API authorization before handling real citizen data.

## Mock-Only Frontend Mode

Frontend-only work can run without Docker or the Drupal backend.

Command:

```bash
pnpm --dir frontend dev:mock
```

This command generates runtime config with `SE_FRONTEND_MOCK_API=true`. In that mode the service record API boundary uses `frontend/packages/services/src/mockServiceRecordsApi.ts` for in-browser record creation, record retrieval and supporting document upload simulation. Mock records are kept in session storage for the current browser session.

The default `dev` command regenerates runtime config from local or process environment values before starting Vite. Set `SE_FRONTEND_MOCK_API=false` and `SE_FRONTEND_API_BASE_URL=http://localhost:8080/api` when using it for Drupal-backed development.

## Runtime Configuration

The frontend loads browser-readable runtime configuration before the Vue application starts:

```html
<script src="/assets/runtime-config.js"></script>
```

The generated file sets `window.seRuntimeConfig`, which is read by `frontend/packages/services/src/runtimeConfig.ts`.

Local generation:

```bash
pnpm --dir frontend config:local
```

The generation script reads the repository root `.env.local`, `frontend/.env.local`, then process environment variables. Later values override earlier values, so GitLab CI/CD can provide the same `SE_FRONTEND_*` variables without committing environment-specific files.

Frontend runtime variables:

| Variable | Description |
| --- | --- |
| `SE_FRONTEND_API_BASE_URL` | Browser-facing API base URL, or `mock` for frontend mock mode |
| `SE_FRONTEND_MOCK_API` | Boolean flag for frontend mock mode |
| `SE_FRONTEND_ENVIRONMENT_LABEL` | Human-readable environment label |
| `SE_FRONTEND_PORT` | Frontend port convention for local and CI scripts |

Do not put secrets or server-only values in frontend runtime variables. The generated runtime config is served to the browser.

## Error Handling

The frontend preserves backend validation errors as field-keyed errors instead of flattening them into one message. The service record store keeps page-level errors separate from field-level errors so failed submissions can display clear feedback while preserving the draft.

The create-record workflow also guards duplicate submissions in the submit handler and store action. Draft state is reset only after a successful backend submission.

## Accessibility And Responsive Behaviour

The app shell includes a skip link for keyboard users, shared visible focus styles, semantic form labels and field-level validation messages. Form controls use responsive width constraints so narrow viewports do not force horizontal page overflow.

Mobile visual QA covers the create-record validation flow, record-list filters, tabular record links and summary/detail views. Changes to those surfaces should preserve no horizontal overflow and keep controls comfortably tappable at narrow viewport widths.

## UI Token Foundation

The frontend uses `--csr-*` CSS custom properties from `frontend/packages/ui-tokens/src/styles/tokens.scss` for shared colours, spacing, border widths, radii, focus styles, typography and form-control sizing.

The app imports `@se/ui-library/theme`, and the UI library theme imports the token package before component styles. App-local styles should reference those tokens instead of redefining values.

New repeated visual values should be added to `ui-tokens` first, then consumed from app or component styles.

## Testing Alignment

The frontend is covered by:

- Vitest for unit-level validation.
- Playwright for full browser workflow coverage.

The Playwright suite validates the delivered user journeys, keyboard and validation feedback, mobile no-overflow checks and review of generated application data through the Drupal administration page.
