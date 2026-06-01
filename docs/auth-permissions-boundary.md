# Auth And Permissions Boundary

## Overview

The prototype has a deliberately small authentication and permissions surface.

It demonstrates where Drupal owns administration access and where future identity integration would connect, without claiming production-grade citizen identity, service-officer roles or enterprise IAM.

## Implemented

### Public Prototype API

The service record API is available to the local Vue frontend without user authentication:

- `GET /api/service-records`
- `POST /api/service-records`
- `POST /api/service-records/documents`
- `POST /api/service-records/batch-status`
- `GET /api/service-records/{id}`
- `DELETE /api/service-records/{id}`

This is a prototype convenience boundary for local review, selected-record workflow demonstration and automated E2E cleanup. It is not a production authorization model.

### Drupal Administration

The Drupal administration register is protected by a module-specific permission:

```txt
administer citizen service records
```

Protected routes:

- `/admin/citizen-service-records`
- `/admin/citizen-service-records/{id}`

The local `admin` / `admin` account has administrator access after local installation. These credentials are for prototype review only.

## Production-Next Role Model

Expected production roles would need to be designed and governed before launch.

| Role | Production responsibility |
| --- | --- |
| Citizen or representative | Create and view only their own application records through a trusted identity flow |
| Service officer | Review allocated applications, request more information and add case notes |
| Team lead | Reassign work, monitor queue health and review escalations |
| System administrator | Manage Drupal configuration and operational settings without unnecessary case access |
| Auditor | Read audit trails and reporting data under privacy and retention controls |

## Identity Integration Points

No identity provider is implemented.

Future production integration would need to consider:

- myGov or equivalent citizen identity entry points;
- PRODA or enterprise workforce identity where appropriate;
- SSO session handling and logout behavior;
- role and attribute mapping;
- step-up authentication for sensitive actions;
- privacy, consent and delegation models;
- audit events for access and decisions.

## Required Production Controls

Before production, the API and admin surfaces would need:

- authenticated API requests;
- row-level or ownership checks;
- CSRF/session strategy for browser writes;
- permission checks around view, create, update, delete and file access;
- private file storage and access-controlled downloads;
- immutable audit trails for access and workflow changes;
- least-privilege admin roles;
- security logging and alerting.

## Current Boundary Statement

The prototype proves Drupal can own persistence, validation, document handling and admin visibility. It does not prove production identity, authorization, case assignment, privacy controls or audit governance.
