# macOS runner stabilization

**Status:** approved by the Project Owner on 2026-12-23. The
partial-rerun evidence implementation merged in
[PR #767](https://github.com/vitala89/Intentloom/pull/767). This
design document does not itself change workflows, Rulesets, required
checks, or reduced mode.

Related canon:
[CI/CD optimization](../ci-cd-optimization/SYSTEM_DESIGN.md),
[Design First](../../governance/DESIGN_FIRST_POLICY.md).

## 1. Problem and scope

Pull request
[#765](https://github.com/vitala89/Intentloom/pull/765)
is blocked by Compatibility
[run 51227668883](https://github.com/vitala89/Intentloom/actions/runs/51227668883)
on head `2474b8b68855155865ac43f59d8330219833cfa1`. The run reached
attempt 6 and concluded `failure`. Ubuntu and Windows cells
succeeded. macOS cells were cancelled or skipped before any step ran.

This design investigates that run, records the root cause and the
remaining uncertainty, and proposes a stabilization path that keeps
all six Compatibility checks, security gates, action pins, and
fail-closed behavior.

Non-goals:

- changing pull request #765;
- bypassing a cancelled or skipped job;
- enabling reduced mode;
- editing the Protect main Ruleset;
- starting P2.B19;
- treating a missing runner as a passing check.

## 2. Task triage

```text
Task: CI Reliability — macOS Runner Stabilization
Environment: Cursor
Score: 8/10
Blast Radius: 2
Ambiguity: 1
Risk: 2
Verification: 2
Unknowns: 1
Recommended Model: frontier
Reasoning Effort: high
Context Budget: large
Delegation: none; the user did not ask for subagents
Approval Required: yes, Project Owner, before any workflow or gate change
Stop Condition: design proposal and design pull request only; no implementation
```

Blast radius is 2 because a later implementation would touch CI
workflows and gate tests. This pull request itself changes
documentation only. Risk is 2 because a wrong change could weaken
required Compatibility checks. Ambiguity is 1: the deliverable is a
proposal with alternatives for the Owner. Unknowns are 1 after the
run investigation; two hosted behaviors remain unproven and are
listed in section 4.

## 3. Current behavior

Compatibility runs six required jobs:

- `ubuntu-latest / Node 22`
- `ubuntu-latest / Node 24`
- `windows-latest / Node 22`
- `windows-latest / Node 24`
- `macos-latest / Node 22`
- `macos-latest / Node 24`

The Protect main Ruleset requires those six names, plus Commit and
change policy and the two CodeQL analyses. The macOS jobs are
sequential: Node 24 needs Node 22. CI-O2 kept that sequence so
Compatibility does not request two hosted macOS runners at once.
Each macOS job has `timeout-minutes: 60`. The Compatibility
concurrency group is the workflow name plus the pull request number
or ref, and `cancel-in-progress` is true.

GitHub documents `macos-latest`, `macos-15`, `macos-26`, and
`xcode-27` as arm64. `macos-15-intel` and `macos-26-intel` are
Intel. The repository is public. GitHub's published standard-runner
limit for a public repository is 5 concurrent macOS jobs, shared
with larger runners.

Change-impact and aggregate artifacts include `run_id`,
`run_attempt`, and `sha`. The aggregate downloads only the current
attempt's change-impact artifact. The CI-O3B design already records
that a partial rerun can miss that artifact and fail closed.

Desktop SEA Feasibility also uses `macos-latest` on pull requests
that change `packages/protocol/**`. It is not a Compatibility
required check.

## 4. Evidence from run 51227668883

Times below are Europe/Berlin.

| Attempt | Recovery      | macOS result                                                                                                                                                 | Aggregate result                                                |
| ------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| 1       | First run     | Node 22 succeeded on runner `1000041729`. Node 24 queued 03:28:45, cancelled 03:43:45, `runner_id` 0, 0 steps.                                               | Failed after Node 24 cancelled.                                 |
| 2       | Partial rerun | Successful jobs reused. Node 24 created 03:53:01 and concluded cancelled. Attempt ended 03:53:17. No job log. `completed_at` still shows the attempt 1 time. | Failed: artifact `change-impact-51227668883-2-…` was not found. |
| 3       | Partial rerun | Same pattern. Attempt ran 04:06:34 to 04:06:49. Node 24 cancelled with no log.                                                                               | Failed: artifact `change-impact-51227668883-3-…` was not found. |
| 4       | Full rerun    | Node 22 queued about 10 minutes, then succeeded. Node 24 queued 14:56:45, cancelled 15:11:46, `runner_id` 0, 0 steps.                                        | Failed: `macos-latest / Node 24` conclusion `cancelled`.        |
| 5       | Partial rerun | Node 22 reused. Node 24 queued 15:20:02, cancelled 15:34:53, `runner_id` 0, 0 steps. Annotation: the run was canceled by `@vitala89`.                        | Failed: artifact `change-impact-51227668883-5-…` was not found. |
| 6       | Broader rerun | Node 22 queued 15:35:22, cancelled 15:50:23, `runner_id` 0, 0 steps. Node 24 skipped because the dependency did not succeed.                                 | Failed: Node 22 cancelled and Node 24 unexpectedly skipped.     |

Attempt 1 and attempt 4 Node 24, and attempt 6 Node 22, carry both
annotations:

- `The job was not acquired by Runner of type hosted even after multiple attempts`
- `Due to capacity constraints, jobs targeting macOS arm64 runners may experience longer queue times.`

Those three waits are 15 minutes 00 seconds, 15 minutes 01 seconds,
and 15 minutes 01 seconds. The workflow timeout is 60 minutes, so
`timeout-minutes` did not cancel them. No test, install, or checkout
step ran.

The same acquisition pattern appears outside this pull request:

- Desktop SEA
  [run 51222534616](https://github.com/vitala89/Intentloom/actions/runs/51222534616)
  cancelled `macos-latest / Node 22` with `runner_id` 0 and 0 steps
  after about 15 minutes.
- Compatibility on `main`
  [run 51161679473](https://github.com/vitala89/Intentloom/actions/runs/51161679473)
  succeeded Node 22, then cancelled Node 24 with `runner_id` 0 and
  0 steps after 15 minutes.
- Compatibility on `main`
  [run 51214107474](https://github.com/vitala89/Intentloom/actions/runs/51214107474)
  attempt 1 cancelled Node 24 the same way. Attempt 2 acquired both
  macOS runners and succeeded.

Desktop SEA contention is not the cause of this run's Node 24
cancellations. On attempt 1, SEA macOS
[run 51227668748](https://github.com/vitala89/Intentloom/actions/runs/51227668748)
acquired a runner and succeeded from 03:24:10 to 03:25:48, before
Compatibility Node 24 entered the queue at 03:28:45. No other
repository workflow was created during the attempt 4 window.
Attempt 6 Node 22 was the only macOS Compatibility job waiting, and
it still never acquired a runner.

The repository stayed well below the published 5-job macOS
concurrency limit during these waits. Sequential Compatibility
scheduling already avoids two Compatibility macOS jobs at once.

Partial reruns created a second, separate failure. Attempts 2, 3,
and 5 reused the successful `Change impact (shadow)` job, so that
job did not upload a new attempt-scoped artifact. The aggregate then
failed closed because the current attempt artifact was missing.
Attempts 2 and 3 also ended in under 20 seconds, without a 15-minute
queue and without acquisition annotations. Their job timestamps are
internally inconsistent, and the cancelled Node 24 jobs have no
downloadable log. Why those partial reruns did not give Node 24 a
real acquisition window remains uncertain.

The artifacts API for this run currently lists the attempt 6
change-impact and aggregate artifacts, plus `coverage-ubuntu-node-22`.
Earlier attempt artifacts are no longer listed. Whether a later
attempt removed them is unverified. The aggregate failure on
attempts 2, 3, and 5 is explained by the missing current-attempt
name, not by a product test result.

## 5. Root cause and remaining uncertainty

**Root cause of the blocking Compatibility failure:** GitHub-hosted
macOS arm64 runners did not acquire `macos-latest` jobs. GitHub
cancelled those jobs after about 15 minutes with no runner and no
steps, under the macOS arm64 capacity notice. The aggregate gate
then failed closed, which is the required behavior. This is not a
P2.B18 test failure, not a workflow `timeout-minutes` expiry, and
not a Ruleset defect.

**Contributing recovery defect:** a partial rerun does not re-run
the successful change-impact job, so the attempt-scoped artifact
required by the aggregate is absent. The aggregate correctly
rejects that gap. Partial reruns on this run also did not reliably
re-execute the cancelled macOS job.

**Not established:**

- why attempts 2 and 3 cancelled Node 24 in seconds;
- whether `macos-15`, `macos-26`, or an Intel label would acquire
  a runner more often. No hosted label trial was run in this design
  task. Public reports from November and December 2026 describe the
  same "not acquired" cancellation on arm64 labels and, in some
  reports, on Intel labels. Those reports are external context, not
  repository evidence;
- GitHub's unpublished acquisition timeout. The 15-minute duration
  is observed, not taken from GitHub's limits page.

## 6. Alternatives

| Option                                                                    | Effect                                                                                                                                                                                       | Decision                                                                      |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Keep the current workflow and rerun only failed jobs                      | Leaves the attempt-scoped artifact gap and the unreliable partial macOS rerun.                                                                                                               | Reject as the recovery method.                                                |
| Treat cancelled macOS jobs as success, skip macOS, or enable reduced mode | Weakens required evidence.                                                                                                                                                                   | Reject.                                                                       |
| Raise `timeout-minutes`                                                   | Does not affect a job that never starts.                                                                                                                                                     | Reject.                                                                       |
| Run macOS Node 22 and Node 24 in parallel                                 | Requests two macOS runners at once. CI-O2 already rejected this while acquisition is unreliable.                                                                                             | Reject.                                                                       |
| Rename the required jobs to an Intel or pinned arm64 label                | Changes the tested architecture or the required check names, which would require a Ruleset change. This task forbids Ruleset edits. Capacity on those labels is unmeasured here.             | Defer. Do not implement without a separate Owner decision and a hosted trial. |
| Move Compatibility macOS off pull requests                                | Removes required macOS evidence from the merge path.                                                                                                                                         | Reject.                                                                       |
| Self-hosted or larger macOS runners                                       | Changes trust, cost, and administration.                                                                                                                                                     | Defer to a separate Owner decision.                                           |
| Serialize Desktop SEA macOS behind Compatibility                          | May reduce overlapping demand. It would not have prevented the attempt 1, 4, or 6 cancellations on this run, because SEA was not holding a runner during those waits.                        | Do not include in the first implementation.                                   |
| Full rerun after an acquisition cancellation, and keep fail-closed gates  | Gives every job and the current attempt artifact a fresh execution. Does not add capacity.                                                                                                   | Recommend as the immediate recovery rule.                                     |
| After approval, make partial reruns safe without accepting stale evidence | Re-run change-impact whenever the aggregate runs on a new attempt, or bind the aggregate to the producing job's attempt while still rejecting another SHA or run. Cancelled jobs still fail. | Recommend as the implementation slice, after Owner approval.                  |

## 7. Recommended solution

Preserve the current Compatibility contract:

- six required job names, including both `macos-latest` checks;
- sequential macOS Node 22 then Node 24;
- SHA-pinned actions;
- cancelled and skipped jobs fail the aggregate;
- reduced mode stays inactive;
- Ruleset unchanged.

Until GitHub acquisition recovers, recover an acquisition
cancellation with **Re-run all jobs**, not **Re-run failed jobs**.
A full rerun is what produced a real second acquisition window on
this run and on main run 51214107474. A cancelled attempt remains a
failure until a later attempt succeeds with all six jobs.

After Owner approval, one implementation pull request may:

1. Make a new Compatibility attempt publish current-attempt
   change-impact evidence even when GitHub reuses the previous
   successful change-impact job. The aggregate must still reject a
   missing artifact, a wrong SHA, a wrong run, and a stale attempt.
2. Add regression tests for that partial-rerun evidence rule.
3. Leave runner labels, job names, action pins, and the Ruleset
   unchanged.

Do not add automatic retry loops. Reruns stay a maintainer or Owner
action. Do not hide the capacity cancellation.

## 8. Acceptance criteria

This design pull request is complete when:

- the root cause and the remaining uncertainty are recorded here;
- no workflow, Ruleset, or product file changes;
- pull request #765 is unmodified;
- the design pull request's own hosted checks are recorded, including
  any macOS acquisition cancellation.

A later implementation, if approved, is acceptable only when:

- the six required Compatibility names are unchanged;
- a cancelled or skipped macOS job still fails Compatibility and the
  aggregate;
- a partial rerun either re-executes the cancelled macOS job and
  supplies current-attempt change-impact evidence, or fails closed
  with an explicit missing-evidence or cancelled-job result;
- a full rerun can succeed when GitHub assigns runners and all six
  jobs pass;
- action pins, security gates, and reduced-mode inactivity are
  unchanged;
- hosted evidence includes at least one full Compatibility run on
  the implementation head.

## 9. Hosted validation strategy

The design pull request changes documentation only. Its Compatibility
run is a reliability sample of the current `macos-latest` workflow.
A green sample does not prove the cancellation is fixed. A cancelled
macOS job on that sample is further evidence of the same acquisition
failure and must be recorded as a failure.

After an approved implementation:

1. Run Compatibility on the implementation pull request and record
   queue time, runner assignment, and conclusion for both macOS jobs.
2. If a macOS job is cancelled with no runner, leave the failure in
   place and recover with a full rerun. Record both attempts.
3. If a later trial of partial rerun is approved, confirm that the
   aggregate finds current-attempt change-impact evidence and still
   fails when a required macOS job is cancelled or skipped.
4. Compare against this baseline: run 51227668883 attempts 1 through 6. Do not claim a reliability improvement from one successful
   acquisition.

## 10. Rollback

This design pull request rolls back by reverting the documentation
commit. No runtime behavior depends on it.

A later implementation rolls back by reverting that implementation
commit and restoring the current Compatibility workflow and gate.
Required check names stay the same either way, so rollback does not
need a Ruleset edit. A cancelled job remains a failure after
rollback.

## 11. Risks, ownership, and stop gate

| Risk                                                            | Mitigation                                                       |
| --------------------------------------------------------------- | ---------------------------------------------------------------- |
| A rerun is mistaken for a pass of the cancelled attempt         | Record each cancelled attempt as a failure.                      |
| Partial rerun evidence is loosened and accepts another SHA      | Keep run, SHA, and attempt checks. Missing evidence still fails. |
| A label change drops arm64 coverage or renames a required check | Out of scope until a separate Owner decision.                    |
| GitHub capacity stays unavailable                               | Full CI stays red. Do not bypass it.                             |

RACI: the AI coding agent prepares this design. The independent
reviewer reviews it. The Project Owner approves or rejects
implementation and is the only merger.

SWOT, short form: the current gates already fail closed, which
protects `main`. The weakness is dependence on hosted macOS arm64
acquisition and on full reruns. The opportunity is a narrow
partial-rerun evidence fix after approval. The threat is treating
capacity cancellations as product failures or, worse, as passes.

Stop here. Do not implement, do not modify pull request #765, do not
merge, and do not start P2.B19 until the Project Owner approves this
design.

The later CI-O7 proposal in
[CI/CD optimization](../ci-cd-optimization/SYSTEM_DESIGN.md#9-ci-o7--development-fast-path-proposal)
does not change the six required Compatibility jobs until that
design is approved and a staged implementation lands.
