# 0115. v3.2 is cancelled; v3.1 stays the submitted release

Status: decided by phittayanan and projectnewy on a call on 2026-12-12; recorded in [Issue #263](https://github.com/phittayanan/habit-tracker/issues/263). projectnewy confirms it in writing in the PR of #263.

## Context

On 2026-12-12 the two students agreed to build a `v3.2` user interface (option A) after `v3.1`, on the condition that it would be cancelled and `v3.1` kept as the submitted version if it was not ready in time (#talk, 2026-12-12 05:49). Its spec was written in [Issue #256](https://github.com/phittayanan/habit-tracker/issues/256) and proposed in [PR #257](https://github.com/phittayanan/habit-tracker/pull/257) as ADR 0114 (never merged, so 0114 exists only on that branch). It was built in [Issue #259](https://github.com/phittayanan/habit-tracker/issues/259) ([PR #261](https://github.com/phittayanan/habit-tracker/pull/261)) and [Issue #260](https://github.com/phittayanan/habit-tracker/issues/260) ([PR #262](https://github.com/phittayanan/habit-tracker/pull/262)). On 2026-12-12 the two parts still conflicted, one task (B2, Goals cards) was not built, and the preview, UAT and Docker Compose checks had not run.

## Decision

1. `v3.2` is cancelled. `v3.1` (tag `v3.1`, merge commit `1a49afc`) is the submitted release.
2. PRs #257, #261 and #262 are closed without merging. Their branches stay on `origin` as a record of the work.
3. Issues #256, #259 and #260 are closed as not planned.
4. Nothing of `v3.2` reached `staging` or `main`, so nothing is reverted and nothing is deployed.
5. The Final Delivery evidence, the UAT re-run (#234) and the video use `v3.1`.

## Consequences

- ADR 0114 is not adopted; ADRs 0063 to 0113 stay as they are.
- The Final Delivery PDF (#246) needs no `v3.2` pass.
