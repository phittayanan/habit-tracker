# Part A. Sprint 1 continuity and change status {#part-a}

<!-- source: docs/deliverable-2/part-a-continuity.md (Issue #159, PR #186, owner projectnewy), included as it is in the repository. -->

This part is `docs/deliverable-2/part-a-continuity.md` (Issue #159, PR #186; owner projectnewy, reviewer phittayanan). The record gaps named at the end of its section 4 were fixed in Issue #161: the "Approved Changes" rows of `docs/traceability.md` and the SRS revision history now cite the approving reviews, B-06 to B-08 have rows, ADR 0053's status line cites the approval of PR #92, and the #127 row of the Lab 6 findings shows its triage.

## A.1 Sprint 1 continuity demo on `v2.1` {#a-1}

Captured by projectnewy on the deployed app (URL in Part E), synthetic account `participant1` (shown as "Participant One") unless named; images reduced to 1400 px wide. The steps and results are those of section 2.2 below and of the `v2.1` record, section 5.

![Figure A-1. J-2, release `v2.1` (page label `build 9b09bfe`). Role Participant. Start: `manager1` has created the template `PD-v21 Count` (reps, 0 to 12) in J-1. Steps: on the goals page, + New goal, choose `PD-v21 Count`, target 8, 28 to 29 November, save. Expected: the goal is listed and Active with progress computed. Actual: listed first, Active, "0 of 1 days met", "No entries yet".](../img/J-02-goal-listed.png)

![Figure A-2. J-4, release `v2.1`, a business-rule rejection (BR-04, day total). Start: entry 5 saved today in J-3 ("Day total: 5 reps"; template maximum 12). Steps: enter 8 for today and press Save entry. Expected: refused, nothing stored. Actual: "Only 7 reps left for today." (409); the stored entry and the day total stay at 5. J-4 also refused 13 (out of range) and a future date (`v2.1` record).](../img/J-04-aboveDayMax.png)

![Figure A-3. J-5 and R-05, release `v2.1`, persistence. Steps: sign out, sign in again as `participant1`, open Goals. Expected: goal, entry, progress and the stored reminder still there. Actual: target 8, entry "2026-11-28: 5 reps", day total 5, "0 of 1 days met" and "Reminder: 07:30 on Mon, Fri" (saved in R-04) are shown.](../img/J-05-R-05-after-new-sign-in.png)

![Figure A-4. J-6, release `v2.1`, an ownership restriction checked on the backend. Role Participant `participant2`. Steps: request the entries of `participant1`'s goal 12 (`GET /api/goals/12/entries`) while signed in as `participant2`. Expected: 404, the goal's existence not revealed. Actual: `{"error":{"code":"GOAL_NOT_FOUND","message":"Goal not found."}}`. The capture shows only the response body; the account and URL are from the `v2.1` record.](../img/J-06-participant2-other-goal.png)

![Figure A-5. J-6 and R-10, release `v2.1`, an anonymous request refused on the backend. Steps: signed out, request `GET /api/goals`. Expected: 401. Actual: `{"error":{"code":"UNAUTHENTICATED","message":"Please log in."}}`. The capture shows only the response body; the request is from the `v2.1` record.](../img/J-06-R-10-anonymous-api-goals.png)

## A.2 Continuity record and change register {#a-2}

<!-- include: docs/deliverable-2/part-a-continuity.md -->
