# Backend architecture

The backend uses Drupal 10 with PHP 8.3 and custom modules.

## Custom module

```txt
citizen_service_record
```

Responsibilities:

- Expose REST endpoints
- Validate service record commands
- Coordinate persistence
- Support future document upload workflows

## Controller/service split

Controllers should stay thin. Business logic should live in Symfony-style services.

```txt
Controller -> Service -> Persistence
```

## Database

Local development uses MariaDB. Cloud deployment should be compatible with AWS Aurora MySQL.
