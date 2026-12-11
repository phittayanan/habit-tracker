# Setup prompt (paste once into Claude Desktop, Code tab, opened in your habit-tracker folder)

Fill the brackets first: [kit] = the folder of this kit; [N] = your v3.2 Issue; [branch]; [from] = `origin/staging` (phittayanan) or `origin/<phittayanan's branch>` (projectnewy); [port] = 33132 (phittayanan) or 33150 (projectnewy); [db] = `habit_v32_a_test` or `habit_v32_b_test`; [start] = the time the night starts, e.g. 23:00.

---

Set up the overnight loop for Issue #[N] on this machine. Do every step yourself; stop and ask me only at the steps marked ASK. Report each step as done, with its output in one line.

1. Check the tools: `git --version`, `node --version` (20 or newer), `gh auth status`, Postgres reachable (`psql` or `pg_isready`), Docker running (`docker info`). A missing tool: ASK, with the exact install command for this OS.
1b. Deny rules: read `.claude/settings.json` in this repository and, if it exists, my `~/.claude/settings.json`. Confirm that `permissions.deny` holds rules for: `git push` to `main` and to `staging`, force push (`git push --force`, `-f`, `--force-with-lease`), `gh pr review --approve` and `gh pr merge`. Report which file holds each. If any is missing: ASK, and show me the exact lines to add; do not add them yourself.
2. `git fetch origin`, then `node [kit]/setup.mjs --branch [branch] --from [from] --port [port] --db [db]`.
3. Create the test database [db] if it does not exist (`createdb [db]`, or `psql -c "CREATE DATABASE ..."`). Never touch any other database. Never print a password from `server/.env`.
4. In the new worktree: `cd server && npm ci`, apply the migrations to [db] only (`DATABASE_URL` set to the `TEST_DATABASE_URL` of `server/.env` for that one command), then `cd ../client && npm ci && npx playwright install chromium`.
5. Smoke test in the worktree: `node [kit]/t.mjs server test/streak-rules.test.js` and `node [kit]/t.mjs client test/test-port.spec.js` (it also checks this worktree uses its own port). Both must pass before going on.
6. Fill `[kit]/run-loop.md` for this Issue into `loop-prompt.md` in the worktree (Issue number, branch, kit path, the other student's branch). Add at its top: "Lock: if `loop.lock` exists and is less than 25 minutes old, end this run at once. Otherwise write the time into `loop.lock`, refresh it after each task, and delete it when the run ends." Show me the filled prompt.
7. Dry run: start one subagent that reads `loop-prompt.md` and lists, without changing anything, the tasks it would do in order, their test files and allowed files. Show the list.
8. Power: on macOS, turn on keep awake for this app; on Windows, tell me the exact setting (Settings → System → Power → "When plugged in, put my device to sleep after: Never") and ASK me to confirm it is set.
9. ASK me to approve the scheduled task, then create it. This task is the one way the loop runs overnight; do not also start `supervise.mjs` (that is only for a terminal-only setup, never with this task). Create it: title "v3.2 loop #[N]", cron every 30 minutes from [start] to 08:00, model sonnet, Auto permission mode, prompt = "Open the worktree [worktree path]. If `loop-status.md` starts with `LOOP: DONE`, end at once. Otherwise follow `loop-prompt.md` there." Read the task back and show me its schedule.
10. Final report: worktree path, branch, test database, port, smoke results, the scheduled task's next run time, and what I must leave on overnight (app open, charger, network).

Never in setup: push to `main` or `staging`, force push, approve, merge, deploy, touch the live site or any database other than [db], print a password, or change permission settings.
