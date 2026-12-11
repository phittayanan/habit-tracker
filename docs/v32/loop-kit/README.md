# Loop kit for the v3.2 UI work (draft)

For both students' Claude sessions. One Issue, one session, one branch, one PR (CLAUDE.md). This kit only saves tokens and sets stop rules; the repo rules still apply. Nothing here is agreed until both students say so.

## 1. Before any loop

- The spec PR (one ADR plus `srs.md`, `features.md`, AC and test IDs for every changed behaviour) is merged into `staging`. No code Issue starts before it.
- Branching (agreed 2026-12-12, section 7): Issue A (look, check-in, goal page) branches from `staging`; Issue B branches from Issue A's branch and takes A's commits by `git merge`, never a rebase or a force push. A merges first, then B after Update branch.
- Each Issue body lists: the AC and TC IDs it owns, the files it may change, the reference pages in `docs/v32/design/pages/` it uses.

## 2. Brief for a new session (copy, fill the brackets)

```
Issue #[N]: [title]. Branch [feat/N-slug] from staging, worktree of its own.
Own AC: [IDs]. Own tests: [TC IDs]. Spec: [ADR file, section].
Files you may change: [list]. Do not touch: other Issues' files, server/prisma unless listed.
Design reference: docs/v32/design/tokens.css and docs/v32/design/pages/[page].[phone|desktop].html only.
Do not open docs/v32/design/prototype.css whole; grep it for the class you need.
Order: failing test commit, then code commit, then docs/traceability.md and docs/ai-use/[N].md.
Stop rules: loop-kit/README.md section 3. Report: head, tests run with counts, what is left.
```

## 3. Stop rules

- At most 5 red rounds on the same failing test, then stop and ask the student, with the test name and the last error.
- Stop at once and ask if the change needs: a file outside the list, a schema or API change not in the spec, a change to an existing passing test's expected text or behaviour that the spec does not name, or a new product decision.
- Never push to `staging` or `main`, never force push, never approve or merge.
- Stop after the PR is open and CI is green: the teammate reviews.

## 4. Saving tokens

| Cost | Do this instead |
|---|---|
| Reading the whole prototype (100 KB, fonts inside) | `docs/v32/design/tokens.css` (1 KB) and one page file (~4 KB) per screen |
| Screenshots every round | Check DOM and text in tests; take screenshots only for the final evidence. `docs/v32/design/pages/*.png` are for a person to look at, not for the agent each round |
| Whole test suites every round | Run only the touched files, for example `cd client && npx playwright test test/goals.spec.js --project=375px` or `cd server && node --test test/streak.test.js`; CI runs everything |
| Long sessions | New session per Issue, started from the brief above; do not paste old transcripts |
| Reading all of `docs/` | Only the ADR and spec sections named in the Issue |
| Strong model for typing code | Sonnet for implementing; Opus for review or when stuck |

Kit tools: `node t.mjs <server|client> <files>` prints only counts and failures (a full Playwright log is thousands of lines); `setup.mjs` makes the worktree, its `server/.env` with its own test database and `.loop.env` with its port; `run-loop.md` is the overnight prompt: the main session keeps only 15-line summaries and gives each task to a fresh Sonnet subagent, so no session grows long.

Worktrees that run browser tests at the same time set their own `TEST_SERVER_PORT` and `PLAYWRIGHT_OUTPUT_DIR`, and their own `TEST_DATABASE_URL` (ADR 0098).

## 5. Files in this kit

- `docs/v32/design/tokens.css`: colours, radii, shadows, fonts of option A.
- `docs/v32/design/inter-latin-400.woff2`, `docs/v32/design/inter-latin-600.woff2`: Inter (SIL Open Font License 1.1), to self-host in `client/public/`.
- `docs/v32/design/prototype.css`: all prototype CSS without fonts; grep only.
- `docs/v32/design/pages/<page>.<phone|desktop>.html|png`: markup and picture of 14 screens at 375 and 1280 px. Icons are shown as `<svg/>`; take them from Lucide (ISC) by name.

The prototype has fake data and is not the spec: where it and the spec differ, the spec wins.

## 6. Approve and merge in a loop (options, not agreed)

The course rule stays: the other student approves with a specific check, and only the other student merges. What can change is how much waiting each PR costs. Researched 2026-12-12 (sources in the chat report):

| Option | What it does | Cost or risk |
|---|---|---|
| A. As now | Reviewer approves, waits for CI, clicks Merge | Every merge makes each open PR "behind"; each needs Update branch and 5-8 min of CI again (strict checks on `staging`) |
| B. Auto-merge, enabled by the reviewer | Reviewer approves and turns on auto-merge in the same step; GitHub merges when CI is green. The reviewer is the one who merges | Repo setting `allow_auto_merge` must be turned on. Auto-merge does not update a behind branch: someone still presses Update branch |
| C. Loose checks on `staging` only | Turn off "branches up to date" on `staging`; keep it on `main` | Two PRs that pass alone can clash after both merge; CI on the `staging` push catches it afterwards, not before |
| D. Merge queue | GitHub tests PRs in order and merges them; no manual updates | Only for repos owned by an organization. Moving the repo changes its URL, deploy settings and the graded repository link |
| E. Own Action calling `update-branch` | Updates every open PR when `staging` moves | Our own code to write and review; more CI runs |

Approvals are kept on Update branch, since dismiss-stale-reviews is off. Any of B to E is a change to the team's workflow: an ADR, agreed by both students first.

## 7. Overnight run (agreed 2026-12-12)

Agreed: each student runs the loop for their own work on their own machine; two Issues, two branches, two PRs into `staging` (option 2: CLAUDE.md unchanged). The task list inside each Issue replaces the per-Issue sessions of sections 1 and 2: one session per task, all on the owner's one branch.

| | phittayanan | projectnewy |
|---|---|---|
| Issue / branch | `feat/<A>-v32-ui-base` from `staging` | `feat/<B>-v32-ui-goals` from phittayanan's branch |
| Tasks, in order | look-only (CSS, Inter, layout, motion); one-tap check-in + Undo; goal page in three layers + streak card | server/API data for Goals cards and Today (no `style.css`) first; then Goals cards + phone Today list; icons; new texts + today's colour |
| Test port | 33132 | 33150 |

Before sleep, both:
1. The spec PR is approved by the teammate (merged if possible). Both Issues are open with owner, task list, AC/TC IDs, allowed files and design pages. The UAT is settled: a backup UAT on `v3.1` (prefix `UAT-v31-<nickname>`) if testers can be booked, and the UAT on `v3.2` (prefix `UAT-v32-<nickname>`) after it is deployed (ADR 0114).
2. Each machine: Claude Code open, one worktree for its branch, own `TEST_DATABASE_URL`, `TEST_SERVER_PORT`, `PLAYWRIGHT_OUTPUT_DIR`; a permission mode that does not stop for prompts on tests and pushes of the own branch; the deny rules for `main`, `staging`, force push, approve and merge stay.

Overnight, per task: brief (section 2) → failing test → code → touched tests → commit → push own branch → wait for CI green. A stop rule (section 3) parks the task with its reason; the loop moves on. projectnewy's loop takes phittayanan's newest green commits with `git merge origin/feat/<A>-...` (a merge, never a rebase or force push) before each client task.

When all tasks are green or parked, each machine also:
1. Opens its Draft PR into `staging` with the full template.
2. Drafts (does not post) a review of the other student's PR, saved for the morning.
3. Builds a local `v32-preview` (staging + both branches), runs every test, and walks UAT-01 to UAT-04 with screenshots at 375 and 1280 px. Never pushed.
4. Drafts the UAT kit for `v3.2` (prefix `UAT-v32-<nickname>`, steps changed by the new UI) and the release PR body.
5. Writes one status note: PR links, heads, CI, test counts, parked questions, preview findings.

Morning, in order:
1. Both read the status notes and answer parked questions.
2. Merge 1: phittayanan's PR, reviewed and merged by projectnewy.
3. Merge 2: projectnewy presses Update branch; CI green; phittayanan reviews and merges.
4. Full test run on `staging`.
5. Release: phittayanan opens `staging` → `main`; projectnewy reviews, backs up, merges, checks after deploy, tags `v3.2`.
6. UAT on `v3.2` with the new kit (#234), then evidence A-D on `v3.2`, then the video.

Never overnight: push to `main` or `staging`, force push, approve, merge, deploy, the live site or the production database.

## 8. Making sure it finishes

- **One way to run overnight:** the scheduled task of `setup-prompt.md` step 9 (every 30 minutes; each run resumes from `loop-status.md`). Use it, and not the supervisor as well: two runners on one worktree would work over each other.
- **Supervisor (CLI only, never with the scheduled task):** for a student who runs Claude Code only in a terminal and has no scheduled task, `node <kit>/supervise.mjs --kit <kit> --prompt <filled run-loop.md> --mode auto --until 08:00` in the worktree. It runs Claude Code headless (`claude -p`, Sonnet, Opus as fallback) and starts it again whenever a run ends before `loop-status.md` begins with `LOOP: DONE`: after a crash, a context limit or a network drop it waits 1 minute; after a usage limit it waits 30 minutes, so a Pro plan picks up again when its window resets. Each run resumes from `loop-status.md` and never redoes a DONE task. It refuses `bypassPermissions`; the permission mode is the student's own choice.
- **Awake:** on a Mac, setup step 8 turns on keep awake for the app (the supervisor, when used instead, runs `caffeinate`). On Windows: plugged in, Settings → System → Power → Screen and sleep → "Never" while plugged in. Lid open or set "When I close the lid: Do nothing".
- **Done means usable:** the acceptance gate in `run-loop.md` ("Finish"): both suites green, build and Docker image succeed, UAT-01 to UAT-04 pass on the local preview at both widths, and a fresh `docker compose up` signs in. A failed gate item reopens its task, up to twice.
- **Deploy:** the loop cannot deploy and must not: a deploy needs the teammate's approval and merge into `staging`, then the release PR into `main` (course rule). `deploy.yml` deploys by itself after that merge. So the morning is review → merge → merge → release PR → merge → automatic deploy → post-deploy checks → tag.
