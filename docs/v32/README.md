# v3.2 design pages and overnight loop kit

Issue #256. Reference material for the `v3.2` user interface of [ADR 0114](../adr/0114-v32-ui.md). The spec is ADR 0114 and the "v3.2 acceptance criteria" in [`docs/features.md`](../features.md); this folder only shows and supports it. Where a page here and the spec differ, the spec wins.

## What is here

| Path | What it is |
|---|---|
| [`build-issues.md`](build-issues.md) | The split of the work into build Issue A (phittayanan) and Issue B (projectnewy): each task with its AC, TC, allowed files and design page |
| `design/tokens.css` | Colours, radii, shadows and fonts of option A (about 1 KB). The build uses these values |
| `design/prototype.css` | All CSS of the prototype, without the fonts (about 28 KB). Search it for a class; do not read it whole |
| `design/inter-latin-400.woff2`, `design/inter-latin-600.woff2` | The Inter font, Latin subset, weights 400 and 600, to serve from the app itself (ADR 0114 item 10) |
| `design/pages/<screen>.<phone or desktop>.html` and `.png` | The markup and a picture of 14 screens at 375 px (phone) and 1280 px (desktop). Icons are shown as `<svg/>`; the build takes them from Lucide (ISC licence) by name |
| [`loop-kit/`](loop-kit/) | The overnight loop kit: `README.md` (rules, brief, stop rules, saving tokens, the agreed overnight run), `run-loop.md` (the overnight prompt), `setup-prompt.md` (one-time setup), `setup.mjs` (makes the worktree, its own test database name and port), `supervise.mjs` (restarts the headless run until it is done), `t.mjs` (runs tests and prints only counts and failures) |

Screens: login, calendar, calendar-list, goals, goal-detail, goal-entry ("Add for another day"), goal-new, goal-target, goal-reminder, templates, template-new, template-edit, not-found, wrong-role.

## Where the pages differ from the spec

The pages come from the prototype, which has fake data ("Participant One", "Manager One", demo goals) and a demo login that checks nothing. These parts of the pages are not built:

- `template-new` and `template-edit` show an icon picker. `v3.2` has no picker: the app chooses the icon from the template name with the keyword table of ADR 0114 (OQ-4) and stores nothing (item 1).
- `calendar` and `calendar-list` show today (12 Dec) as "✕ No goal met". `v3.2` keeps today with no colour and no sign until the day ends (ADR 0114 item 8, AC-12.6).
- `login` says "any username and password work"; the real login is unchanged (F-01).
- The prototype types a Time amount in minutes only (its amount field and `goal-entry`). `v3.2` keeps the hour and minute boxes of ADR 0066 (ADR 0114, OQ-2).

The `goal-target` and `goal-reminder` pages are built as shown: their own pages, with the reminder as On / Off (ADR 0114, OQ-3).

## Using the loop kit

Paths in the kit are written as `<kit>` or `[kit]`: the folder that holds the kit (`docs/v32/loop-kit` in this repository), and `docs/v32/design/` for the design files. Section 7 of `loop-kit/README.md` (one Issue and one branch per student, agreed 2026-12-12) replaces the per-Issue sessions of its sections 1 and 2. The kit never pushes to `main` or `staging`, never force-pushes, approves or merges, and never prints a password; `setup.mjs` copies `server/.env` only on the student's own machine and keeps it out of git.

## Licence of the font

Inter is Copyright 2020 The Inter Project Authors (https://github.com/rsms/inter) and is used under the SIL Open Font License, Version 1.1 (https://openfontlicense.org); the full licence is in `design/OFL-Inter.txt`. The two `.woff2` files are the Latin subset files the prototype used.
