# Canary Foundation Website

The marketing and content website for the [Canary Foundation](https://canaryfoundation.org), a nonprofit dedicated solely to the **early detection of cancer**. The site presents the foundation's mission, active research programs (ovarian, prostate, pancreatic, and lung), scientific approach, leadership, blog/oral histories, and ways to give.

It is a server-rendered React site served by Express on Replit, with browser hydration and client-side navigation.

---

## Tech stack

| Area | Choice |
| --- | --- |
| Frontend | React 18 + TypeScript, built with **Vite 6** |
| Routing | [wouter](https://github.com/molefrog/wouter) (lightweight, all pages lazy-loaded) |
| UI | Radix UI + **shadcn/ui**, Tailwind CSS, Lucide icons |
| Server state / forms | TanStack Query, React Hook Form + Zod |
| Backend | **Express** (TypeScript via `tsx` in dev, bundled with esbuild for prod) |
| Database | PostgreSQL (Neon serverless) via **Drizzle ORM** — optional; in-memory fallback |
| Analytics | Google Analytics 4 + Hotjar (configured in code, not env) |
| Deployment | **Replit** autoscale (bundled Express server) |

## Project structure

```
client/            Vite React SPA
  index.html       HTML template (OG/Twitter tags, Organization JSON-LD, noscript fallback)
  src/
    pages/         Route surfaces (~50 pages, lazy-loaded)
    components/    Reusable UI (ui/ = shadcn components; home/ = homepage sections)
    data/          Data-driven content (blog-posts.ts, leadership.ts, oral history)
    hooks/         Shared hooks (analytics, mobile, toast)
    lib/           Helpers (analytics, queryClient, blog-post-utils, cn)
    App.tsx        Router + client-side metadata/JSON-LD sync
server/            Express app
  index.ts         Entry: compression, security headers, host canonicalization, legacy 301s, logging
  routes.ts        API routes (/api/contact) + crawler asset serving
  vite.ts          Dev Vite middleware + prod static serving + per-route <head> injection
  storage.ts       IStorage: DatabaseStorage (Postgres) or MemStorage (fallback)
  db.ts            Neon/Drizzle connection (only when DATABASE_URL is set)
shared/
  schema.ts        Drizzle + Zod data contracts (users, contact_messages)
  seo.ts           Single source of truth for route metadata + JSON-LD builders
scripts/           dev runner, SEO crawl-asset generator, asset compression
seo/routes.json    Canonical list of routes used for sitemap generation
postbuild.js       Generates crawler assets (sitemaps, robots, llm.xml, ai.txt) + precompresses
```

Path aliases (see `tsconfig.json`): `@/*` → `client/src/*`, `@shared/*` → `shared/*`, `@assets/*` → `attached_assets/*`.

## Getting started

Requires **Node.js 20**.

```bash
npm install          # install dependencies
npm run dev          # start dev server (Vite HMR + Express)
```

The dev server starts on **http://localhost:5000**, or the next free port if 5000 is taken (it prints the chosen URL). Set `PORT` to override.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Dev server: Express + Vite middleware with HMR (`scripts/dev.mjs`). |
| `npm run build` | Vite browser build → `dist/public`, server-rendering build → `dist/ssr`, and esbuild server → `dist/index.js`. Runs `postbuild` automatically. |
| `npm run start` | Production: serves the bundled app from `dist/index.js` (`NODE_ENV=production`). |
| `npm run check` | Project-wide TypeScript type-check (`tsc`). |
| `npm run check:links -- --network` | Check first-party references and verify public outbound links. |
| `npm run test:web-cleanse` | Protect retired routes, current and founding scientific leadership, and the April 2026 meetings article. |
| `npm run test:team-updates` | Enforce approval gates for public reports and content-free private shells. |
| `npm run test:platform` | Verify 404, headers, caching, contact-form defenses, and crawler behavior. |
| `npm run db:push` | Push the Drizzle schema to the configured Postgres database (requires `DATABASE_URL`). |
| `node postbuild.js` | Regenerate crawler assets only (also runs as the `postbuild` lifecycle hook after `build`). |

## Environment variables

The app runs without any environment variables (with reduced functionality). Set these to enable optional features:

| Variable | Effect |
| --- | --- |
| `DATABASE_URL` | When set, contact submissions are **durably persisted** to Postgres (Neon) via Drizzle. When unset, the server uses in-memory storage and submissions are **not** retained across restarts. |
| `CONTACT_ADMIN_TOKEN` | Required to read submissions via `GET /api/contact` (send `Authorization: Bearer <token>`). When unset, that endpoint is disabled (returns 404) so contact PII is never publicly exposed. |
| `PORT` | Override the listen port (default 5000). |

> Not yet wired: emailing new contact submissions to the team. Submissions persist to the DB (when configured) but no notification is sent — see [DEPLOYMENT.md](./DEPLOYMENT.md).

## SEO architecture

The site sends complete React page content in the first HTTP response, then hydrates that same app in the browser. All visitors receive the same content; no crawler user-agent branch is used.

- **`client/src/entry-server.tsx`** renders the real routed app with a request-scoped QueryClient and waits for lazy page modules. Vite produces `dist/ssr/` alongside the browser build. Both directories and `dist/index.js` are required in production.
- **`shared/seo.ts`** holds unique route metadata and linked NGO, WebSite, WebPage, and Article schema builders. **`shared/page-seo.ts`** resolves the same metadata, canonical, article type, and JSON-LD for server responses and browser navigation.
- **`server/vite.ts`** injects metadata, shared organization/site schema, and the rendered body. `client/src/main.tsx` hydrates it. Homepage animation never hides content from visitors without JavaScript.
- **Canonical redirects** consolidate `/index.html`, `/take-action`, case variants, and trailing slashes for known pages; unknown/retired pages retain real 404s with noindex.
- **Crawler assets** are generated from `seo/routes.json` and the actual blog data. Unknown modification dates are omitted, never replaced with build dates. Optional `lastModified` entries require verified substantive content-update dates. News dates use publication dates, with a two-day eligibility window. The legacy `llm.xml` and `ai.txt` endpoints remain compatibility resources, not special ranking mechanisms.

**Adding a route?** Wire its React route, add unique metadata to `shared/seo.ts`, add its canonical path to `seo/routes.json`, and link it from a relevant visible page. Blog details derive automatically from `client/src/data/blog-posts.ts`; do not maintain a second slug catalog. Run `npm run test:seo`, `node scripts/test-crawl-generation.mjs`, and `BASE_URL=http://localhost:5000 npm run test:ssr` against a fresh build. The HTTP test checks initial content, metadata, schema, true 404s, canonical redirects, and internal discovery.

See [the September 2026 SEO/AEO audit](docs/seo-aeo-audit-2026-09-06.md) for findings, validation, editorial decisions, and deployment status.

## Design and loading

The [11 December 2026 design and QA record](docs/design-2026-12/README.md) covers the responsive homepage, inline intro and full-screen replay, program navigation, News search, giving flow, cross-browser tests and rollback. The first-visit preview no longer blocks navigation. Run `npm run test:home-splash` after intro changes.

The [September design polish](docs/design-polish-2026-09-06.md) documents the editorial homepage, program chooser, navigation/footer, accessible motion, and measured loading changes. Production uses the Vite manifest to preload the current route; `shared/route-module-ids.ts` must track App routes. Run `BASE_URL=http://localhost:5000 npm run test:loading` against a fresh production build. Optional media starts paused and the logo film downloads only on play.

## September 20 punch-list implementation

See [the item-by-item verification and release status](docs/punch-list-2026-09-20.md). `/oral-history` is the canonical founder/oral-history page and is linked directly from desktop/mobile navigation. The former `/blog/oral-history-caltech` and `/about/founders-story` URLs permanently redirect there, preserving query strings. The migrated article is no longer a duplicate blog/sitemap record.

All four recordings have labeled players and explicit MP3 downloads through `/api/oral-history/episodes/:episode/download`. Downloads stream from the fixed public Listwin Ventures recordings, with attachment headers, range support, and bounded failure handling. No recording is uploaded or duplicated by this change. Run `npm run test:oral-history-downloads` and `BASE_URL=http://localhost:5000 npm run test:ssr` after changes.

Q4 and CTUC remain private preparation until approved public copy arrives. The contact form already exists; the ambiguous “both websites” inquiry request does not authorize changing its fields. The December design record supersedes the September splash implementation. The photo date discrepancy remains open.

## Content model

Page content is data-driven and lives in `client/src/data/`:

- **`blog-posts.ts`** — blog listing + detail pages (HTML content, dual `date`/`publishedDate` semantics; sorted by `publishedDate ?? date`). Shared sorting/date-label logic in `client/src/lib/blog-post-utils.ts`.
- **`leadership.ts`**, **`don-listwin-oral-history.ts`** — reusable copy/constants and the founder oral-history content.

**Team Updates** is a gated, multi-report system. `client/src/data/team-updates.ts` contains only public-use-approved browser content, `client/src/components/team-updates/` provides the shared presentation, and `/science/programs/team-updates` lists only explicitly published records. The approved Ovarian Cancer Team June 2026, Prostate Cancer Team July 2026, and Pancreas Cancer Team July 2026 reports have dated detail routes. Q4 and CTUC remain content-free shells in `internal/team-update-shells.ts`, which is never imported by the browser app. They have no public routes, metadata, report facts, or built assets. Follow [the publication workflow](./docs/team-update-publication-workflow.md) before adding any report.

The ovarian report mirrors Heidi's final donor-friendly PDF (`Canary Ovary Team Progress_June2026_final.pdf`). Do not reintroduce superseded terms such as `CRABp2`, `ORF1p`, or `165 cases`, and do not add report details until Heidi or Don sends an approved public version. `npm run test:team-updates` enforces the current public/private boundary.

The July 2026 website cleanse is enforced by `client/src/pages/scientific-leadership.tsx` and `scripts/test-web-cleanse.ts`. Retired or inaccurate pages must remain unrouted and unindexed until Heidi or Don provides approved replacement copy. GitHub changes are not live until a separate Replit publication and production verification are completed.

## Platform protections

- Unknown page routes return real `404` HTML with `noindex`; unknown API routes return JSON `404` responses.
- Hashed production assets use long-lived immutable caching, while HTML is served with `no-store` so content changes are not hidden by stale caches.
- The server sets restrictive baseline security headers, including a report-only Content Security Policy and Permissions Policy.
- Contact requests are size-limited, schema-validated, honeypot-protected, and rate-limited. The response states whether the message was durably stored or accepted only in temporary memory.
- Dependency audit results are time-sensitive. Run `npm audit --omit=dev` before release; the September 2026 audit documents existing findings that require separate dependency remediation.

## Local preview (this repo)

```bash
npm ci
PORT=43123 npm run dev
```

Then open `http://127.0.0.1:43123`. The Express + Vite dev server must be used; do not open `client/index.html` as a static file.

## Deployment

Deployed on **Replit** (autoscale). Build and run commands are defined in `.replit`:

```
build = npm run build
run   = npm run start
```

The production runtime is the bundled Express server (`dist/index.js`) — not a static host — which is why server-side metadata injection, legacy 301 redirects, `www`→apex canonicalization, crawler-asset serving, and security headers all work. See **[DEPLOYMENT.md](./DEPLOYMENT.md)** for the full deployment guide and smoke checks.

A GitHub `main` push updates source only. **canaryfoundation.org stays on the previous Replit deployment until that app is published again.** See the [December release record](docs/design-2026-12/README.md) for the current verification and rollback procedure.

## Testing

There is no unit-test runner; verification is done with the repo's shell scripts (run against a fresh `npm run build` + running server):

```bash
./test-server.sh            # API smoke tests
./test-crawl-assets.sh      # sitemap / robots / crawler files
./test-redirects.sh         # legacy 301 redirects
./test-seo-fix.sh           # SEO metadata
./scripts/test-platform-hardening.sh # headers, 404, caching, form defenses
npm run test:team-updates   # approval-safe report publishing
npm run test:web-cleanse    # retired routes, leadership, and April meetings content
./final-test-production.sh  # end-to-end production checks
```

## Further documentation

- **[Design audit — 30 August 2026](./docs/design-audit-2026-08-30.md)** — layout, contrast, and interaction bugs found on the live site and fixed in this pass.
- **[AGENTS.md](./AGENTS.md)** — repository guidelines (structure, conventions, commands).
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** — production deployment guide, env vars, smoke checks.
- **[Team Update publication workflow](./docs/team-update-publication-workflow.md)** — required approval and content-safety process.
- **[July 2026 web-cleanse content note](./docs/web-cleanse-content-note.md)** — email instructions, source provenance, review boundary, and release status.
- **[Release and rollback checklist](./docs/release-and-rollback-checklist.md)** — review, release, production proof, and rollback steps.
- **[replit.md](./replit.md)** — architecture overview, design decisions, dependencies.
