# Frontend Architecture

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

## Error Handling

The frontend preserves backend validation errors as field-keyed errors instead of flattening them into one message. The service record store keeps page-level errors separate from field-level errors so failed submissions can display clear feedback while preserving the draft.

The create-record workflow also guards duplicate submissions in the submit handler and store action. Draft state is reset only after a successful backend submission.

## Accessibility And Responsive Behaviour

The app shell includes a skip link for keyboard users, shared visible focus styles, semantic form labels and field-level validation messages. Form controls use responsive width constraints so narrow viewports do not force horizontal page overflow.

## UI Token Foundation

The frontend uses `--csr-*` CSS custom properties in `frontend/src/styles/main.scss` for shared colors, spacing, radii, focus styles and form-control sizing. New visual work should reuse those tokens or add a token before using a new repeated value.

## Testing Alignment

The frontend is covered by:

- Vitest for unit-level validation.
- Playwright for full browser workflow coverage.

The Playwright suite validates the delivered user journeys and supports review of generated application data through the Drupal administration page.
