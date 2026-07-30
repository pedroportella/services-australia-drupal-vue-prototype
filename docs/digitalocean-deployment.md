# DigitalOcean Review Deployment

DigitalOcean App Platform can host a short-lived public review build of the
Citizen Service Record frontend. This is review infrastructure, not an official
Services Australia environment or a production hosting claim.

## Review Boundary

The public build is deliberately frontend-only:

- it runs the existing Vue application as a static site;
- it uses seeded sample data stored in the browser session;
- it does not expose Drupal, MariaDB, administration routes or document storage;
- it must not be used with real citizen or personal information.

This gives a hiring reviewer a stable HTTPS link and the complete navigable
frontend workflow without making the prototype's anonymous review API or local
administrator credentials internet-accessible. The repository and local Docker
runtime remain the evidence for the Drupal-owned persistence and administration
path.

## Current Review Link

[Open the Citizen Service Record review demo](https://sa-citizen-service-record-review-w5cfo.ondigitalocean.app/)

The active build is labelled `Review demo - sample data` in the application
header. The URL is temporary and should be removed after the hiring review
window closes.

## Deploy

The safe App Platform specification is
[`.do/app.template.yml`](../.do/app.template.yml). It builds the public `main`
branch, injects mock-mode browser configuration at build time and publishes the
Vue single-page application through DigitalOcean's static-site hosting.

Validate and create the app:

```bash
doctl apps spec validate .do/app.template.yml
doctl apps create \
  --spec .do/app.template.yml \
  --format ID,DefaultIngress,ActiveDeployment.ID,Created
```

The template uses a public Git clone source and does not automatically deploy
new pushes. Create a new deployment explicitly if the reviewer build needs to be
refreshed:

```bash
doctl apps create-deployment <app-id> --force-rebuild
```

## Verify

Wait for the deployment to become active, then check:

```bash
doctl apps get <app-id>
curl -fsS https://<app-host>/ >/dev/null
curl -fsS https://<app-host>/records >/dev/null
curl -fsS https://<app-host>/records/new >/dev/null
```

The reviewer smoke path is:

1. Open the dashboard and confirm the review-demo sample-data label is visible.
2. Open submitted records, then open a record detail page.
3. Start a new service record and move through the form steps.
4. Submit sample data, return to the records list and confirm it appears.
5. Select a submitted record and move it to under review.

## Remove After Review

Capture the app ID when it is created. Once the hiring review window closes,
remove the app so the temporary public link and associated deployments are
destroyed:

```bash
doctl apps delete <app-id>
```

Deletion is irreversible. Confirm the exact app name and ID with
`doctl apps list` before running it.
