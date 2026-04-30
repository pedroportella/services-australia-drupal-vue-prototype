# Phase 3 - Frontend and API hardening

Phase 3 keeps the Phase 2 vertical slice intact and adds production-style behaviour around it.

## Delivered in this phase

- Per-step wizard validation before users can continue to the next step.
- Session draft persistence using `sessionStorage`, so accidental refreshes do not lose in-progress form data.
- Supporting document metadata capture from selected files, without storing file content in the browser draft.
- Staff record list search and status filtering.
- Backend request validation in the Drupal controller, returning HTTP 422 with field-level errors.
- Frontend API error parsing so Drupal validation messages are surfaced to users.

## Why this matters for the interview

This phase shows how the prototype moves from a happy-path demo to a more realistic service-delivery flow:

- validation exists on both client and server;
- the frontend remains responsive and resilient;
- backend validation is the source of truth;
- file upload is represented through a safe metadata contract before binary upload infrastructure is introduced;
- the staff view starts to resemble an operational case-management screen.

## Next phase candidate

Phase 4 should replace `/tmp` JSON persistence with Drupal entities or a dedicated database-backed storage layer, then add status transitions such as `UNDER_REVIEW` and `COMPLETED`.
