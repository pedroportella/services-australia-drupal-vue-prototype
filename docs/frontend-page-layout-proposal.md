# Frontend Page Layout Proposal

## Purpose

This note defines the layout direction for service-record form pages now that the UI library has Vue-native AgDS progress indicator and form page layout adapters.

## AgDS Findings

AgDS treats progress indicators as the left-column navigator for multi-step forms. The component:

- shows where the user is in a known 2-10 step process;
- uses statuses such as `todo`, `started`, `done`, `saved`, `error` and `blocked`;
- computes a subtitle such as "x of y steps completed";
- allows links to every step rather than disabling blocked or unavailable steps;
- supports one level-2 sub-step for secondary pages;
- collapses the sidebar by default on mobile;
- should not be mixed with side nav or other left-column navigation.

The review-and-submit pattern uses a two-column page structure:

- left column: progress indicator only;
- main column: back link, page heading, page lead text, form/review content, divider and action buttons.

For review-edit sub-pages, AgDS shows the edit page as a level-2 item under "Review and submit". For deeper edit pages, AgDS recommends a simple single-page form with no progress indicator.

The multi-task form pattern uses task lists for long transactions made of multiple tasks. A progress indicator is still useful inside a single multi-page task, but should not be mixed with task-list navigation on the same page.

References:

- <https://design-system.agriculture.gov.au/components/progress-indicator>
- <https://design-system.agriculture.gov.au/patterns/review-and-submit>
- <https://design-system.agriculture.gov.au/patterns/multi-task-form>
- <https://design-system.agriculture.gov.au/example-site>

## Implemented Layout

The `FormPageLayout` component lives under:

```txt
frontend/packages/ui-library/src/components/Layout/
```

Slots and props:

```txt
progress: optional slot for AgdsProgressIndicator
back: optional slot for DirectionLink/DirectionButton
title: required string
contextLabel: optional string, displayed above the H1 text
lead: optional string
default: form or review content
actions: optional slot for action buttons
```

Rendered shape:

```txt
section.se-form-page-layout
  aside.se-form-page-layout__progress
    AgdsProgressIndicator
  div.se-form-page-layout__main
    back slot
    header
      h1
        small context label
        title
      lead text
    content slot
    divider
    actions slot
```

Desktop grid:

```txt
progress column: 4/12 columns, max 18rem-24rem
main column: 8/12 columns, starts after the progress column
gap: tokenized 2rem-3rem equivalent
```

Mobile:

- progress indicator appears above the page heading and is closed by default;
- main content remains single column;
- action buttons stack vertically when space is narrow.

## Application To Citizen Service Record

The create-record wizard now uses:

- `FormPageLayout` for create-record steps;
- `AgdsProgressIndicator` as the progress slot;
- generated progress items from `SERVICE_RECORD_WIZARD_STEP_LABELS`;
- status mapping from draft validity and visited/attempted steps;
- `activePath` derived from the current step label;
- review edit pages represented as level-2 items under "Review and submit" if/when they become routed pages.

Keep `AgdsProgressNav` temporarily for older simple demos, but prefer `AgdsProgressIndicator` for production-shaped multi-page form layouts.

## Implementation Status

1. Added `AgdsProgressIndicator` to `ui-library`.
2. Added `FormPageLayout` to `ui-library/src/components/Layout`.
3. Migrated `RecordCreatePage` to the two-column layout.
4. Updated Playwright expectations for the page heading and progress heading.
5. Verified desktop two-column and mobile stacked/collapsed progress behaviour.
6. Keep a service-record progress mapper extraction as a later cleanup if more routed form pages need the same status logic.
7. Add a review/edit sub-step route only when edit-in-review behaviour exists.
