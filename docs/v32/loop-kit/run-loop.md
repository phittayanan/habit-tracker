# Overnight loop prompt (paste into Claude Code in the worktree, then leave it)

Before pasting, the student checks: the spec PR is approved; the Issue is open with its task list; `setup.mjs` ran; the model is Sonnet (`/model sonnet`); the permission mode lets tests and `git push origin <own branch>` run without stopping; the deny rules for `main`, `staging`, force push, approve and merge are still in place. Fill the brackets.

---

You run the overnight loop for Issue #[N] on branch `[branch]` in this worktree. Read `[kit]/README.md` sections 2, 3, 4 and 7 once. Do not read other docs unless a task names them.

For each task of Issue #[N], in the order of its task list:
1. Start a fresh subagent (model sonnet) with the brief of README section 2 filled for this task: AC and TC IDs, allowed files, its design page in `docs/v32/design/pages/`, the spec section. Give it only that brief. It does: failing test, commit (`test: ...`); code, commit (`feat: ...`); `node [kit]/t.mjs <server|client> <touched test files>`; `docs/traceability.md` and `docs/ai-use/[N].md`, commit (`docs: ...`). It returns at most 15 lines: commits, test counts, files changed, anything parked.
2. You keep only that summary. Run `node [kit]/t.mjs <the same files>` yourself once to confirm. Then `git push origin [branch]` (never another branch, never `--force`).
3. Mark the task DONE in `loop-status.md` with its commits and counts, at once.
4. A stop rule from README section 3 hit: first escalate once: a fresh subagent with model opus gets the failing test, the last error and the diff, and tries one more time. Still red: mark the task PARKED with the reason and the question for a person, revert nothing that is pushed, and go to the next task.
[projectnewy only: before each client task, `git fetch origin && git merge origin/[phittayanan's branch]` (merge, never rebase); a conflict parks the task.]

## Finish

When every task is DONE or PARKED, run the acceptance gate. The loop is finished only when all of it passes, or when what fails is PARKED after escalation:
- `node [kit]/t.mjs all`: server and browser suites, 0 failed, no new skipped test;
- `cd client && npm run build` succeeds and `docker build -t habit-tracker:loop .` succeeds;
- on the local `v32-preview` (step 3 below), UAT-01 to UAT-04 PASS at 375 and 1280 px;
- a fresh `docker compose up` of `v32-preview` reaches a working sign-in (TC-50 style, generated seed passwords, nothing printed).
A gate item that fails reopens the task it points to (back to step 1 of the task loop), at most twice per task.

Then:
1. `node [kit]/t.mjs all` once. Open a Draft PR into `staging` with the full PR template (Closes #[N], AC IDs, tests run with the counts above, AI use). Wait for CI with one check at the end; do not poll in a loop.
2. Read the other student's Draft PR (`gh pr diff`) and write a review draft in the team format (AI-assisted line, What I checked, Not checked, labelled findings) to `loop-status.md`. Do not post it.
3. Make a local branch `v32-preview` from `origin/staging` and merge both students' branches into it. Never push it. Run `node [kit]/t.mjs all`, then walk UAT-01 to UAT-04 of the UAT kit on the local app at 375 and 1280 px; save screenshots under `.playwright-out/preview/`; note each step PASS or FAIL.
4. [phittayanan only: draft the release PR body for `v3.2`. projectnewy only: draft the UAT kit for `v3.2` with the prefix `UAT-v32-<nickname>`.] Save drafts next to `loop-status.md`.
5. Finish `loop-status.md`: per task the commits and test counts; PR link, head and CI; parked items with the question to answer; preview results. Then stop.

Never: push to `main` or `staging`, force push, approve, merge, deploy, open the live site, touch any database but this worktree's test database, print a password, or change permission settings. Ask nothing during the night: park and continue.
