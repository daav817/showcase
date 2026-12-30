# Energia Power: app showcase

Public showcase of the apps built at Energia Power, made with Next.js. The project pages are built from
files in `content/`. A small PostgreSQL database holds contact messages, visit counts and the
password-protected admin area. The site never connects to the databases of the apps it shows.

## Run locally

```bash
npm install
npm run dev            # http://localhost:3010
npm run check:content  # the data-safety guardrail (also runs before every build)
npm run build
```

## Add or edit an app

The plain-language summaries are in `content/case-studies.ts` and the Advisory page in `content/advisory.ts`.

Technical detail lives in `content/apps.ts`. Screens and videos go in `public/media/<slug>/` and are
listed in the app's `media` array. For apps marked `sensitive`, each item must be captured from
synthetic data and marked `synthetic: true`; otherwise the build fails.

Raw captures go in `captures/` (git-ignored) until they have been reviewed.

## Deploy

Same pattern as energia-website: push to `main` → GitHub Actions builds `ghcr.io/daav817/showcase`
and pins the tag in `k8s/kustomization.yaml` → Argo CD syncs the `showcase` namespace.
