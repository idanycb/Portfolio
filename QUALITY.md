# Quality checks and deploys

This file explains how code gets from your machine to production, and what has
to pass along the way. Read it before your first push.

**In short:** `git push` runs every check locally first (a Husky pre-push
hook). CI runs them again on `main`. Pushing a `v*` tag asks the central
`portfolio-infra` repo to build and deploy the tagged commit.

## Setup

You need **Node 24** and **pnpm 12** (the same versions CI uses).

```sh
pnpm install
pnpm exec playwright install chromium
```

On Linux, add `--with-deps` to the Playwright command if Chromium complains
about missing system libraries. `pnpm install` also sets up the Husky git hooks.

## Everyday commands

| Command            | What it does                                               |
| ------------------ | ---------------------------------------------------------- |
| `pnpm verify`      | Lint, type checks, and unit tests. No browser, no secrets. |
| `pnpm build`       | Exports the site into `out/`.                              |
| `pnpm preview`     | Serves `out/` and the Worker with `wrangler dev`.          |
| `pnpm check:local` | Runs all the required checks. Never changes your files.    |
| `pnpm lighthouse`  | Runs the Lighthouse performance audits.                    |
| `pnpm audit`       | Checks dependencies for known vulnerabilities.             |

`pnpm verify` and `pnpm build` are what the central deploy runs, so both must
work on a clean checkout with no secrets.

If `pnpm check:local` fails, look in:

- `.check-reports/` for the failure logs
- `playwright-report/` and `test-results/` for browser test results

## Pushing and deploying

The pre-push hook runs `pnpm check:local`. These hooks are a convenience, not a
security measure. `--no-verify` or `HUSKY=0` skips them. That's fine because CI
runs the full set of checks again anyway.

A push to `main` doesn't deploy. To deploy, tag a commit on `main` and push the
tag:

```sh
git tag v1.2.3
git push origin v1.2.3
```

`.github/workflows/deploy.yml` runs on every pushed `v*` tag. It mints a token
from the infra dispatch GitHub App and runs `gh workflow run
app-build-deploy.yml` in `idanycb/portfolio-infra` with the tagged commit's SHA. It
needs the `INFRA_DISPATCH_APP_ID` variable and the `INFRA_DISPATCH_APP_KEY`
secret. The central repo builds and deploys; nothing is built here.

The central repo refuses a commit that isn't on `main`. The deploy doesn't wait
for CI, so check that CI passed on the commit before tagging it.

## What the checks cover

`pnpm check:local` runs these, in the same way CI does:

- **Formatting** (Prettier). Generated files, lockfiles, reports, `.env`
  files, and anything in `.git/info/exclude` are skipped. The check never fixes anything; run
  `pnpm format` yourself.
- **Lint** (ESLint), with zero warnings allowed. This also enforces the import
  rules in `ARCHITECTURE.md`.
- **Types** (the app, the browser tests, and the Worker).
- **Unit tests** (Vitest) for the Worker. They stub `fetch`, so no
  real Resend, Turnstile, or DNS calls happen.
- **Unused code** (Knip). There are no exceptions for unused files,
  dependencies, or exports. Knip never deletes anything on its own.
- **Production build** (`out/`).
- **Browser tests** (Playwright), described below.
- **Basic SEO.** Each content page must respond successfully and have a title, a
  description, and exactly one `h1`.

### Browser tests

Playwright starts `wrangler dev` on the built `out/`, so the tests run against
the real static files, `_headers`, `_redirects`, and Worker. The tests find
every case study from the content files, so new ones are covered
automatically. They test:

- all eight layout widths (320, 390, 640, 768, 959, 960, 1024, 1440px)
- menus and the table of contents
- focus after pressing Escape
- skip links using the keyboard
- reduced motion
- redirects, 404 pages, and the security headers
- contact form validation against the real Worker
- partial downloads of the videos
- the contact form's success, field error, and generic error states against a
  mocked `/api/contact`
- accessibility, with **zero** axe violations allowed

No browser test sends mail. Turnstile is blocked, and the local test server
clears the contact secrets, so the real Worker stops at validation. A full
submit through Turnstile, DNS, and Resend is only covered by the unit tests.

### Hero portrait

There is no image server, so the browser tests request every size in the hero
portrait's `srcset` and check each file is WebP, has the width it claims, and is
small.

## Lighthouse

Lighthouse is a required check in CI, but it isn't part of `pnpm check:local`.
Run it yourself after a build:

```sh
pnpm build
pnpm lighthouse
```

It serves `out/` with `wrangler dev`, so what it measures is the deployed shape.

Don't run other builds or browser tests at the same time, or the scores will be
off.

It audits every page in the sitemap (home and each case study), on both mobile
and desktop, three times each. That's six audits per page, run one after
another. A new case study is picked up automatically.

### Minimum scores

Each page must hit these scores on both mobile and desktop. The score is the
median of its three runs.

| Category       | Minimum |
| -------------- | ------- |
| Performance    | 90      |
| Accessibility  | 100     |
| Best Practices | 95      |
| SEO            | 95      |

Each page and device is checked on its own, with no rounding and no averaging
across pages. Other numbers in the report, such as individual timing metrics,
are for information only. If any score falls short, all audits still finish
before the command fails.

### Reading the results

Start with `.lighthouseci/summary.json`:

- `status: "complete"` means all audits ran. Don't trust the results otherwise.
- `checksPassed: true` means every minimum score was met.
- `checks` and `scoreMinimums` show the details for each page.

The summary also lists the median, lowest, highest, and individual scores.

The full reports are saved in `.lighthouseci/runs/<timestamp>/`. Files like
`home-mobile.report.html` are the run with the median Performance score. The
individual metric medians in the summary may come from different runs.

If a run fails, reports from an earlier run may still be there. Check the
summary's status and the timestamp folder before trusting them.

CI uploads the `.lighthouseci/` folder even when the check fails.

### Auditing the live site

```sh
pnpm lighthouse https://www.danycb.com
pnpm lighthouse https://www.danycb.com --home-only
```

This runs the same audits against the deployed site, without a local server.
`--home-only` audits just the home page (6 audits). Results go to
`.lighthouseci/production/`.

Remember that this measures what's deployed, not your local changes. If the
site returns an HTTP error, the command fails.

The audits never submit the contact form. Local runs use Cloudflare's test
Turnstile key and no email credentials. Live runs load the real Turnstile
widget, but don't send any email.

## Dependency security

`pnpm audit` checks every dependency for known vulnerabilities.

Only **high or critical vulnerabilities in production dependencies** block
anything. That applies to CI, to the weekly scheduled audit, and to the
dependency review on pull requests. Problems in dev-only dependencies are
reported but don't block builds or deploys.

Dependabot opens one update PR every week, covering both npm packages and GitHub
Actions.
