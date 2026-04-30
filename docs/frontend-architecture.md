# Frontend architecture

The frontend uses Vue 3 with TypeScript and Vite.

## Structure

```txt
src/app          App shell
src/router       Route definitions
src/stores       Pinia stores
src/services     API clients
src/components   Shared components
src/features     Feature modules
src/styles       Global Sass
src/tests        Unit and e2e tests
```

## Planned feature flow

```txt
Applicant details
Contact details
Related parties and dependants
Supporting documents
Review and submit
Submitted record view
```

## Testing

- Vitest for unit tests
- Playwright for end-to-end tests
- Accessibility checks will be added as the UI becomes functional
