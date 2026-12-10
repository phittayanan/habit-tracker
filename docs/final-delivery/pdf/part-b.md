# Part B. Engineering process and team evidence {#part-b}

<!-- FD §1 (15 points), §3.2, §4.1 Part B, §4.2 "Tests and history". -->

To fill: one or two summary lines: number of releases, Issues and reviewed PRs across the three sprints, and that both students wrote and reviewed work. Source: B.1 and B.6. Fill: after the final release.

## B.1 Release and history table {#b-1}

Eight releases reached `main` before the final release, each through a release PR from `staging` that the other student approved; each tag is on the merge commit of its PR. Source: `git tag`, `gh pr list --base main --state merged` (read 2026-12-10). Times are Asia/Bangkok.

| Tag | Merged into `main` | Release PR (author / approver) | Commit | Sprint or lab | Main content |
|---|---|---|---|---|---|
| `v1.0` | 10 Nov 13:31 | #61 (phittayanan / projectnewy) | `64831f7` | Sprint 1 | Sprint 1 release: login and roles, templates, goals, daily entries, progress and privacy, template edit |
| `v1.1` | 13 Nov 21:07 | #84 (phittayanan / projectnewy) | `723efb0` | Lab 5 | First release deployed by the pipeline workflow (Issue #66) |
| `v1.2` | 13 Nov 23:14 | #89 (projectnewy / phittayanan) | `ed4527b` | Lab 5 | Release 2, documents only |
| `v1.3` | 14 Nov 01:17 | #96 (projectnewy / phittayanan) | `50f5605` | Lab 5 | Release 3: the seed keeps templates (#79), goal target above the minimum (#74) |
| `v1.4` | 26 Nov 17:57 | #135 (phittayanan / projectnewy) | `056ee5c` | Lab 6 | Corrected Sprint 1 release: NUL character in login and templates (#108) |
| `v1.5` | 27 Nov 15:57 | #147 (projectnewy / phittayanan) | `b8d5acb` | Lab 7 | Several entries per day with a day-total maximum (#141) |
| `v2.0` | 28 Nov 01:59 | #189 (projectnewy / phittayanan) | `f510619` | Sprint 2 | Template retire, goal change, entry edit and delete, month calendar with day colours and List, template kind |
| `v2.1` | 28 Nov 15:15 | #198 (projectnewy / phittayanan) | `9b09bfe` | Sprint 3 candidate | Stored reminder (F-17) on the Sprint 2 release |

> To fill: the `v3.0` row after the final release, `from v3.0`.

## B.2 Engineering chain over three sprints {#b-2}

In every sprint the contract PR was merged before its build's first test (the one exception is the F-04 update `14475ba`, which is inside build PR #54), each build ran on its own `feat/` or `fix/` branch from `staging`, the failing tests were committed before the code (B.4, with the exceptions named there), and the other student reviewed and approved the PR before it merged into `staging`. Every build except F-16 has reached `main` through a release PR (B.1); F-16 waits for the final release. Source: `docs/sprints/`, GitHub Issues and PRs, PR commit lists.

| Sprint | Contract (Issue, PR) | Build: Issue → branch → PR | Author / reviewer | Release |
|---|---|---|---|---|
| 1 | F-01, F-02 (Issue #30, PR #31) | #32 → `feat/32-habit-auth-build` → PR #34 | phittayanan / projectnewy | PR #61, `v1.0` |
| 1 | F-03, F-06 (Issue #30, PR #31) | #36 → `feat/36-habit-template-build` → PR #37 | phittayanan / projectnewy | PR #61, `v1.0` |
| 1 | F-07 (Issue #28, PR #29; revised Issue #38, PR #39) | #40 → `feat/40-habit-goal-build` → PR #41 | phittayanan / projectnewy | PR #61, `v1.0` |
| 1 | F-08 (Issue #28, PR #29; revised Issue #38, PR #39) | #42 → `feat/42-daily-entry` → PR #43 | projectnewy / phittayanan | PR #61, `v1.0` |
| 1 | F-09, F-10 (Issue #28, PR #29) | #44 → `feat/44-progress-privacy` → PR #51 | projectnewy / phittayanan | PR #61, `v1.0` |
| 1 | F-04 (Issue #30, PR #31; updated `14475ba` in PR #54) | #53 → `feat/53-habit-template-edit` → PR #54 | phittayanan / projectnewy | PR #61, `v1.0` |
| 2 | Lab 7 change (Issue #139, PR #143, projectnewy) | #140 → `feat/140-multiple-entries-per-day` → PR #146 | phittayanan / projectnewy | PR #147, `v1.5` |
| 2 | Template kind (PR #167, phittayanan) | #168 → `feat/168-template-kind` → PR #173 | projectnewy / phittayanan | PR #189, `v2.0` |
| 2 | F-14 (PR #171, projectnewy) | #153 → `feat/153-goal-change` → PR #176 | phittayanan / projectnewy | PR #189, `v2.0` |
| 2 | F-05 (PR #171) | #152 → `feat/152-template-retire` → PR #179 | projectnewy / phittayanan | PR #189, `v2.0` |
| 2 | F-11 (PR #167) | #155 → `feat/155-month-calendar` → PR #180 | phittayanan / projectnewy | PR #189, `v2.0` |
| 2 | F-13 (PR #171) | #154 → `feat/154-entry-edit-delete` → PR #184 | phittayanan / projectnewy | PR #189, `v2.0` |
| 2 | F-12, F-15 (PR #167) | #156 → `feat/156-calendar-colours-list` → PR #185 | projectnewy / phittayanan | PR #189, `v2.0` |
| 3 | F-17 (Issue #157, PR #174) | #158 → `feat/158-stored-reminder` → PR #183 | phittayanan / projectnewy | PR #198, `v2.1` |
| 3 | F-16 (Issue #157, PR #174; edge cases OP-16.4, `2ebfbf1`) | #205 → `feat/205-streaks` → PR #206 | phittayanan / projectnewy | merged into `staging` 2 Dec; final release |

> To fill: the Sprint 3 hardening Issues from #27 and the final release, after the final release.

## B.3 Justified contract changes {#b-3}

> To fill: the approved contract and scope changes with their reason and approving review; the full list is in the traceability appendix, page {{page:app-e}}. Source: "Approved Changes" in `docs/traceability.md`, contract revision histories. Fill: after the final release.

## B.4 TDD red and green evidence {#b-4}

For every feature and the Lab 7 change below, the new failing tests were committed and run before the code commit, and passed once the code was in. Each row gives the commits and their times (Asia/Bangkok), the red run, and the green run with the commit it ran on where the record names one; some green runs are on a later commit of the same PR, after review fixes. Exceptions: the F-08 browser tests have no red commit, and three F-16 exact-shape test edits are in the code commit. Source: PR commit lists, the implementation evidence files in `docs/`, `docs/labs/lab-07/implementation.md` and the PR descriptions named in the row.

<div class="tdd">

| Feature (Issue, PR) | Contract | Failing tests | Code | Red run before the code | Green run |
|---|---|---|---|---|---|
| F-01, F-02 login and roles (#32, PR #34) | `b99a6ca`, 7 Nov 04:32 (Issue #30) | `e4ce130`, 7 Nov 05:30 (API); `2c5f60d`, 06:52 (browser) | `88ce7eb`, 05:41; `30b0a53`, 06:53 | server exit 1, the two test files could not import the absent modules, 0 passed; browser TC-65 1 of 1 failed (no `/login` page) | on `88ce7eb`: server 15 of 15 (`docs/auth-implementation-evidence.md`) |
| F-03, F-06 templates (#36, PR #37) | `06e536b`, 7 Nov 04:32 (Issue #30) | `a19f025`, 8 Nov 02:34 | `5435e89`, 02:46 | server 30 tests, 8 failed (the new template tests); browser 8 failed, 12 passed | on `5435e89`: server 31 of 31; browser 20 passed (`docs/template-implementation-evidence.md`) |
| F-07 goals (#40, PR #41) | `db9efae`, 7 Nov 04:00 (Issue #28); revised `f2114c4`, 8 Nov 17:54 (Issue #38) | `35d82b4`, 8 Nov 23:24 | `f22e151`, 23:31 | server 39 tests, 8 failed; browser 6 of 6 goal cases failed (no screens) | on `370066f`: server 41 of 41; browser 26 of 26 (`docs/goal-implementation-evidence.md`) |
| F-08 daily entry (#42, PR #43) | `db9efae`; revised `f2114c4` | `d43f160`, 9 Nov 01:01 | `7d2979b`, 01:04 | the 11 new server tests: 0 passed, 11 failed (rule module and `Entry` model absent); the browser tests have no red commit | server 55 of 55; browser 30 passed, 2 failed (the keyboard goals test, later Issue #62); tested commit not named in the record (`docs/entry-implementation-evidence.md`) |
| F-09, F-10 progress and privacy (#44, PR #51) | `db9efae` | `af813de`, 10 Nov 00:26 | `df8f61b`, 00:28 | server 10 reported, 6 failed; the 4 that passed are access rules the F-07 and F-08 endpoints already enforced; browser 6 failed | server 70 of 70; tested commit not named in the record (`docs/progress-privacy-implementation-evidence.md`) |
| F-04 template edit (#53, PR #54) | `06e536b`; updated `14475ba`, 10 Nov 02:00 | `e4fe33d`, 10 Nov 02:03 | `3d1ccbb`, 02:04 | server 9 failed (TC-08, TC-12, TC-13 and its two races, TC-71, TC-72 ×2, TC-18); browser edit-page tests failed at both widths | on `3d1ccbb`: server 79 of 79; browser 44 passed (`docs/template-edit-implementation-evidence.md`) |
| Template kind (#168, PR #173) | `9987722`, 27 Nov 17:49 (PR #167) | `70a16af`, 27 Nov 20:29 | `ed1094a`, 20:29 | server 5 of 5 new tests failed; browser 6 failed | server 104 of 104; browser 56 passed; tested commit not named in the record (`docs/template-kind-implementation-evidence.md`) |
| F-14 goal change (#153, PR #176) | `d9f2d25`, 27 Nov 18:38 (PR #171) | `76b4141`, 20:15 | `2db2717`, 20:19 | 8 of 14 new server tests failed; TC-158, TC-159 failed on the old page | on `32316c0`: server 113 of 113; browser 62 passed (PR #176 description) |
| F-05 retire (#152, PR #179) | `d9f2d25` | `c37ccb9`, 22:00 | `39a4f38`, 22:03 | server 10 of 10 new tests failed; browser 8 failed (no Retire button) | on `39a4f38`: server 123 of 123; browser 68 passed (`docs/template-retire-implementation-evidence.md`) |
| F-11 calendar (#155, PR #180) | `9987722` | `91a930e`, 21:58 | `ffc88f0`, 22:03 | server 6 of 6 new tests failed; browser 70 failed, 12 passed, 4 skipped | on `3d31bb1`: server 118 of 118; browser 83 passed, 5 skipped, 2 failed (TC-73 on a non-standard port), then TC-73 2 of 2 on the standard port (`docs/calendar-implementation-evidence.md`) |
| F-13 entry edit and delete (#154, PR #184) | `d9f2d25` | `0243a87`, 23:25 (API); `61fa4d2`, 23:33 (browser) | `536cb9e`, 23:26; `7dbd9c2`, 23:33 | API 6 of 7 failed; browser TC-149 to TC-151, 6 of 6 failed | API on `536cb9e`: 7 of 7; browser on `7dbd9c2`: 6 of 6; the steps added after the independent check, 6 of 6 on `f148941` (PR #184 description) |
| F-12, F-15 colours and List (#156, PR #185) | `9987722` | `c9f4a68`, 23:47 (server); `3fb2076`, 28 Nov 00:00 (browser) | `4395185`, 28 Nov 00:06 | server 132 tests, 4 failed; browser 19 failed, 23 passed, 6 skipped | on `51d4ca7`: server 151 of 151; browser 120 passed, 6 skipped (`docs/colours-list-implementation-evidence.md`) |
| Lab 7: several entries per day, day-total maximum (#140, PR #146) | PR #143 (Issue #139), merged 27 Nov 12:38; `2c78509`, 12:51 | `761d87e`, 27 Nov 12:54 | `bbf12a2`, 12:59 | server 99 tests, 84 passed, 15 failed; browser 6 failed, 44 passed | first on `bbf12a2`, kept output on `f8736c9`: server 99 of 99; browser 50 passed (`docs/labs/lab-07/implementation.md`); re-run on Windows by projectnewy in the PR #146 review |
| F-17 stored reminder (#158, PR #183) | PR #174 (Issue #157), merged 27 Nov 21:25; `91dc6da`, 21:46 | `e4a43e6`, 27 Nov 21:49 | `58b496e`, 21:52 | the reminder and goal server tests: 23, 10 failed; browser 6 failed (no reminder controls) | on `b35e654`: server 138 of 138 (PR #183 description) |
| F-16 streaks (#205, PR #206) | PR #174; edge cases `2ebfbf1`, 30 Nov 16:21 | `6a0e889`, 30 Nov 16:42 | `cf4b4e2`, 16:46 | server: rule module missing, `GET /api/goals/:id` 404, `currentStreak` undefined; browser 8 failed | on `cf4b4e2`: server 168 of 168; browser 134 passed, 6 skipped (PR #206 description). Three exact-shape test edits are in the code commit, so they have no red run |

</div>

Sprint 2 rows are the same evidence as D2 B.2; all those tests pass again in the CI runs of release PRs #189 (head `175bbbc`) and #198 (head `d5f968b`), whose trees are the same as `v2.0` (`f510619`) and `v2.1` (`9b09bfe`).

> To fill: any fix after D2 with a red and green run, and the `v3.0` re-run, after the final release.

## B.5 Two Issue and PR chains from different sprints {#b-5}

One chain from Sprint 1 and one from Sprint 2, with the authors swapped, so each student is shown writing and reviewing. In both the first review asked for changes and the approval came only after the fixes. Source: GitHub Issues, PRs and reviews (read 2026-12-10).

| | Chain 1 (Sprint 1): F-08 daily entry | Chain 2 (Sprint 2): Lab 7, several entries per day |
|---|---|---|
| Contract | F-07 to F-10 contracts, Issue #28 (`db9efae`), revised in Issue #38 (`f2114c4`) | Issue #139, PR #143 (author projectnewy), merged 27 Nov 12:38 |
| Build Issue and branch | #42, `feat/42-daily-entry` | #140, `feat/140-multiple-entries-per-day` |
| PR and author | PR #43, projectnewy | PR #146, phittayanan |
| Review | phittayanan: changes requested 9 Nov 06:28, approved 10 Nov 00:03 | projectnewy: changes requested 27 Nov 13:33 (review of `a3ea23a`), approved 13:51 (re-check of `d30cf8c`) |
| What the review found | The reviewer ran both suites, confirmed the red commit gives 0 of 11, and sent ten same-day requests at once (one stored row). Two gaps found by changing the code: moving the input check above the ownership check still passed every test, and the browser date test could not tell the Bangkok date from the browser's local date. The author added a TC-56 case and a fixed browser clock in TC-27; the re-review saw both new tests fail on the changed code, then approved | The reviewer re-ran red on `761d87e` and green on Windows. Blocking finding: TC-89 ran the Prisma CLI with `execFile`, which fails on Windows (`spawn ENOENT`), so `npm test` could not pass there. The author ran the CLI through Node (`f8736c9`) and kept the red and green output (`d30cf8c`); the re-check saw server 99 of 99 on Windows and TC-89 failing on the old code as intended, then approved |
| Merge into `staging` | `a5a9266`, 10 Nov 00:08, merged by phittayanan | `83ab8a2`, 27 Nov 13:52, merged by projectnewy |
| Release on `main` | Release PR #61, `64831f7`, tag `v1.0` | Release PR #147, `b8d5acb`, tag `v1.5`; also in `v2.0` |

## B.6 Contribution table {#b-6}

> To fill: the one contribution table of this PDF: per student, the Issues owned, PRs written, PRs reviewed and main areas, across the three sprints. Other parts refer here. Source: `gh pr list --state merged` and reviews. Fill: after the final release.

## B.7 AI-use declaration {#b-7}

> To fill: the one brief AI-use declaration of this PDF: tools and models, what the AI did, what the students checked or changed. Other parts refer here. Source: `docs/ai-use.md`. Fill: after the final release (covers all work up to the submission).
