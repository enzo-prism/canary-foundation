# Canary Foundation Production Deployment Guide

## December 2026 design release

Use the [design and QA record](docs/design-2026-12/README.md) and [Canary Foundation Publishing](https://replit.com/@enzo78/Canary-Foundation?deploymentPane=true). Verify the working tree and upstream before pulling. Keep local Replit publication checkpoints off GitHub. After publishing, check the new homepage, program switcher, News filters, mobile Donate link and contact form. Confirm the production entry changed and the 2025 Form 990 still opens.

## Runtime

The site is deployed on **Replit** (autoscale deployment). The live app is the bundled Express server at `dist/index.js`, started with `npm run start`. Replit's deployment build/run commands are defined in `.replit` (`build = npm run build`, `run = npm run start`).

The Express server — not a static host — is what serves the app in production, so it is responsible for per-route HTML/meta injection, legacy redirects, host canonicalization, crawler assets, and security headers. Keep that in mind when changing routing or SEO behavior.

## Build And Start Commands

### Build
```bash
npm ci && npm run build
```

### Start
```bash
npm run start
```

## What The Production Server Now Handles

- Canonical host redirects from `www.canaryfoundation.org` to `https://canaryfoundation.org` for regular pages
- Direct serving of generated crawl assets on both `www` and apex:
  `robots.txt`, `sitemap.xml`, `sitemap-index.xml`, `news-sitemap.xml`, `llm.xml`, `ai.txt`
- Legacy URL redirects for old Canary routes
- Brotli and gzip delivery for built `.js` and `.css` assets when the precompressed files exist
- Security headers:
  `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `X-XSS-Protection`, `Permissions-Policy`, and a report-only Content Security Policy
- Real `404` HTML with `noindex` for unknown page routes, plus JSON `404` responses for unknown API routes
- Immutable one-year caching for hashed assets and `no-store` for HTML documents
- Size-limited, honeypot-protected, rate-limited contact submissions
- Complete React page HTML with per-route metadata and linked JSON-LD, followed by browser hydration; removal of the dev-only Replit banner
- Canonical page aliases/trailing slashes normalized before static file serving

## Environment Variables

- `DATABASE_URL` — when set, contact-form submissions are durably persisted to Postgres (Neon) via Drizzle. When unset, the server falls back to in-memory storage and submissions are **not** retained across restarts.
- `CONTACT_ADMIN_TOKEN` — required to read submissions via `GET /api/contact` (send `Authorization: Bearer <token>`). When unset, that endpoint is disabled (returns 404) so contact PII is never publicly exposed.

The contact endpoint returns `201` only when the message is durably stored in Postgres. Without `DATABASE_URL`, it returns `202` and explains that the message is only in temporary server memory. Email notification is not configured; adding it requires an approved delivery provider, destination, and secret.

## Local Verification

### Build The Production Bundle
```bash
./deploy-build.sh
```

### Start The Production Server Locally
```bash
PORT=3000 npm run start
```

### Run The Verification Scripts
```bash
./test-server.sh
./test-crawl-assets.sh
./test-www-crawler-files.sh
./test-seo-fix.sh
./test-redirects.sh
./scripts/test-platform-hardening.sh
npm run test:team-updates
npm run test:web-cleanse
npm run check:links -- --network
./final-test-production.sh
```

## Deployment Checklist

1. Build with `npm ci && npm run build`
2. Start with `npm run start`
3. Confirm the crawl assets exist in `dist/public/`
4. Run the local verification scripts above and review current `npm audit --omit=dev` findings (see the September SEO/AEO audit for the baseline)
5. Confirm pending Team Updates have no public route, metadata, sitemap entry, or built content
6. Deploy from Replit's Publishing tool. A GitHub push updates `main`, but production remains on the previous Replit deployment until the Replit app is published again.
7. Verify the public domain and crawler endpoints after deploy

**Historical release (30 August 2026):** the design-audit layout/contrast/interaction pass is on GitHub `enzo-prism/canary-foundation` `main`. It is **not** live on canaryfoundation.org until Replit Publish. See [docs/design-audit-2026-08-30.md](./docs/design-audit-2026-08-30.md).

## Public Smoke Checks

```bash
curl -I https://canaryfoundation.org/
curl -I https://www.canaryfoundation.org/about
curl -I https://canaryfoundation.org/about/scientific-leadership
curl -I https://canaryfoundation.org/science/publications
curl -I https://canaryfoundation.org/robots.txt
curl -I https://canaryfoundation.org/sitemap.xml
curl -I https://canaryfoundation.org/sitemap-index.xml
curl -I https://canaryfoundation.org/news-sitemap.xml
curl -I https://canaryfoundation.org/llm.xml
curl -I https://canaryfoundation.org/ai.txt
```

The Scientific Leadership route should return `200`. Permanently retired URLs such as `/science/publications` return `301` to the closest live section, preserving query strings and canonicalizing www in one hop. Pages awaiting replacement copy (collaborations and the science/science pages, including their canary-prefixed aliases) remain direct `404` responses with `noindex` on both hosts. Run `SKIP_BUILD=1 bash test-redirects.sh` after a fresh build to verify both groups.

## September 2026 SEO/AEO source update

See [the audit and validation record](docs/seo-aeo-audit-2026-09-06.md). `npm run build` now creates the browser bundle, `dist/ssr/entry-server.js` and its chunks, and the Express server; npm invokes `postbuild` automatically. Publish the complete `dist` tree with runtime dependencies, not just `dist/public`. A GitHub push is not a Replit publication.

After one successful fresh build, use `SKIP_BUILD=1` when running multiple shell smoke scripts to reuse that exact artifact. Run `npm run test:seo`, `node scripts/test-crawl-generation.mjs`, and `BASE_URL=http://localhost:5000 npm run test:ssr` against the running server. Verify browser hydration, reduced-motion and script-blocked content before release.

## September 20 punch-list release

See [the verified item ledger](docs/punch-list-2026-09-20.md). The oral-history canonical route is now `/oral-history`; the previous founder and blog addresses redirect there. Verify all four `/api/oral-history/episodes/:episode/download` endpoints with HEAD and a small range before release. They depend on the existing public Listwin Ventures recordings.

Main publication does not complete Replit publication. Preserve the current request's splash-approval boundary, and keep Q4/CTUC content private until approved. The September 20 production dependency audit still reports five pre-existing findings; do not describe that check as clean.

## September 20 production publication verified

Published GitHub application source `5666ff4` through [Canary Foundation in Replit](https://replit.com/@enzo78/Canary-Foundation). Replit reported Live; public readback passed all 46 canonical pages, migrated oral-history redirects, all four MP3 downloads, awards pages and mobile/audio checks. See the [item ledger](docs/punch-list-2026-09-20.md) for remaining content approvals and full evidence. This supersedes earlier source-only release status above.
