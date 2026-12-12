# Part B. Engineering process and team evidence {#part-b}

<!-- FD §1 (15 points), §3.2, §4.1 Part B, §4.2 "Tests and history". -->

Ten releases reached `main`, the last `v3.1`, through 119 merged PRs; the other student approved every one of them before it merged. Both students wrote, built and reviewed in every sprint: phittayanan wrote 67 of the PRs and projectnewy 52, and each approved the other's (B.6). Source: B.1 and B.6.

## B.1 Release and history table {#b-1}

Each release went through a release PR from `staging` that the other student approved; each tag is on the merge commit of its PR. Source: `git tag`, `gh pr list --base main --state merged` (read 2026-12-10; `v3.0` read 2026-12-11; `v3.1` read 2026-12-12). Times are Asia/Bangkok.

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
| `v3.0` | 11 Dec 22:10 | #232 (projectnewy / phittayanan) | `08c283f` | Sprint 3 | Streaks (F-16); a refused-entry message goes on a change (#225); the panel follows the shown month (#226); browser test date fixes (#211, #213) |
| `v3.1` | 12 Dec 03:13 | #241 (phittayanan / projectnewy) | `1a49afc` | Sprint 3, final (submitted) | Calm visual style for all screens (#233); whole words in the Manager's template list, one-line Retire and button roles (#247); TC-158 and TC-159 on one Bangkok day across midnight (#242) |

## B.2 Engineering chain over three sprints {#b-2}

In all three sprints the contract, or its change, was committed before the build's first test: most contracts merged in their own PR first, and the rows that say "in the same PR" or "inside build PR" committed the change in the build PR before its tests. Each build ran on its own branch from `staging`, the other student approved every build PR before it merged, and each build shipped in the release shown, whose release PR is in B.1. Source: `docs/sprints/`, GitHub Issues and PRs, PR commit lists.

| Sprint (release) | Contract (Issue, PR) | Build: Issue → branch → PR | Author / reviewer |
|---|---|---|---|
| 1 (`v1.0`) | F-01, F-02 (Issue #30, PR #31) | #32 → `feat/32-habit-auth-build` → PR #34 | phittayanan / projectnewy |
| 1 (`v1.0`) | F-03, F-06 (Issue #30, PR #31) | #36 → `feat/36-habit-template-build` → PR #37 | phittayanan / projectnewy |
| 1 (`v1.0`) | F-07 (Issue #28, PR #29; revised Issue #38, PR #39) | #40 → `feat/40-habit-goal-build` → PR #41 | phittayanan / projectnewy |
| 1 (`v1.0`) | F-08 (Issue #28, PR #29; revised Issue #38, PR #39) | #42 → `feat/42-daily-entry` → PR #43 | projectnewy / phittayanan |
| 1 (`v1.0`) | F-09, F-10 (Issue #28, PR #29) | #44 → `feat/44-progress-privacy` → PR #51 | projectnewy / phittayanan |
| 1 (`v1.0`) | F-04 (Issue #30, PR #31; the update `14475ba` is inside build PR #54) | #53 → `feat/53-habit-template-edit` → PR #54 | phittayanan / projectnewy |
| 2 (`v1.5`) | Lab 7 change (Issue #139, PR #143, projectnewy) | #140 → `feat/140-multiple-entries-per-day` → PR #146 | phittayanan / projectnewy |
| 2 (`v2.0`) | Template kind (PR #167, phittayanan) | #168 → `feat/168-template-kind` → PR #173 | projectnewy / phittayanan |
| 2 (`v2.0`) | F-14 (PR #171, projectnewy) | #153 → `feat/153-goal-change` → PR #176 | phittayanan / projectnewy |
| 2 (`v2.0`) | F-05 (PR #171) | #152 → `feat/152-template-retire` → PR #179 | projectnewy / phittayanan |
| 2 (`v2.0`) | F-11 (PR #167) | #155 → `feat/155-month-calendar` → PR #180 | phittayanan / projectnewy |
| 2 (`v2.0`) | F-13 (PR #171) | #154 → `feat/154-entry-edit-delete` → PR #184 | phittayanan / projectnewy |
| 2 (`v2.0`) | F-12, F-15 (PR #167) | #156 → `feat/156-calendar-colours-list` → PR #185 | projectnewy / phittayanan |
| 3 (`v2.1`) | F-17 (Issue #157, PR #174) | #158 → `feat/158-stored-reminder` → PR #183 | phittayanan / projectnewy |
| 3 (`v3.0`) | F-16 (Issue #157, PR #174; edge cases OP-16.4, `2ebfbf1`) | #205 → `feat/205-streaks` → PR #206 | phittayanan / projectnewy |
| 3 (`v3.0`) | TC-36 date fix (F-11 contract, `926b280` in the same PR) | #211 → `fix/211-tc36-month-helper` → PR #212 | phittayanan / projectnewy |
| 3 (`v3.0`) | TC-150 date fix and test clock (ADR 0108, in the same PR) | #213 → `fix/213-tc150-month-helper` → PR #214 | phittayanan / projectnewy |
| 3 (`v3.0`) | Hardening (#27), UX-04: ADR 0110, `f4ada0e` in the same PR | #225 → `fix/225-clear-rejected-message` → PR #227 | projectnewy / phittayanan |
| 3 (`v3.0`) | Hardening (#27), UX-09: ADR 0111, `e48fc2e` in the same PR | #226 → `fix/226-panel-follows-month` → PR #228 | projectnewy / phittayanan |
| 3 (`v3.0`) | `v3.0` release: sync of `main` into `staging` | #229 → `chore/229-sync-main` → PR #231 | projectnewy / phittayanan |
| 3 (`v3.1`) | Calm visual style (ADR 0112, `6a00f22` in the same PR) | #233 → `feat/233-calm-visual-style` → PR #237 | phittayanan / projectnewy |
| 3 (`v3.1`) | TC-158 and TC-159 across midnight (tests only) | #242 → `fix/242-goal-change-midnight` → PR #243 | projectnewy / phittayanan |
| 3 (`v3.1`) | Screen review of the `v3.1` candidate: ADR 0113, `4822066` in the same PR | #247 → `fix/247-ui-blockers` → PR #248 | phittayanan / projectnewy |
| 3 (`v3.1`) | Final release: sync of `main` into `staging` | #244 → `chore/244-sync-main` → PR #245 | projectnewy / phittayanan |

## B.3 Justified contract changes {#b-3}

Twenty-one contract and scope changes were approved after the baseline, each approved by the other student in a review or in #talk; none removed a requirement. The full list with every approving review is in Appendix E, page {{page:app-e}}; this table groups them by reason. Source: "Approved Changes" in `docs/traceability.md` and the ADRs named.

| Reason | Changes | Example | Approved in |
|---|---|---|---|
| Sprint plan: Sprint 1 is the handout slice | 5 (7 Nov) | FR-08 retire and FR-15, FR-16 calendar move to Sprint 2; FR-23 added; no separate summary feature | reviews of PR #21, #23, #26 by both students |
| A defect or a gap found after a release | 3 | A NUL character in a login name or template name gave 500; now 401 or 400 (partner findings #126, #127); the seed no longer overwrites a Manager's template edit on each release (ADR 0053); a goal target must be above the template minimum (ADR 0054) | PR #129, #132, #92, #95 reviews |
| A lab task changed a rule | 1 | Lab 7: several entries per day with a day-total maximum; progress judges the day total (BR-04, BR-07, ADR 0061) | review of PR #143 |
| Detail decided while writing the Sprint 2 and Sprint 3 contracts or building them | 8 (27 Nov) | Template kind Count or Time (ADR 0064); goal versions in a new table (ADR 0075); one removable reminder per goal (ADR 0086); ask before discarding an unsaved edit (ADR 0101) | reviews of PR #167, #171, #174, #176, #180, #183, #184, #185 |
| Usability check on `v2.0` (Issue #27) | 2 (11 Dec) | A refused-entry message goes away on a change (UX-04, ADR 0110); the desktop panel follows the shown month (UX-09, ADR 0111) | agreed in #talk; reviews of PR #227, #228 |
| Look and screen review before `v3.1` | 2 (11 and 12 Dec) | A calm visual style for all screens (ADR 0112); whole words in the template list, one-line Retire, Save as the main button and Cancel as a secondary one (ADR 0113) | ADR 0112 agreed by projectnewy in #talk, review of PR #237; ADR 0113 chosen by both in #talk, review of PR #248 |

## B.4 TDD red and green evidence {#b-4}

In every row of the record the red run failed before the code and the tests passed once the code was in. The new tests were committed before the code, except in the two fixes after Deliverable 2 (#225, #226): there the test and the fix are one commit, and the red run is that test on the commit before. Where some new tests already passed or a step has no red commit, the cell says so. The sample below is one feature per sprint and one fix after Deliverable 2; all 21 rows are in Appendix G, page {{page:app-g}}. Times are Asia/Bangkok. Source: PR commit lists; for the red and green runs, the feature's `docs/*-implementation-evidence.md` file, `docs/labs/lab-07/implementation.md` for Lab 7, or the PR description where a row names one.

<div class="tdd">

| Feature or fix (Issue, PR) | Contract or spec | Failing tests | Code | Red run before the code | Green run |
|---|---|---|---|---|---|
| F-01, F-02 login and roles (#32, PR #34) | `b99a6ca`, 7 Nov 04:32 (Issue #30) | `e4ce130`, 7 Nov 05:30 (API); `2c5f60d`, 06:52 (browser) | `88ce7eb`, 05:41; `30b0a53`, 06:53 | server exit 1, the two test files could not import the absent modules, 0 passed; browser TC-65 1 of 1 failed (no `/login` page) | on `88ce7eb`: server 15 of 15 |
| F-14 goal change (#153, PR #176) | `d9f2d25`, 27 Nov 18:38 (PR #171) | `76b4141`, 20:15 | `2db2717`, 20:19 | 8 of 14 new server tests failed; TC-158, TC-159 failed on the old page | on `32316c0`: server 113 of 113; browser 62 passed (PR #176) |
| F-16 streaks (#205, PR #206) | PR #174; edge cases `2ebfbf1`, 30 Nov 16:21 | `6a0e889`, 30 Nov 16:42 | `cf4b4e2`, 16:46 | server: rule module missing, `GET /api/goals/:id` 404, `currentStreak` undefined; browser 8 failed | on `cf4b4e2`: server 168 of 168; browser 134 passed, 6 skipped (PR #206). Three exact-shape test edits are in the code commit, so they have no red run |
| UX-04 message stays (#225, PR #227) | ADR 0110 `f4ada0e`, 11 Dec 02:49 | TC-177, in the fix commit `b611bae` | `b611bae`, 02:49 | on `f4ada0e` with the test of `b611bae`: TC-177 2 failed at both widths (`Expected: 0`, `Received: 1`, the message still shown after the value changed; re-run 12 Dec) | on `b611bae`: TC-177 2 passed (12 Dec); browser 136 passed, 6 skipped (PR #227) |

</div>

The Sprint 2 rows of Appendix G are the same evidence as D2 B.2; all those tests pass again in the CI runs of release PRs #189 (head `175bbbc`) and #198 (head `d5f968b`), whose trees are the same as `v2.0` (`f510619`) and `v2.1` (`9b09bfe`).

After D2, four fixes and two screen changes were built with a red run; the fifth fix, #242, changed only tests (TC-158 and TC-159 across midnight), so it has no red run. The two test fixes have the failing test or run before the fix. The two app fixes (#225, #226) put the new test and the code in one commit, so their red run was re-done for this PDF on 12 Dec: the fix commit's test file fails on the fix's parent commit and passes on the fix commit (command and output: `docs/final-delivery/evidence/tdd-red-green-225-226.txt`). The two screen changes (#233, #247) committed the spec, then the failing tests, then the code.

**`v3.1` re-run:** every test in the full tables passes again in the CI of release PR #241 (head `1151a6b`, the same tree as `v3.1`): server 168 of 168 on Linux and on Windows, browser 148 passed, 12 skipped at the other width (runs 48863474825 and 48863474830; C.1, page {{page:c-1}}).

## B.5 Two Issue and PR chains from different sprints {#b-5}

One chain from Sprint 1 and one from Sprint 2, with the authors swapped, so each student is shown writing and reviewing. In both the first review asked for changes and the approval came only after the fixes. Source: GitHub Issues, PRs and reviews (chain 1 read 2026-12-10, chain 2 read 2026-12-12).

| | Chain 1 (Sprint 1): F-08 daily entry | Chain 2 (Sprint 2): F-14 goal change |
|---|---|---|
| Contract | F-07 to F-10 contracts, Issue #28 (`db9efae`), revised in Issue #38 (`f2114c4`) | Issue #150, PR #171 (author projectnewy), merged 27 Nov 19:44 (`fab8fb8`) |
| Build Issue and branch | #42, `feat/42-daily-entry` | #153, `feat/153-goal-change` |
| PR and author | PR #43, projectnewy | PR #176, phittayanan |
| Review | phittayanan: changes requested 9 Nov 06:28, approved 10 Nov 00:03 | projectnewy: changes requested 27 Nov 20:39 (review of `136c4b3`), approved 21:14 (re-check of `56e8ea5`) |
| What the review found | Two gaps, found by changing the code: moving the input check above the ownership check still passed every test, and the browser date test could not tell the Bangkok date from the browser's local date. The author added a TC-56 case and a fixed browser clock in TC-27; the re-review saw both new tests fail on the changed code, then approved | Blocking: the Time part of F-14 (a Time target changes only in whole minutes, with the "= 7 h" hint; TC-154 (d)) was not built. Also, ADR 0086 and 0087 clashed with the numbers of PR #174. The author renumbered them to ADR 0092 and 0093 (`67a8050`), committed the failing TC-154 (d) and TC-158 Time tests (`b130677`), then the fix (`c40b15e`, `32316c0`). The re-check ran server 113 of 113 and browser 62 passed on Windows, then approved |
| Merge into `staging` | `a5a9266`, 10 Nov 00:08, merged by phittayanan | `a8a047c`, 27 Nov 21:14, merged by projectnewy |
| Release on `main` | Release PR #61, merged 10 Nov 13:31, `64831f7`; tag `v1.0`, 10 Nov 13:35 | Release PR #189, merged 28 Nov 01:59, `f510619`; tag `v2.0`, 28 Nov 03:12 |

## B.6 Contribution table {#b-6}

Each student owned about half of the Issues, wrote PRs in every sprint, and approved every PR of the other; no PR merged without the other student's approval. Source: `gh pr list --state merged` with reviews and `gh issue list --state all` with assignees, counted as of tag `v3.1` (12 Dec 2026 03:41, Asia/Bangkok): 119 merged PRs and 126 Issues. Twelve Issues have no assignee, and twelve are assigned to both students (the Deliverable 1 work #3 to #8, #11, #12; the Sprint 1 build and release #9, #10; and two team-process Issues #15, #17), so they count in both columns.

| | phittayanan | projectnewy |
|---|---|---|
| Issues assigned (closed by the tag); 12 shared | 68 (65) | 58 (55) |
| PRs written and merged (release PRs) | 67 (4: `v1.0`, `v1.1`, `v1.4`, `v3.1`) | 52 (6: `v1.2`, `v1.3`, `v1.5`, `v2.0`, `v2.1`, `v3.0`) |
| PRs of the other student approved | 52 | 67 |
| PRs of the other student where this student asked for changes | 18 | 20 |
| Builds | F-01, F-02, F-03, F-06, F-07, F-04, F-11, F-13, F-14, F-16, F-17; Lab 7 entries; test fixes #211, #213; calm style #233; screen fixes #247 | F-08, F-09, F-10, F-05, F-12, F-15, template kind; fixes #225, #226; test fix #242 |
| Pipeline and documents | Docker (#49), deploy workflow (#80), Windows CI (#164); Deliverable 2 PDF (#161); this PDF (#209, #215, #238) | CI PR checks (#50); release records and checks (#199, #230, #250); Deliverable 2 Part A (#159) |

## B.7 AI-use declaration {#b-7}

Both students worked with AI agents throughout; the AI tasks are recorded with the human check that followed each. Source: `docs/ai-use.md` (132 rows, before ADR 0109) and the per-Issue files in `docs/ai-use/` (ADR 0109), read 2026-12-11.

| Item | Declaration |
|---|---|
| Tools and models | Claude Code with Claude Opus 5.5 and Claude Sonnet 5.5 (most work); Codex (gpt-6.1-sol) for Issues #32 and #40; Cursor (Grok 4.7) for Issue #36 |
| What the AI did | Drafted contracts, ADRs and documents from the students' decisions; wrote failing tests, then code; ran the test suites, builds and post-deployment checks by script; drafted review text, marked "AI-assisted" (ADR 0055); ran an independent check by two fresh subagents before each review request; moved the board cards |
| What the students did | Made every product and design decision (each in an ADR); approved and merged every PR, each review naming a specific check or finding; typed the passwords and took the database backups; recorded in each row what they read, ran or changed after the AI's work |
| Limits | An AI draft is not an approval; a row whose human check is still open says so |
