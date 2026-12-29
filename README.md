# Portfolio

The personal portfolio of Daniel Thomas Jesudoss, live at
[danycb.com](https://www.danycb.com).

It has a homepage, two case studies (FinDoc and Portfolio GitOps), and a custom
404 page. It's built with Next.js 16, React 19, TypeScript, and Tailwind CSS v4.

## Other docs

- [ARCHITECTURE.md](ARCHITECTURE.md) — how the code is organized
- [QUALITY.md](QUALITY.md) — checks and deploys
- [CONTRIBUTING.md](CONTRIBUTING.md) — how to make a change, code rules, and
  commit messages

## Running it locally

You need **Node 24** and **pnpm 12** (the same versions CI uses).

```sh
pnpm install
pnpm dev
```

Then open [localhost:3000](http://localhost:3000). `pnpm dev` has no Worker, so
the contact form cannot send there. Use `pnpm preview` for that.

Where to find things:

- `src/app/` — routes
- `src/content/` — page copy
- `src/features/` — page UI
- `worker/` — the Worker: contact form and video files

## Editing copy

All page text lives in `src/content/`, in `home.ts`, `case-studies.ts`, and
`not-found.ts`. Components never contain copy, except short structural labels
like `FIG. 1`.

**To add a case study**, add an entry to `caseStudies`. Its page, metadata, and
sitemap entry are created from that entry automatically.

### Voice

The copy is written in Dany's own voice: first person, plain verbs, and honest
about scale. These are personal projects and one internship, and the copy says
so.

### Rules for editing

- **Short and long versions must match.** Pairs like `label` / `labelShort` and
  `body` / `bodyShort` say the same thing. The short one just uses fewer words.
- **Keep text about the same length.** The layout is tuned to the current copy.
- **Handwritten notes stay short and lowercase.** These are the fields `note`,
  `notes`, `railNote`, and `marginNote`.
- **Only use numbers you can back up.** The FinDoc results table comes from the
  test harness in the FinDoc repo. The GitOps timings come from the Flux
  settings in `portfolio-gitops`.

## SEO

The site answers on both `danycb.com` and `www.danycb.com`. Every page names the
`www` address as its canonical URL. That address is set in `profile.website` in
`src/content/home.ts`.

| File                           | What it sets                                     |
| ------------------------------ | ------------------------------------------------ |
| `src/app/layout.tsx`           | Homepage title, description, and social preview  |
| `src/app/work/[slug]/page.tsx` | Each case study's metadata, from its `seo` entry |
| `src/app/sitemap.ts`           | `/sitemap.xml`                                   |
| `src/app/robots.ts`            | `/robots.txt`                                    |

One gotcha: a case study's Open Graph settings fully replace the homepage's
rather than adding to them. That's why the case study page repeats `url`,
`siteName`, and `locale`.

There's no share image yet, so link previews show text only.

## How it runs in production

`pnpm build` exports the site as static files into `out/`
(`output: "export"` in `next.config.ts`). Cloudflare Workers static assets serve
that folder. One small Worker (`worker/index.ts`) answers `POST /api/contact`,
serves the videos in `/media/`, and passes everything else to the assets. There is no Node server, no
container, and no other backend.

- `wrangler.jsonc` configures the Worker, the assets, and the rate limit
  binding. It sets no routes or domains. The infrastructure repo owns those.
- `public/_headers` sets the security headers (including the CSP, which
  allows Turnstile) and the long cache on `/_next/static/*`.
- `public/_redirects` redirects the old `/projects/…` URLs.
- The hero portrait is pre-sized into WebP files in `public/images/`. The
  original is in `source/`. Rebuild the sizes with
  `node scripts/generate-portrait.mjs`.

### Preview locally

```sh
pnpm build
pnpm preview
```

`pnpm preview` runs `wrangler dev` against `out/`, with the real Worker and a
local rate limiter. To try the contact form for real, put the four secrets in
a `.dev.vars` file (never commit it). That sends real mail.

### Contact form settings

The Worker needs these secrets:

- `RESEND_API_KEY`
- `TURNSTILE_SECRET_KEY`
- `CONTACT_TO_EMAIL`
- `CONTACT_FROM_EMAIL`

They are set on the deployed Worker, never in the repo. Without them the form
shows its generic error message. Rate limiting is 3 submissions per minute per
IP address, set in `wrangler.jsonc`.

## Deployment

Pushing a `v*` tag runs `.github/workflows/deploy.yml`. A push to `main` alone
doesn't deploy. The workflow does nothing but
ask the central
[portfolio-infra](https://github.com/idanycb/portfolio-infra) repo to build and
deploy the tagged commit. That repo checks out this repo and runs `pnpm install`,
`pnpm verify`, and `pnpm build`. Then it runs `wrangler deploy` with
`wrangler.jsonc`, and it owns the domains and secrets.

The trigger needs the `INFRA_DISPATCH_APP_ID` variable and the
`INFRA_DISPATCH_APP_KEY` secret on this repository.

## Pushing

`git push` runs `pnpm check:local` first (a Husky pre-push hook), so a push
only goes through when every required check passes. See
[QUALITY.md](QUALITY.md).

## Browser tests

```sh
pnpm build
pnpm test:browser
```

This starts `wrangler dev` on the built `out/` and checks the homepage and both case studies at 320, 390, 640, 768, 959, 960,
1024, and 1440px wide. It looks for sideways scrolling, accessibility problems,
more than one `h1`, and missing metadata. [QUALITY.md](QUALITY.md) lists
everything else it covers.

The tests serve `out/` on port 3100, so stop anything else using that port
first.
