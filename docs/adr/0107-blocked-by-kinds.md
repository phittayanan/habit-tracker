# 0107. Blocked-by kinds: (to start) and (to close)

Status: agreed by phittayanan and projectnewy in Discord #talk on 2026-11-28 (proposal by phittayanan at 16:44 +07:00; projectnewy agreed at 18:13 +07:00 and added four points, three on the rule and one on timing; phittayanan accepted all of them at 18:23 +07:00). Amends [ADR 0057](0057-work-until-blocked.md) rules 1 and 2 and [ADR 0094](0094-merge-and-worktree-rules.md) rules 3 and 5. The Draft PR limit sentence in rule 3 answers projectnewy's review suggestion on PR #208 (2026-12-02), chosen by phittayanan on 2026-12-03. Implementation owner phittayanan, reviewer and merger projectnewy (Issue #207).

## Context

A GitHub "blocked by" link says which Issue another Issue waits for, not how it waits. `CLAUDE.md` read every link as "cannot start". #161 (the D2 PDF) could start drafting and only needed #159 and #160 to close before it closed, yet the rule read as if it could not start. GitHub's link stores no kind, so the Issue text has to carry it.

## Decision

Each waited-on Issue is one of two kinds:

- **`(to start)`:** the Issue cannot start until the waited-on Issue is closed.
- **`(to close)`:** the Issue can start now, but it cannot close and its PR cannot merge until the waited-on Issue is closed.

1. **One kind per waited-on Issue.** Each Issue named in a "Blocked by" line gets its own kind, `(to start)` or `(to close)`, because one Issue may wait for two Issues in different ways. The Issue text is the source, because the GitHub link stores no kind.
2. **No kind means `(to start)`.** This applies to open and new Issues. Closed Issues are not edited.
3. **Draft PR for a to-close wait.** A PR whose Issue waits `(to close)` may open as Draft, and goes Ready for review once its blockers merge. A Draft PR does not count toward the limit of 2 own PRs waiting for review (ADR 0057); it counts from the moment it goes Ready for review.

## Amends

- ADR 0057 rule 1: "An Issue with no open blocker can start" now reads "an Issue with no open `(to start)` blocker can start". Rule 2 (start your next own Issue that has no open blocker) is read the same way.
- ADR 0094 rule 3: the "blocked by" link stays; the Issue's "Blocked by" line adds the kind of each waited-on Issue.
- ADR 0094 rule 5: "parallel work with no open blocker" means no open `(to start)` blocker.

## Not changed

The GitHub "blocked by" link is still added for every waited-on Issue, of either kind (ADR 0057, ADR 0094 rule 3); at most 2 own PRs waiting for review; review before starting; one Issue, one branch, one PR; who reviews and merges; the review format (ADR 0055, ADR 0085).

## Source

Discord #talk, 2026-11-28: phittayanan's proposal at 16:44 +07:00 (the two kinds and the Draft PR rule), projectnewy's reply at 18:13 +07:00 (agreed, and added: a kind per waited-on Issue with the Issue text as the source; no kind means to start, for open and new Issues only; change both `CLAUDE.md` rules and say the new ADR amends 0057 and 0094; do it after D2), and phittayanan's acceptance of all four points at 18:23 +07:00. Issue #207. The Draft PR limit sentence: projectnewy's review of PR #208 at commit 8d04512 (2026-12-02) asked the question; phittayanan chose the answer on 2026-12-03.
