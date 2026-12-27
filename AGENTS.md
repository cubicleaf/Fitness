# Fitness agent instructions

Canonical instructions for coding agents in this repository (Claude Code, Grok bots, Cursor cloud agents, and others). `CLAUDE.md` points here and repeats the two project rules that already lived there.

## Purpose

Fitness is Tim's personal, phone-first workout logger: a single offline HTML app (`index.html`) plus a tiny service worker, with workout data kept in the browser's IndexedDB. It is a standalone project among Tim's repos, separate from ASSEMBLAGE (Etude, Mise, Fond, Vignette). Read `INTENT.md` for purpose and constraints, and `STATUS.md` for current decisions and open work.

## Source of truth and workflow

- GitHub (`cubicleaf/Fitness`) is the source of truth. The default branch is `main`.
- Work on a branch and open a pull request. Never push to `main` or merge without Tim's approval.
- Pushing to `main` deploys. `STATUS.md` records that Vercel publishes every push within a minute or two, and that a note saying "not deployed" is only true until the push. Before any push, search `STATUS.md` for "not deployed", "uncommitted" and "not committed" and correct each line the push makes untrue.
- Audit and feature work in `STATUS.md` is done as one branch and Vercel preview each, merged to `main` only on Tim's yes.
- Record settled decisions and open work in `STATUS.md` rather than leaving them only in chat. Keep `STATUS.md` under the 40 KB limit Tim set; older Decisions move word for word to `_docs/status-archive/`.

## Setup, build, test, run

There is no `package.json`, no build step, and no npm at runtime. React 18.3.1 is vendored inline in `index.html`.

Verified in this environment:

```bash
# Serve the repo root (needed for the service worker and seed-data.csv; file:// skips the worker)
python3 -m http.server 8765 --bind 127.0.0.1
# then open http://127.0.0.1:8765/

node --check sw.js
node --check api/feedback.js
```

All seven inline `<script>` blocks in `index.html` also passed `node --check` after extraction. On 2026-12-26, `https://fit-logs.vercel.app/index.html` matched this checkout's `index.html` byte for byte.

Could not verify here:

- Headless checks in `tests/headless/`. `tests/headless/README.md` documents:

```bash
cd ~/Documents/Fitness-git/tests/headless
ENGINE=wk node card-both-and-close.cjs   # WebKit; omit ENGINE=wk for Chrome
```

  `harness.cjs` loads Playwright from `$HOME/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright` and defaults `FIT_ROOT` to `$HOME/Documents/Fitness-git`. That Playwright path is absent in this environment, so the documented command failed with `MODULE_NOT_FOUND`. Set `FIT_ROOT` to this checkout when the harness can run. `tests/headless/run-no-auto-routines.cjs` also reads `$HOME/Documents/Fitness-git/tests/no-auto-routines.js`.
- Browser-console helpers `tests/no-auto-routines.js` and `tests/backup-roundtrip.js` (they need a running app page).
- `POST /api/feedback` (needs Vercel env `RESEND_API_KEY` and `FEEDBACK_TO_EMAIL`; `FEEDBACK_FROM_EMAIL` is optional).
- Tim's phone, and a real Vercel preview or production deploy.

There is no CI config in this repository.

## Project map

- `index.html` — the app. Design tokens, vendored React, UI, IndexedDB (`indexedDB.open(..., 4)`), CSV import/export, demo seed load, Log Coach, feedback form, service-worker registration.
- `sw.js` — offline worker. Network-first for the app shell; stale-while-revalidate for supporting assets. Bump `CACHE` when a cached supporting asset changes.
- `seed-data.csv` — Marcus Chen demo dataset. Separate from Tim's real log.
- `api/feedback.js` — the only server endpoint. Forwards in-app feedback to email via Resend.
- `assets/` — source SVGs. Runtime copies used by the app are inlined in `index.html` (`IconFieldNote`, `IconClarityRing`, `IconClaritySquircle`, `IconActivityInfo`). See `assets/README.md`.
- `site.webmanifest`, favicons, `apple-touch-icon.png` — installable phone shell.
- `INTENT.md`, `STATUS.md`, `README.md` — purpose, decisions/open work, file index.
- `FAMILY-SYSTEM-AND-PICKER-SPEC.md`, `ROUTINE-SYSTEM-SPEC.md`, `TOUR-SPEC.md` — current related-activities, routines, and onboarding contracts. Later `STATUS.md` decisions override older spec text when they conflict.
- `tests/` — headless Playwright journeys and console helpers.
- `_docs/` — supporting reference, audits, and archived STATUS history. Not all of it is a current implementation request. See `_docs/README.md`.
- `.agents/skills/favorite-recipe-in-wdm/` — companion skill for preserving an approved UI direction.
- `.gitignore` keeps `my real data/`, `_archive/`, `old images/`, and related local folders out of git.

IndexedDB v4 stores: `exercises`, `sets`, `dayNotes`, `templates` (legacy), `sessionNotes`, `movementFamilies`, `routines`, `week`, `dayRoutines`.

## Conventions

- Phone-first. Every touch target is 44px minimum. Every interaction is thumb-reachable. Fixed-position surfaces stay inside the 430px phone frame.
- Auto-save always. No save button. "Last time" is the number the app offers.
- Keep the app offline-safe: new UI assets should be inlined into `index.html` when used at runtime rather than loaded from a CDN or an external URL.
- Field-note triggers always use the supplied question-mark SVG at `assets/question-field-note.svg`, represented in the single-file app by `IconFieldNote` with tokenized `currentColor` styling. Do not introduce a replacement question mark, circle, or alternate field-note icon for new field notes.
- Shared artwork names in `assets/README.md`: Clarity Ring, Clarity Squircle. Color comes from `currentColor`; the host supplies size and opacity.
- UI surface names live in `_docs/UI-SURFACE-GLOSSARY-AND-LLM-PLAN.md`. Motion recipes live in `_docs/MOTION-AND-INTERACTION.md`.
- What a logging screen shows for an activity follows how that activity has been used. Name guesses are only a first hint. See `STATUS.md`.
- Never write to `routines` except from an explicit create action. Routines are user-started checklists in their own lane; weekday slots hold splits.
- Search matches activity names only. A non-All split narrows browsing; a typed query searches the whole library.
- Commit subjects in this repo are short, sentence-case descriptions of the user-visible change (`Add today's split recommendation card to the day sheet`). STATUS-only commits use a `STATUS:` prefix. Recent merges keep the PR title.
- Pull requests describe what changed, why, and how it was checked. Prefer a Vercel preview for UI work Tim will try on his phone.

## Guardrails

Ask Tim before: merging to `main`, deploying or releasing, deleting, spending money, uploading media, touching storage buckets like Tigris or any keys, changing infrastructure.

- Never commit secrets. Redact tokenized URLs.
- Do not put `RESEND_API_KEY`, `FEEDBACK_TO_EMAIL`, `FEEDBACK_FROM_EMAIL`, or a Groq API key in the repo, in `index.html`, or in chat logs.
- Do not commit `my real data/` or other gitignored personal workout files.
- Do not add runtime CDN or external network dependencies. The June 2026 outage came from violating that rule.
- Any server code beyond `api/feedback.js` needs the same explicit justification `INTENT.md` records for feedback.
- Do not change Vercel settings, environment variables, or DNS unless Tim asks.
- Do not retheme the app until a WDM mockup is built and Tim chooses a direction.
- Do not start day-specific routine work until the weekday builder is done (`STATUS.md`, 2026-11-23).
- Do not bring back a drag control for distance.
- Color overhaul stays parked.

## Current state and next steps

- Live app: `https://fit-logs.vercel.app` (`STATUS.md` `live_url`). GitHub's repository homepage field still points at `https://fitness-gamma-inky.vercel.app`, which returned 404 on 2026-12-26.
- Current decisions, Front Burner, Back Burner, and Questions: `STATUS.md`. Older diary: `_docs/STATUS-HISTORY-through-2026-10.md`. Archived decisions: `_docs/status-archive/`.
- Purpose and constraints: `INTENT.md`.
- The `STATUS.md` "Where it stands" block is dated 2026-11-20 and still names production commit `e05ac98`. Later Decisions in the same file, and `main` itself, have moved on. Prefer the newest dated Decision, then git history, when those disagree.
- `ROUTINE-SYSTEM-SPEC.md` still describes the September/October routine model (weekday routine assignment, Split Day vs detailed routine). `STATUS.md` 2026-11-23 decisions replaced that: routines are checklists in their own lane, and the app never makes a routine.
- `FAMILY-SYSTEM-AND-PICKER-SPEC.md` already notes where the live picker differs from the older contract (search boundary, "variants" wording, half-height family cards).
- Open product questions Tim still owns are listed under Questions in `STATUS.md`, including Log Coach sending the day's workout to Groq while `INTENT.md` says workout data stays on the device.
