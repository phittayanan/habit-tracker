# Part D. Final QA and Product Definition of Done {#part-d}

<!-- FD §1 (20 points), §3.4, §4.1 Part D, §4.2 "Tests and history" and "Reproduction and safe access". -->

To fill: one or two summary lines: final test counts on the `v3.0` commit, UAT re-test result, open defects and blockers, DoD verdict. Source: D.1 to D.11. Fill: after the final release, `from v3.0`.

## D.1 Final build and test run {#d-1}

> To fill: the commands, the `v3.0` commit and readable output of the build and the full automated suites (server and browser) with passed, failed and skipped counts; every required test enabled. Source: a run on the `v3.0` commit (CI and local). Fill: after the final release, `from v3.0`.

## D.2 CI output for the final commit {#d-2}

> To fill: the CI runs on the release PR and the `v3.0` commit (`ci-docker.yml`, `ci-windows.yml`) with their run IDs, jobs and results, and the passed, failed and skipped counts of each test job. Source: GitHub Actions. Fill: after the final release, `from v3.0`.

## D.3 Two test excerpts {#d-3}

One domain rule and one access restriction passed on the `v3.0` commit `08c283f`, where the server suite ran 168 tests with 168 passed, 0 failed and 0 skipped ([deploy run 48810579290](https://github.com/phittayanan/habit-tracker/actions/runs/48810579290)).

**Domain rule: current and best streak (F-16, BR-13).** Source: `server/test/streak-rules.test.js` at `v3.0`, TC-41 (cases a and c shown).

```js
const goal = { startDate: '2026-11-01', endDate: '2026-11-30', dailyTarget: 30 };
const today = '2026-11-10';
const met = ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-05', '2026-11-06', '2026-11-08', '2026-11-09'];
const entries = [...met.map(entryDate => ({ entryDate, value: 30 })), { entryDate: '2026-11-04', value: 29.99 }];
// (a) nothing today: today does not end the run, so current is the run ending yesterday.
assert.deepEqual(computeStreaks(goal, entries, today), { current: 2, best: 3 });
// (c) 30 today meets the target, so today is counted.
assert.deepEqual(computeStreaks(goal, [...entries, { entryDate: today, value: 30 }], today), { current: 3, best: 3 });
```

```
✔ TC-41: current and best streak with today not met, below target and met; a miss yesterday (1.31208ms)
```

**Access restriction: goals and entries belong to Participants (F-10, BR-10).** Source: `server/test/privacy.test.js` at `v3.0`, TC-34. The setup creates two Participants, one Manager, one goal and one entry of Participant A.

```js
const before = await snapshot();                     // every goal and entry row
for (const [method, path, body] of calls) {          // GET and POST of goals and of A's entries
  const anon = await request(app)[method](path).send(body);
  assert.equal(anon.status, 401); assert.equal(anon.body.error.code, 'UNAUTHENTICATED');
  const mgr = await request(app)[method](path).set('Cookie', cookies.manager).send(body);
  assert.equal(mgr.status, 403); assert.equal(mgr.body.error.code, 'FORBIDDEN');
  assert.equal(JSON.stringify(mgr.body).includes(String(a.username)), false);
}
assert.equal(await snapshot(), before);              // nothing stored or changed
```

```
✔ TC-34: Manager 403 and anonymous 401 on every goal and entry endpoint, nothing stored (73.505247ms)
```

## D.4 Integration and system checks {#d-4}

> To fill: integration and system checks on the integrated product (Docker build, browser tests against the running app, post-deploy smoke test), and a note that every required test stays enabled with meaningful assertions (any skip explained). Source: CI and the deploy run on `v3.0`. Fill: after the final release, `from v3.0`.

## D.5 Independent UAT and re-tests {#d-5}

> To fill: the Lab 6 UAT cases reused where relevant (UAT-01 to UAT-04) and the re-test of journeys affected by later changes: tester (not a developer), case, expected and actual result, release ID. Source: `docs/labs/lab-06/uat-cases/`, the re-test rows in `docs/deliverable-2/status.md` and the "Results at `v2.1`" gaps of `docs/traceability.md`. Fill: after the final release, `from v3.0`.

## D.6 Defect register {#d-6}

Ten defects found in the product or its tests are fixed; nine were released in `v3.0` or earlier and the last one (#242, a test) is fixed after `v3.0`. No open defect is recorded. Read on 2026-12-12 from GitHub Issues and the Lab 6 records. Severity is shown only where it was recorded at triage.

| ID | Severity | Affected behaviour | Status | Fix version | Re-test (version, result) |
|---|---|---|---|---|---|
| [#74](https://github.com/phittayanan/habit-tracker/issues/74) | not recorded | Goal daily target could be below the template minimum (F-07) | Fixed | `v1.3` | TC-78 in the `v3.0` server run, passed |
| [#79](https://github.com/phittayanan/habit-tracker/issues/79) | not recorded | Each deploy overwrote edited demo templates (seed) | Fixed | `v1.3` | TC-76 in the `v3.0` server run, passed |
| [#126](https://github.com/phittayanan/habit-tracker/issues/126) | minor | NUL character in the login username returned 500 (F-01) | Fixed in [#128](https://github.com/phittayanan/habit-tracker/issues/128) | `v1.4` | partner tester on `v1.4`, PASS (2026-11-26) |
| [#127](https://github.com/phittayanan/habit-tracker/issues/127) | minor | NUL character in a template name or unit returned 500 (F-03, F-04) | Fixed | `v1.4` | partner tester on `v1.4`, PASS (2026-11-26) |
| [#192](https://github.com/phittayanan/habit-tracker/issues/192) | test defect | TC-07 could log in before the logout finished | Fixed | `v2.1` | TC-07 in the `v3.0` browser run, passed |
| [#211](https://github.com/phittayanan/habit-tracker/issues/211) | test defect | TC-36 failed on days 2 to 5 of a month | Fixed | `v3.0` | TC-36 in the `v3.0` browser run, passed |
| [#213](https://github.com/phittayanan/habit-tracker/issues/213) | test defect | TC-150 failed on the 2nd of a month | Fixed | `v3.0` | TC-150 in the `v3.0` browser run, passed |
| [#225](https://github.com/phittayanan/habit-tracker/issues/225) (OBS-1, UX-04) | not recorded | A refused-entry message stayed after the value was fixed (F-11, F-13) | Fixed | `v3.0` | TC-177 passed; deployed check J-4 passed |
| [#226](https://github.com/phittayanan/habit-tracker/issues/226) (UX-09) | not recorded | The side panel kept a day of another month (F-11) | Fixed | `v3.0` | TC-178 passed; deployed check UX-09 passed |
| [#242](https://github.com/phittayanan/habit-tracker/issues/242) | test defect | TC-158 and TC-159 (goal change) failed when a run crossed 00:00 Asia/Bangkok, because the fixture dates were set before midnight | Fixed in [#243](https://github.com/phittayanan/habit-tracker/pull/243), merged into `staging` on 2026-12-12; not in `v3.0` | after `v3.0` | seen once in [run 48830645866](https://github.com/phittayanan/habit-tracker/actions/runs/48830645866) (the second attempt passed); after the fix both tests pass with the clock set to 16:59:58Z and 16:59:45Z (PR #243) |

No blocker is open. Usability points that are not requirement failures are listed with the known limitations in D.11. Findings that this team reported about the partner's product are not defects of this product and are not listed. The deployed script check for OBS-1 stopped on a wrong expectation of the script; its captures show the message gone ([v3.0 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.0-release.md), section 4).

## D.7 Deployment through the pipeline {#d-7}

> To fill: the `deploy.yml` run that deployed `v3.0` (run ID, commit, revision) and the post-deployment checks with their results. Source: GitHub Actions deploy run; the `v3.0` release record. Fill: after the final release, `from v3.0`.

## D.8 Durable data after restart or redeploy {#d-8}

> To fill: evidence that saved data is retrieved after the expected restart or redeployment (data read before and after). Source: the `v3.0` release record (data compared across the release). Fill: after the final release, `from v3.0`.

## D.9 Reproducible setup summary {#d-9}

A fresh clone of `v3.0` ran with Docker Compose and accepted a sign-in after 48 seconds on Windows 11 with Docker 29.8.1, with generated seed passwords (TC-50, 2026-12-11; script-run, base images possibly already present). All data is synthetic, and no real password or secret is in this PDF or in Git.

| Item | Value |
|---|---|
| Stack | React and Vite client; Node.js, Express and Prisma server; PostgreSQL 16 |
| Prerequisite, Docker way | Docker running; ports 3000 and 5173 free |
| Prerequisite, native way | Node.js 22.16 or newer (the images use Node.js 24), npm, a local PostgreSQL 16 with two databases |
| Safe test accounts | `manager1`, `participant1`, `participant2`, created by the seed with passwords that you choose locally |

| Variable (`server/.env`) | Example value | Use |
|---|---|---|
| `DATABASE_URL` | `postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker` | application database |
| `TEST_DATABASE_URL` | `postgresql://YOUR_LOCAL_ROLE@localhost:5432/habit_tracker_test` | tests only; a separate disposable database |
| `PORT` | `3000` | server port |
| `NODE_ENV` | `development` | `production` makes the session cookie Secure |
| `SEED_MANAGER_PASSWORD` | `<set-a-private-manager-password>` | password of `manager1` |
| `SEED_PARTICIPANT_PASSWORD` | `<set-a-private-participant-password>` | password of both Participants |
| `SEED_DEMO_DATA` | `true` (optional) | adds three synthetic templates |

**Docker Compose** (from the repository root; database migration and seed run in the `migrate` service):

```sh
cp server/.env.example server/.env      # then set the two SEED_* passwords
docker compose up --build -d
docker compose ps -a                    # migrate must show Exited (0)
curl --fail http://localhost:3000/api/health
curl --fail http://localhost:3000/api/ready
```

Open `http://localhost:5173` (nginx) or `http://localhost:3000`. `docker compose down` stops the stack and keeps the data.

**Native build, run and test**:

| Step | Command | Folder |
|---|---|---|
| Install | `npm ci` | `client/`, then `server/` |
| Build | `npm run build` | `client/`, then `server/` |
| Generate, migrate, seed | `npm run prisma:generate`, `npm run prisma:migrate`, `npm run prisma:seed` | `server/` |
| Run | `npm start` | `server/` |
| Server tests | `npm test` (test database migrated, client built) | `server/` |
| Browser tests | `npx playwright install chromium`, then `npm test` | `client/`, after the server tests |

**Deployment**: a release PR from `staging` into `main`, approved by the other student, starts `.github/workflows/deploy.yml`: it runs the CI job again, builds and pushes the image, runs the migration job, updates the Cloud Run service and runs a smoke test. The commit is tagged only after the run and the running revision are checked. Rollback is the same workflow run by hand with an earlier image tag; it does not undo a migration. Source: `README.md`, `server/.env.example`, `docker-compose.yml`, `docs/labs/lab-05/deployment.md` sections 3, 6 and 7, [v3.0 record](https://github.com/phittayanan/habit-tracker/blob/staging/docs/final-delivery/v3.0-release.md) section 5.

## D.10 Product Definition of Done review {#d-10}

> To fill: each DoD item (required behaviour, tests, review and integration, independent acceptance, deployment, documents, configuration) with met / not met and the page of its evidence. Source: D.1 to D.9 and Parts A to C. Fill: after the final release, `from v3.0`.

## D.11 Known defects, limitations, technical debt and blockers {#d-11}

> To fill: the one known-limitations list of this PDF, plus technical debt (a design or implementation compromise, not an unfinished feature) and open defects, each with impact and next action; unresolved blockers stated plainly. Other parts refer here. Source: D.6, `docs/deliverable-2/readiness-and-plan.md` open items, the `v3.0` release record. Fill: after the final release, `from v3.0`.
