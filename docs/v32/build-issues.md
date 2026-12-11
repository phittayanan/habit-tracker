# v3.2 build Issues A and B

Issue #256. The work of [ADR 0114](../adr/0114-v32-ui.md) split into two build Issues, one per student, from the draft split agreed on 2026-12-12. The Issues are opened after the spec PR is read; their numbers replace `<A>` and `<B>`. AC text: [`docs/features.md`](../features.md), "v3.2 acceptance criteria". Tests: [`docs/traceability.md`](../traceability.md), "v3.2 tests". Design pages are in [`design/pages/`](design/pages/), at `.phone` (375 px) and `.desktop` (1280 px).

Rules for both (CLAUDE.md and `loop-kit/README.md`): tasks in the order given; per task a failing test commit, then the code commit, then `docs/traceability.md` and `docs/ai-use/<N>.md`; spec first. The six questions of the spec draft (OQ-1 to OQ-6) are answered in ADR 0114, "Answered questions"; the tasks below name the answers they build. No schema change in either Issue. Release rules: ADR 0114, Context.

Every task may also change: its own test files under `client/test/` or `server/test/`, the contract of each AC it builds (`docs/sprints/sprint-*/F-*.md`, to copy the `v3.2` AC and test rows in), `docs/traceability.md` (results) and `docs/ai-use/<N>.md`.

## Issue A: feat: v3.2 UI base (look, check-in, goal page)

- Assignee phittayanan; reviewer projectnewy. Branch `feat/<A>-v32-ui-base` from `staging`. Blocked by: #256 (to start).
- Own test database; `TEST_SERVER_PORT` 33132.

| # | Task | AC | Tests | Files | Design page |
|---|---|---|---|---|---|
| A1 | Look only: tokens, Inter served from the app, layout, motion with reduced motion. No behaviour or text change: every existing test stays green | AC-11.21 | TC-194, TC-180 | `client/src/style.css`, `client/index.html`, `client/public/fonts/` (new: the two `.woff2` files from `docs/v32/design/`) | `design/tokens.css`; all pages for layout |
| A2 | One-tap check-in: "+1 <unit>" only for a Count template with minimum ≤ 1 and maximum ≤ 100, "Add" for every other goal (OQ-1); saves at once, Undo of the latest "+1" until the next action or leaving the page (`role="status"`); "Other amount" and "Add" open the typed field, with the hour and minute boxes of ADR 0066 for Time (OQ-2); the − / + counter and the 15-minute bar go | AC-11.6, AC-11.7, AC-11.8, AC-11.9, AC-11.17 | TC-113, TC-114, TC-115, TC-116, TC-190 | `client/src/calendar.jsx`, `client/src/entry-edit.jsx`, `client/src/style.css`, `client/src/api.js` (client calls only) | `calendar.*`, `goal-detail.*` |
| A3 | Goal page in three layers (today, stats, settings rows) with the entries and "Add for another day" (OQ-6); Delete moves into the Edit entry dialog; the streak card; met rate; the "Daily target" and "Reminder" rows open their own pages `/goals/:id/target` and `/goals/:id/reminder`, the reminder as On / Off with Off replacing "Remove reminder" (OQ-3) | AC-16.11, AC-16.10, AC-09.7, AC-09.11, AC-08.17, AC-08.22, AC-13.8, AC-13.9, AC-11.14, AC-14.9, AC-17.8 | TC-197, TC-196, TC-187, TC-198, TC-149, TC-150, TC-151, TC-179, TC-158, TC-159, TC-173 to TC-175, TC-199, TC-200 | `client/src/goals.jsx`, `client/src/entry-edit.jsx`, `client/src/calendar.jsx`, `client/src/App.jsx` (routes of the goal page), `client/src/style.css`, `client/src/time-format.js` | `goal-detail.*`, `goal-entry.*`, `goal-target.*`, `goal-reminder.*` |

Answers A builds: OQ-1 and OQ-2 (A2), OQ-3 and OQ-6 (A3).

## Issue B: feat: v3.2 Goals, icons, texts and today's colour

- Assignee projectnewy; reviewer phittayanan. Branch `feat/<B>-v32-ui-goals` from Issue A's branch; it takes A's newest green commits with `git merge` (never a rebase or a force push). Blocked by: #256 (to start), A (to close).
- Own test database; `TEST_SERVER_PORT` 33150.
- Order B1, B3, B4, B2: B2 changes `client/src/goals.jsx` and `client/src/style.css`, which A3 also changes, so A merges before B2 starts.
- `client/src/style.css` is changed by A first; B adds only the rules of its own screens and, as the PR that merges second, fixes any conflict (ADR 0094).

| # | Task | AC | Tests | Files | Design page |
|---|---|---|---|---|---|
| B1 | Server and API first (required: `v3.1` lacks them): today's total, the 12-day history and the best streak per goal in `GET /api/goals`, read-only, no schema change | AC-09.13 | TC-189 | `server/src/services/goal.js`, `server/src/services/progress-rules.js`, `server/src/services/streak-rules.js`, `server/src/routes/goals.js`, `docs/sprints/sprint-1/F-09-progress.md` and `docs/sprints/sprint-3/F-16-streaks.md` (section 7) | none (no `style.css`) |
| B3 | Icons chosen from the template name with the OQ-4 table of ADR 0114 (any case, word start, first row wins, else the first letter; English keywords only); nothing stored; the 11 icons drawn as inline SVG from the Lucide shapes (ISC), no new package | AC-07.15 | TC-186, TC-201 | `client/src/` a new icon module, and the places that show a goal (`goals.jsx`, `calendar.jsx`, `calendar-list.jsx`) | `goals.*`, `goal-detail.*`, `calendar.*` |
| B4 | Texts and today's colour: next-step texts, "x of y met", full dates, Show password; today with no colour or sign until the day ends, on the screen only; the API is unchanged (OQ-5) | AC-11.18, AC-11.20, AC-01.11, AC-12.6, AC-12.3 | TC-191, TC-193, TC-185, TC-195, TC-49, TC-117, TC-124 (kept) | `client/src/time-format.js`, `client/src/day-states.js`, `client/src/calendar.jsx`, `client/src/calendar-list.jsx`, `client/src/goals.jsx`, `client/src/entry-edit.jsx`, `client/src/App.jsx` (login), `client/src/style.css` | `login.*`, `calendar.*`, `calendar-list.*`, `goal-detail.*` |
| B2 | Goals page as cards only (desktop: a table), with no entry list or record form (OQ-6), and the phone Today list under the calendar; the Sprint 1 goals-page tests reach their checks on the goal page | AC-09.12, AC-16.7, AC-11.13, AC-11.19 | TC-188, TC-42, TC-130, TC-192 | `client/src/goals.jsx`, `client/src/calendar.jsx`, `client/src/style.css`, `client/src/api.js` | `goals.*`, `calendar.phone` |

Answers B builds: OQ-4 (B3), OQ-5 (B4), OQ-6 (B2).

## After A and B merge (no new Issue)

Release PR `staging` → `main`, tag `v3.2`, automatic deploy, post-deployment checks; then the UAT on `v3.2` (#234, prefix `UAT-v32-<nickname>`); then #254 and the video. All under the release rules of ADR 0114.
