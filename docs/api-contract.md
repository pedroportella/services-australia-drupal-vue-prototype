# API contract

Base path:

```txt
/api
```

## List records

```txt
GET /service-records
```

Returns submitted records for list/search screens.

## View record

```txt
GET /service-records/{id}
```

Returns a single read-only service record.

## Create record

```txt
POST /service-records
```

Creates a submitted service record from the frontend wizard payload.

## Upload documents

```txt
POST /service-records/{id}/documents
```

Planned for Phase 3.
