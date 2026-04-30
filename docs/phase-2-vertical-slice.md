# Phase 2 Vertical Slice

## Goal

Phase 2 turns the skeleton into a working end-to-end flow:

1. User completes a Vue wizard.
2. Frontend validates the draft.
3. User reviews the payload.
4. Frontend submits to the Drupal API.
5. Backend stores the submitted record.
6. Submitted records can be listed and viewed.

## Implemented scope

- Applicant details
- Contact details
- Related parties / dependants
- Supporting document metadata
- Review and submit
- API client
- Pinia draft/submission store
- Drupal controller/repository persistence boundary

## Persistence note

The repository currently uses temporary JSON file persistence to keep Phase 2 focused on the architecture and vertical slice. The next backend phase can replace this repository implementation with a Drupal content entity or custom database table without changing the frontend API contract.

## Interview talking point

This demonstrates a senior delivery approach: prove the complete user journey first, keep the API contract stable, and then deepen persistence, workflow, permissions and auditability behind the same interface.
