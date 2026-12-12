## Appendix G. Red-before-green record (full B.4 tables) {#app-g}

These are the full tables of B.4 (page {{page:b-4}}), with every row unchanged. Times are Asia/Bangkok.

<div class="tdd">

| Feature (Issue, PR) | Contract | Failing tests | Code | Red run before the code | Green run |
|---|---|---|---|---|---|
| F-01, F-02 login and roles (#32, PR #34) | `b99a6ca`, 7 Nov 04:32 (Issue #30) | `e4ce130`, 7 Nov 05:30 (API); `2c5f60d`, 06:52 (browser) | `88ce7eb`, 05:41; `30b0a53`, 06:53 | server exit 1, the two test files could not import the absent modules, 0 passed; browser TC-65 1 of 1 failed (no `/login` page) | on `88ce7eb`: server 15 of 15 |
| F-03, F-06 templates (#36, PR #37) | `06e536b`, 7 Nov 04:32 (Issue #30) | `a19f025`, 8 Nov 02:34 | `5435e89`, 02:46 | server 30 tests, 8 failed (the new template tests); browser 8 failed, 12 passed | on `5435e89`: server 31 of 31; browser 20 passed |
| F-07 goals (#40, PR #41) | `db9efae`, 7 Nov 04:00 (Issue #28); revised `f2114c4`, 8 Nov 17:54 (Issue #38) | `35d82b4`, 8 Nov 23:24 | `f22e151`, 23:31 | server 39 tests, 8 failed; the new migration test already passed; browser 6 of 6 goal cases failed (no screens) | on `370066f`: server 41 of 41; browser 26 of 26 |
| F-08 daily entry (#42, PR #43) | `db9efae`; revised `f2114c4` | `d43f160`, 9 Nov 01:01 | `7d2979b`, 01:04 | the 11 new server tests: 0 passed, 11 failed (rule module and `Entry` model absent); the browser tests have no red commit | server 55 of 55; browser 30 passed, 2 failed (the keyboard goals test, later Issue #62)*. First CI run with these tests, run 43182441826 on `328d931` (12 Nov): server 82 of 82, browser 44 passed, 0 failed |
| F-09, F-10 progress and privacy (#44, PR #51) | `db9efae` | `af813de`, 10 Nov 00:26 | `df8f61b`, 00:28 | server 10 reported, 6 failed; the 4 that passed are access rules the F-07 and F-08 endpoints already enforced; browser 6 failed | server 70 of 70; browser 36 passed, 2 failed (the keyboard goals test, as in F-08)*. CI run 43182441826 on `328d931` (12 Nov): server 82 of 82, browser 44 passed, 0 failed |
| F-04 template edit (#53, PR #54) | `06e536b`; updated `14475ba`, 10 Nov 02:00 | `e4fe33d`, 10 Nov 02:03 | `3d1ccbb`, 02:04 | server 9 failed (TC-08, TC-12, TC-13 and its two races, TC-71, TC-72 ×2, TC-18), and 1 new test passed (a foreign `Origin` gets 403, already checked since F-01); browser edit-page tests failed at both widths | on `3d1ccbb`: server 79 of 79; browser 44 passed |
| Template kind (#168, PR #173) | `9987722`, 27 Nov 17:49 (PR #167) | `70a16af`, 27 Nov 20:29 | `ed1094a`, 20:29 | server 5 of 5 new tests failed; browser 6 failed | CI run 46008848157 on `cf93cfa`, the head of PR #173 (27 Nov): server 104 of 104; browser 56 passed |
| F-14 goal change (#153, PR #176) | `d9f2d25`, 27 Nov 18:38 (PR #171) | `76b4141`, 20:15 | `2db2717`, 20:19 | 8 of 14 new server tests failed; TC-158, TC-159 failed on the old page | on `32316c0`: server 113 of 113; browser 62 passed (PR #176) |
| F-05 retire (#152, PR #179) | `d9f2d25` | `c37ccb9`, 22:00 | `39a4f38`, 22:03 | server 10 of 10 new tests failed; browser 8 failed (no Retire button) | on `39a4f38`: server 123 of 123; browser 68 passed |
| F-11 calendar (#155, PR #180) | `9987722` | `91a930e`, 21:58 | `ffc88f0`, 22:03 | server 6 of 6 new tests failed; browser 70 failed, 12 passed, 4 skipped | on `3d31bb1`: server 118 of 118; browser 83 passed, 5 skipped, 2 failed (TC-73 on a non-standard port), then TC-73 2 of 2 on the standard port |
| F-13 entry edit and delete (#154, PR #184) | `d9f2d25` | `0243a87`, 23:25 (API); `61fa4d2`, 23:33 (browser) | `536cb9e`, 23:26; `7dbd9c2`, 23:33 | API 6 of 7 failed; browser TC-149 to TC-151, 6 of 6 failed | API on `536cb9e`: 7 of 7; browser on `7dbd9c2`: 6 of 6; the steps added after the independent check, 6 of 6 on `f148941` (PR #184) |
| F-12, F-15 colours and List (#156, PR #185) | `9987722` | `c9f4a68`, 23:47 (server); `3fb2076`, 28 Nov 00:00 (browser) | `4395185`, 28 Nov 00:06 | server 132 tests, 4 failed; browser 19 failed, 23 passed, 6 skipped | on `51d4ca7`: server 151 of 151; browser 120 passed, 6 skipped |
| Lab 7: several entries per day, day-total maximum (#140, PR #146) | PR #143 (Issue #139), merged 27 Nov 12:38; `2c78509`, 12:51 | `761d87e`, 27 Nov 12:54 | `bbf12a2`, 12:59 | server 99 tests, 84 passed, 15 failed; browser 6 failed, 44 passed | first on `bbf12a2`, kept output on `f8736c9`: server 99 of 99; browser 50 passed; re-run on Windows by projectnewy in the PR #146 review |
| F-17 stored reminder (#158, PR #183) | PR #174 (Issue #157), merged 27 Nov 21:25; `91dc6da`, 21:46 | `e4a43e6`, 27 Nov 21:49 | `58b496e`, 21:52 | the reminder and goal server tests: 23, 10 failed; browser 6 failed (no reminder controls) | on `b35e654`: server 138 of 138 (PR #183) |
| F-16 streaks (#205, PR #206) | PR #174; edge cases `2ebfbf1`, 30 Nov 16:21 | `6a0e889`, 30 Nov 16:42 | `cf4b4e2`, 16:46 | server: rule module missing, `GET /api/goals/:id` 404, `currentStreak` undefined; browser 8 failed | on `cf4b4e2`: server 168 of 168; browser 134 passed, 6 skipped (PR #206). Three exact-shape test edits are in the code commit, so they have no red run |

</div>

\* The local record does not name the tested commit; the CI run named after it in the same cell does. CI started on 12 Nov (Issue #50), so Sprint 1 PRs before that have no CI run of their own.

<div class="tdd">

| Fix (Issue, PR) | Spec | Failing test | Fix | Red run before the fix | Green run |
|---|---|---|---|---|---|
| TC-36 on days 2 to 5 of a month (#211, PR #212) | `926b280`, 9 Dec 00:04 | `9ca5072`, 00:05 | `9babf64`, 00:07 | on `9ca5072`: TC-36 1 failed at 1280 px (`August 2026` shown, `December 2026` expected) | on `9babf64`: browser 134 passed, 6 skipped |
| TC-150 on the 2nd of a month (#213, PR #214) | `55cca16`, 9 Dec 01:09 | the fix is in the test itself | `0b655a9`, 01:14 | `staging`'s TC-150 with the test clock on 2 Jan 2027 (ADR 0108): 1 failed, time-out | same command: 2 passed; on `611f4d9`: server 168 of 168, browser 134 passed, 6 skipped |
| UX-04 message stays (#225, PR #227) | ADR 0110 `f4ada0e`, 11 Dec 02:49 | TC-177, in the fix commit `b611bae` | `b611bae`, 02:49 | on `f4ada0e` with the test of `b611bae`: TC-177 2 failed at both widths (`Expected: 0`, `Received: 1`, the message still shown after the value changed; re-run 12 Dec) | on `b611bae`: TC-177 2 passed (12 Dec); browser 136 passed, 6 skipped (PR #227) |
| UX-09 panel keeps the day (#226, PR #228) | ADR 0111 `e48fc2e`, 11 Dec 02:54 | TC-178, in the fix commit `f13a47e` | `f13a47e`, 02:54 | on `e48fc2e` with the test of `f13a47e`: TC-178 1 failed at 1280 px (`Expected: 0`, `Received: 1`, the panel of 12 December still shown in another month; re-run 12 Dec); skipped at 375 px, a desktop-only test | on `f13a47e`: TC-178 1 passed (12 Dec); browser 135 passed, 7 skipped (PR #228) |
| Calm visual style (#233, PR #237) | ADR 0112 and AC-11.14 to AC-11.16 `6a00f22`, 11 Dec 22:20 | `061f600`, 22:28 | `67b15fa`, 22:51 | on `061f600`: TC-179 failed at 375 px (menu 748 px above the bottom), TC-180 at 1280 px (progress not a ring), TC-181 at 375 px (no slide-up); after the review a failing TC-179 step at 600 px, `42d6b0c`, before the fix `5534565` | CI run 48830645866 on `bebab18`: server 168 of 168; browser 141 passed, 11 skipped |
| Whole words, one-line Retire, button roles (#247, PR #248) | ADR 0113 and AC-03.10, AC-03.11, AC-04.9, AC-05.9, AC-07.14 `4822066`, 12 Dec 02:17 | `a56a590`, 02:18 | `33dcc93`, 02:19 | on `a56a590`: TC-182 to TC-184 6 failed at both widths (words broken, Retire on two lines, Save not green); after the independent check `2df66b3`: TC-182 2 failed (a word broken at 600 to 700 px, five cells on a retired row), before the fix `a889a46` | CI run 48859067610 on `5c2459e`: server 168 of 168; browser 148 passed, 12 skipped |

</div>
