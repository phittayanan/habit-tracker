# 0109. One AI-use file per Issue

Status: proposed by phittayanan in Issue #220; agreed by projectnewy in #talk on 2026-12-10 (20:59 +07:00); the old sections (point 3) chosen by phittayanan in the Claude Code chat on 2026-12-10. Replaces change 3 of [ADR 0098](0098-adr-branches-test-port-ai-use-union.md). Implementation owner phittayanan, reviewer and merger projectnewy.

## Context

Every PR appended rows to `docs/ai-use.md`, so each merge into `staging` left the other open PRs conflicting or behind ([ADR 0057](0057-work-until-blocked.md) made the file a busy file). On 2026-12-10 four PRs merged one after another (#212, #216, #214, #218), and #214 had to be updated from `staging` twice.

ADR 0098 change 3 (`merge=union`) did not remove the conflicts. Its "Limit" said GitHub's own merge may not apply the merge driver; this is now seen: on 2026-12-10 GitHub reported PR #214 (head `b9548ce`) as CONFLICTING, while the local merge of `origin/staging` (`4fd46b1`) finished with no conflict. So a PR still showed a conflict, still needed a local update and a new CI run. Union also kept rows twice on three merges (#209, #214 and #218; on #218 commit `fc715fb` removed the #207 and #203 rows), each found and removed by hand.

## Decision

1. **New rows:** each Issue writes its AI-use rows in its own file, `docs/ai-use/<issue-number>.md`, with the same four columns as the log in `docs/ai-use.md` (Date, Issue, AI task, Human check). An Issue with several rows keeps them all in its one file. A PR adds or edits only its own Issue's file.
2. **Old rows:** every row already in `docs/ai-use.md` stays there, unchanged and not moved. Submitted work (D1, D2, Lab 6, Lab 7) points to that file.
3. **Old sections:** the "Tools Used", "What the AI Did" and "What We Checked or Changed" sections of `docs/ai-use.md` stay as history; no new lines are added to them. Each row already names the tool and model.
4. **The old file:** `docs/ai-use.md` gets one line that points to `docs/ai-use/` for rows after this change. It is no longer a busy file.
5. **Merge rule:** the `.gitattributes` line `docs/ai-use.md merge=union` and the rule to check that file's diff after every merge are removed.
6. **Readers:** the FD AI-use declaration (B.7) and any later report read both `docs/ai-use.md` and every file in `docs/ai-use/`.

## Not changed

`docs/traceability.md`, `docs/srs.md`, `docs/system-sds.md` and the other shared docs: still busy files under ADR 0094. The rest of ADR 0098 (ADR numbers on pushed branches, the per-worktree test port).

## Limit

Two PRs that each add a different file under `docs/ai-use/` cannot conflict on it. Two PRs for the same Issue would share one file; under the "one Issue, one branch, one PR" rule that does not happen at the same time.

## Source

Issue #220; phittayanan's proposal in #talk on 2026-12-10 (20:47 +07:00) and projectnewy's answer (20:59 +07:00): per-Issue files at `docs/ai-use/<issue-number>.md`, old rows stay where they are, phittayanan builds and projectnewy reviews, and the same PR updates `CLAUDE.md`, the PR template and the FD B.7 note. phittayanan's answer on the old sections: keep them as history.
