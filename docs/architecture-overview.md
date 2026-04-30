# Architecture overview

The prototype is a government-style service record platform.

## Architecture layers

```txt
Vue frontend
  -> API service layer
  -> Drupal REST endpoints
  -> Symfony-style application services
  -> Drupal persistence layer
  -> MySQL/MariaDB locally, Aurora-ready in cloud
```

## Key design principles

- Keep frontend and backend independently testable.
- Keep business rules out of Vue components where possible.
- Keep Drupal controllers thin and delegate application logic to services.
- Use accessible, semantic UI patterns.
- Use review-before-submit and validation-gated workflow patterns from previous RBDM/DCIR and trials-platform work.
- Keep deployment portable via Docker and GitLab CI.

## Phase 1 outcome

This phase establishes the skeleton only. Later phases will add real persistence, validation, file uploads, authentication and deployment environments.
