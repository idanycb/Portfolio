# Architecture

This file explains how the code is organized and which folders may import from
which. Read it before adding a file or moving code around.

## The stack

- **Next.js 16** (App Router) with **React 19**
- **TypeScript** in strict mode
- **Tailwind CSS v4**

Pages are rendered to static HTML at build time (`output: "export"`, written
to `out/`). In production, Cloudflare Workers static assets serve that folder.
A small Worker in `worker/` handles `POST /api/contact`, serves the videos in
`/media/`, and passes every other request to the assets. There is no Node server and no backend
anywhere else.

## Folders

Almost everything lives in `src/`. The Worker lives in `worker/`, and static files live in `public/`.

### `src/app/` — routes

Routing, page metadata, and `globals.css`. Route files stay thin: they pick
the right content and pass it to a feature.

| File                      | What it is                                      |
| ------------------------- | ----------------------------------------------- |
| `page.tsx`                | The homepage                                    |
| `work/[slug]/page.tsx`    | One template for every case study               |
| `not-found.tsx`           | The custom 404 page                             |
| `projects/…`              | Redirects from old URLs to their `/work/` pages |
| `robots.ts`, `sitemap.ts` | Generated `robots.txt` and `sitemap.xml`        |

Old `/projects/…` URLs are redirected by `public/_redirects`, not by a route.

Case study pages are built ahead of time, one for each entry in
`caseStudies` (`dynamicParams = false`). Any other slug shows the 404 page.

### `src/features/` — page sections

The UI for each page, with one folder per page:

- `home/` — one subfolder per homepage section (hero, selected work,
  experience, stack, archive, contact)
- `case-study/design/` — the case study layout
- `not-found/` — the 404 page

### `src/shared/` — site-wide pieces

Things used across pages: the header and footer, the container, links,
responsive copy, and the mobile nav.

`shared/drawn-layer/` is a special part of this folder. It holds the
hand-drawn ink effect: the ink filter, the scroll reveal, and the `inkStroke()`
helper.

### `src/components/svg/` — drawings

The hand-drawn SVG marks (`HomeDrawings`, `CaseStudyDrawings`). These are
drawings only, with no copy and no state.

### `src/content/` — copy

All page text, stored as typed data: `home.ts`, `case-studies.ts`, and
`not-found.ts`.

### `worker/` — the Worker

`worker/index.ts` answers `POST /api/contact` and hands everything else to the
static assets. `media.ts` adds byte ranges to `/media/`, because static assets
ignore them and Safari doesn't play video without them. The contact logic is in `worker/contact/`: `handler.ts` (the
request flow), `checks.ts` (validation, Turnstile, DNS-over-HTTPS mail check),
`disposable-domains.ts`, and `content.ts` (the form copy and the JSON shape
the form reads back). Unit tests sit next to the code.

The deploy bundles only `worker/`, so it is self-contained. It imports nothing
from `src/` and no runtime packages. When the page and the Worker share code,
the shared module lives in `worker/` and `src/` imports it through the
`@worker/` alias. `src/content/home.ts` does this for the form copy.

### `public/` and `source/`

`public/` holds the résumé PDF, `_headers`, `_redirects`, and the hero portrait
in five WebP sizes. Next copies it to `out/` as is. The 2048px original lives in
`source/` so it is not deployed. `node scripts/generate-portrait.mjs`
rebuilds the sizes. `src/shared/portrait-loader.ts` tells `next/image` which
file to use for each width.

## Import rules

Imports only flow one way:

```text
app/ → features/ → shared/ → components/svg/ → shared/drawn-layer/
                       ↘ content/
```

In plain terms:

| Folder                | May import from                          |
| --------------------- | ---------------------------------------- |
| `app/`                | anything                                 |
| `features/`           | `shared/`, `components/svg/`, `content/` |
| `shared/`             | `components/svg/`, `content/`            |
| `components/svg/`     | `shared/drawn-layer/` only               |
| `shared/drawn-layer/` | nothing else in `src/`                   |
| `content/`            | nothing else in `src/`                   |

Some extra rules:

- **Nothing imports from `app/`.**
- **Only `app/` imports a feature.** Features never import each other. If two
  features need the same thing, move it to `shared/`.
- **Use the `@/` alias across folders** (`@/shared/site-header`), and relative
  paths within one folder (`./WorkCard`).

`shared/` uses `components/svg/` for the nav mark in the header. It reads
`content/` for copy used on every page, such as the header and footer.

ESLint enforces these rules (see `scripts/import-boundaries.mjs`), so
`pnpm lint` fails if you break one.

## Conventions

### Build time first

Components render at build time unless they need the browser. Only these run in
the browser:

- the mobile nav and the auto-hiding header
- the case study table of contents
- `HashLink`
- the contact form and its topic picker
- the drawn layer (`InkFilter`, `RevealOnScroll`)

### Copy is data

Components never contain page text. They receive it as props, typed from
`src/content/`.

To add a case study, add an entry to `caseStudies`. You don't need a new route.

### File names

- `features/` and `components/`: PascalCase (`WorkCard.tsx`)
- `shared/`: kebab-case (`site-header.tsx`)
- `app/`: the standard Next.js names (`page.tsx`, `layout.tsx`)

### Styling

Use Tailwind classes. Design tokens and the few custom utilities are defined in
`globals.css`. The styling and drawn-layer rules are in
[CONTRIBUTING.md](CONTRIBUTING.md#code-rules).

### State

There is no global store. Any client state stays inside the component that
uses it.

The contact form is the only thing that changes anything. `ContactForm`
handles the form in the browser, including Turnstile, the Cloudflare spam
check. It posts the form data to `/api/contact`, and the Worker validates the
submission. It checks the Turnstile token, checks the email domain with a
DNS-over-HTTPS lookup, and sends the message through Resend. It answers with
JSON in the shape of `ContactActionState`:
`{ status, message?, fieldErrors? }`. A reply that is not that JSON shows the
generic error message.

The Worker reads its secrets from its environment: `RESEND_API_KEY`,
`TURNSTILE_SECRET_KEY`, `CONTACT_TO_EMAIL`, and `CONTACT_FROM_EMAIL`. Rate
limiting uses the `CONTACT_RATE_LIMIT` binding from `wrangler.jsonc`.

## Checks

Run these before calling a change done:

```sh
pnpm verify
pnpm build
```

`pnpm verify` runs lint, both type checks plus the Worker's, and the unit tests.
`pnpm build` is the final check. Deploys run both. See `QUALITY.md` for the
full set of checks.
