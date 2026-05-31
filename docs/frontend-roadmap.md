# Frontend Roadmap

## Current State

The frontend is now an AgDS-aligned Vue application shell with reusable package boundaries.

The application shell uses `AppLayout` for authenticated app pages and `FormPageLayout` for focused multi-step form pages. Dashboard, record list and record detail routes use the app shell with desktop sidebar navigation. The create-record route uses focus mode, hides account/sidebar chrome and keeps `AgdsProgressIndicator` as the only left-column navigation.

Reusable Vue adapters now cover the main shell, navigation, dashboard and form surfaces: `AgdsSidebarNav`, `AgdsDropdownMenu` primitives, `AgdsTag`, `AgdsDivider`, `AgdsAvatar`, `AgdsFeatureLinkList`, `AgdsPageContent`, `AgdsStack`, `AgdsCardGrid`, `AgdsFooter variant="app"`, form fields, progress indicator, tables, panels, summaries, empty states and status badges.

The `@se/ui-assets` package owns shared icon rendering and production-derived Services Australia brand assets. App routes should consume those package exports rather than embedding SVG or brand path data locally.

The yourGov examples are temporary comparison material for gap analysis. They should be used to inspect structure, spacing, behaviour and component contracts before implementation, but the prototype test suite should not depend on a local yourGov server being available.

The main content area now uses local page/layout ownership for spacing and typography. App `main` is a neutral content landmark, routed app pages use `AgdsPageContent` and `AgdsStack` for rails and rhythm, focus-mode forms use `FormPageLayout`, and light-surface text follows the AgDS foreground scale.

The remaining form-control polish has been applied to the create-record flow. Text inputs, selects, textareas and file inputs now share the AgDS control border/radius/width scale, document upload controls declare explicit field widths, validation errors render with a step-level summary, and mobile progress remains collapsed by default.

The dashboard gap pass has been completed against the temporary yourGov comparison material. The local dashboard now uses the app content rail more closely: 48px page-content top rhythm, 24px management-card gap, taller action cards, full-width Popular links, and a half-width `Need help?` support section.

## Remaining Visual QA

Extend local visual checks as fixes are made against the relevant app zones:

- app header zones, brand mark, divider and account dropdown;
- sidebar groups, icons, badges, current states and mobile drawer;
- dashboard H1, profile tag, management cards, popular links and help callout;
- app footer divider, link row, text width and placement;
- focus-mode form contrast between app chrome, content area and footer;
- dashboard, record list, record detail and focus-mode alignment at desktop and mobile widths as those pages continue to change.

Continue form/control parity checks only when new controls or states are added:

- radio and checkbox groups if they become part of `/records/new`;
- additional upload or validation states that are introduced by future workflow changes.

## Record List Gap Analysis

Compare the AgDS yourGov staff-list reference with this prototype's records list. Treat the reference as a temporary inspection target for gap analysis, not as an ongoing automated test dependency.

The yourGov staff-list reference shows several reusable patterns that are not yet first-class Vue wrappers in this prototype:

- `AgdsTabs` and `AgdsTabPanel` for list subsections such as records and requests;
- `AgdsNotificationBadge` for tab counts, sidebar counts and compact status counters;
- `AgdsSearchInput` for icon-led search fields;
- `AgdsSwitch` for boolean filters;
- `AgdsCheckbox` for row selection and select-all controls;
- a richer `AgdsDataTable` or expanded `AgdsTable` contract for sortable headers, row selection, row actions, `aria-rowcount`, sticky/scroller affordances and status announcements;
- `AgdsTableScroller` for horizontal table shadows and scroll controls;
- `AgdsPagination` for page controls, item counts and items-per-page selection;
- `AgdsSectionAlert` dismiss behaviour if list-level success messages become part of the local workflow;
- row action dropdown composition using the existing `AgdsDropdownMenu` primitives.

Deliver a wrapper plan before implementation. Prefer small, reusable AgDS-style adapters with colocated SCSS and tests over route-local list markup. After the plan is clear, implement the record-list fixes in scoped slices: filters/search, table/scroller, row actions, pagination, then mobile and accessibility verification.

The first record-list slices have started with reusable search and table metadata primitives. The records route now uses an icon-led search input adapter, inline filter controls, visible result-count captions, row-count metadata, sortable table headers and an explicit focusable table scroller instead of a generic route-local filter card. Remaining slices should continue through tabs/count badges if real subsections are added, row actions, pagination, selection controls only if needed, and responsive/mobile verification.

## Verification

Run the frontend-only gate after each completed slice:

```bash
pnpm --dir frontend lint
pnpm --dir frontend test
pnpm --dir frontend build
pnpm --dir frontend test:e2e
```

Run Docker/API-backed E2E when the FE-only visual and component parity work is stable:

```bash
pnpm --dir frontend test:e2e:real
```
