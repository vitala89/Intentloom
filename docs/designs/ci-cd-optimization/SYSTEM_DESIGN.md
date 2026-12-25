# CI/CD optimization and risk-based verification

**Status:** CI-O1 merged and verified on main (`75c04a2`, PR #739).
CI-O2 merged on main (`77e41355`, PR #741): retain sequential macOS
jobs; Verify Main Compatibility succeeded on rerun attempt 2 of
[run 50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808).
CI-O3 shadow merged on main (`2cb71030`, PR #742; policy
`ci-o3-shadow-3`; all six jobs still run; reduced mode not active).
CI-O3B design merged in PR #743 (`aef0040c`). Trusted evaluator
implementation merged in PR #744 (`2724406a`). CI-O3B remains
diagnostic-only: default-branch `workflow_run` policy, exact
workflow content, and a non-required `Compatibility aggregate`
commit status. The Owner approved limiting hosted evaluation to
pushes to the default branch to avoid repeatedly publishing an
unverified PR status. Pull-request merge provenance stays unverified
without independent authoritative evidence. The six Compatibility
jobs and both shadow checks remain. Ruleset migration and reduced
mode are deferred. CI-O4A Desktop dependency audit and design
merged in PR #745 (`efa5f0b4`). CI-O4B widens Desktop SEA, Desktop
Rust, and Dependency Review path filters to the missing inputs
recorded in CI-O4A and merged in PR #746 (`5561454e`). Native
filter widening is coverage repair. It is not proof of universal
fail-closed execution. Desktop SEA still has no `push` to `main`
trigger. Verify Main on `5561454e` succeeded for Compatibility
[run 50510724053](https://github.com/vitala89/Intentloom/actions/runs/50510724053),
including all six cells and both shadow jobs, plus CodeQL
[run 50510724171](https://github.com/vitala89/Intentloom/actions/runs/50510724171),
Documentation
[run 50510724096](https://github.com/vitala89/Intentloom/actions/runs/50510724096),
Desktop Rust
[run 50510724104](https://github.com/vitala89/Intentloom/actions/runs/50510724104),
and the trusted evaluator
[run 50511557621](https://github.com/vitala89/Intentloom/actions/runs/50511557621).
Revision 1 design merged in PR #738 (`e544696`). CI-O5 merged in
PR #751 (`bd522355`). Verify Main on `bd522355` succeeded for
Compatibility
[run 50547627938](https://github.com/vitala89/Intentloom/actions/runs/50547627938),
CodeQL, Documentation, Desktop Rust, and the trusted evaluator
[run 50548443337](https://github.com/vitala89/Intentloom/actions/runs/50548443337).
CI-O6 evaluation is recorded below. Reduced mode and Ruleset
migration remain deferred. No Ruleset changes in CI-O1, CI-O2,
CI-O3 shadow, CI-O3B, CI-O4A, CI-O4B, CI-O5, or this evaluation.
If trustworthy enforcement cannot be established, retain full
verification.

CI-O7 in section 9 records the development fast path. The corrected
design merged in [PR #771](https://github.com/vitala89/Intentloom/pull/771)
as `85160d48`. Stage 2 classifier and evaluator shadow merged in
[PR #772](https://github.com/vitala89/Intentloom/pull/772) as
`615633f2`. Verification recovery merged in
[PR #773](https://github.com/vitala89/Intentloom/pull/773) as
`c4cec5da`.

The Project Owner stopped the CI-O7 staged migration on 2026-12-25
and approved the Local-First CI transition in section 10. Automatic
Compatibility and evaluator execution are withdrawn because hosted
macOS runner acquisition kept cancelling required jobs. Full
Compatibility remains available by manual dispatch. Section 9 is
historical design. It does not authorize later CI-O7 stages.

## 1. Scope and requirements

Reduce duplicated compute, runner contention and review latency without
weakening engineering or security gates. P2.B7 is merged and verified at
`34a8595372e5fb739bd365749c9130952a67f567`. Pause P2.B8 until the
optimization gate is closed.

Canonical sources: [engineering lifecycle](../../governance/ENGINEERING_LIFECYCLE.md),
[Design First](../../governance/DESIGN_FIRST_POLICY.md),
[quality standards](../../governance/CODE_QUALITY_STANDARDS.md),
[architecture](../../architecture/ARCHITECTURE.md),
[domain modeling](../../governance/DOMAIN_MODELING.md), and
[Protocol Revision 4](../protocol-stabilization/SYSTEM_DESIGN.md).
This design proposes changes to repository verification policy, not to
Intentloom's product runtime, harness contracts or package architecture.

Non-goals: new dependencies, a new CI provider, Nx adoption, reducing test
coverage thresholds, skipping owner approval, changing publication,
loosening security or quality exceptions, or changing product behavior.

## 2. Observed baseline

At the verified main SHA, nine workflows exist. Compatibility runs six
OS/Node jobs on every PR and main push. Each runs install, typecheck,
lint, dependency graph, format, build and the complete Vitest suite;
Ubuntu Node 22 runs coverage instead of the ordinary test command.
Governance separately checks the actual PR base, commits, diff budgets,
file names and dependency graph. Its base-relative checks are not
equivalent to all no-base checks and must be retained.

CodeQL scans JavaScript/TypeScript and Actions on PR, main, schedule and
manual dispatch. Desktop SEA runs three platform jobs on protocol,
application, daemon and other relevant changes. Desktop Rust and
Dependency Review are already path-filtered. Documentation publishes on
relevant main changes. Harness Benchmark has six reporting-only jobs.
Before CI-O5 each cell executed the requested sample set twice: once
for the JSON artifact and once for the human-readable summary. Release
is protected and dispatch-only.

```mermaid
flowchart TD
    PR[Pull request] --> G[Governance]
    PR --> C[CodeQL: two languages]
    PR --> M[Compatibility: six full checks]
    M --> W[Linux and Windows jobs]
    M --> A[macOS Node 22]
    A --> B[macOS Node 24]
    PR --> S[Conditional Desktop SEA: three jobs]
    G --> R[Independent review]
    C --> R
    W --> R
    B --> R
    S --> R
    R --> O[Owner merge]
    O --> P[Main: full compatibility, CodeQL, relevant docs]
```

Measured successful Compatibility jobs on
[PR #737](https://github.com/vitala89/Intentloom/actions/runs/49672527073):

- Ubuntu Node 22: 271 s, including 225 s tests with coverage.
- Ubuntu Node 24: 189 s, including 150 s tests.
- Windows Node 22: 371 s, including 288 s tests.
- Windows Node 24: 377 s, including 282 s tests.
- macOS Node 22: 299 s, including 225 s tests.
- macOS Node 24: 138 s, including 98 s tests.

Total successful runner execution: 1,645 s (27 min 25 s). Tests account
for 1,268 s (77%). First job start to last job completion: about 7 min 20 s.
These are execution measurements, not billing or estimates of every PR.
On [PR #736](https://github.com/vitala89/Intentloom/actions/runs/49605937438),
the corresponding span was about 20 min 18 s, including macOS queue time.
The [PR #737 SEA run](https://github.com/vitala89/Intentloom/actions/runs/49672527057)
needed a macOS rerun; its successful macOS attempt took 143 s.
Cancelled jobs without steps have occurred repeatedly; the precise cause
is not established. Do not equate cancelled or skipped with passed.

The active [Protect main Ruleset](https://github.com/vitala89/Intentloom/rules/19127910)
requires the six existing OS/Node names, Commit and change policy, and
both CodeQL names. Classic branch protection was not readable (403).
The Owner must inspect all applicable protection before any migration.

## 3. Proposed architecture

Keep workflows small and use one explicit verification policy for routing.
Repository tooling stays in `scripts/` and `.github/workflows/`.
No new workspace package or product dependency. Workflow decisions are
derived from the actual base/head diff, not from claims in a PR body.

```mermaid
flowchart TD
    E[PR, main push, schedule or dispatch] --> I[Change impact and event policy]
    I --> Q[Canonical static and architecture checks]
    I --> T[Required compatibility cells]
    I --> D[Applicable Desktop, Rust, docs and dependency checks]
    I --> H[Applicable reporting benchmarks]
    E --> S[CodeQL]
    Q --> V[Verification evidence]
    T --> V
    D --> V
    S --> V
    V --> R[Independent review and owner decision]
    R --> M[Verify actual merge SHA]
    H --> X[Benchmark report]
```

Stage 1 keeps all six existing required contexts. CI-O3 shadow
validation is merged. CI-O3B defines the trusted aggregate gate and
the staged Ruleset migration. The trusted check stays non-required
until the CI-O3B implementation is merged and observed. Removing any
of the six names remains a later Owner decision.

### Verification contract

A proposed deterministic impact decision contains the event, base SHA,
head SHA, policy version, risk class, reasons, expected compatibility
cells and required conditional checks. Use bounded JSON with validated
enums and exact expected job identities if a classifier is introduced.
Unknown fields or missing evidence must not permit reduced verification.
No product API, database or external service is needed. The workflow run,
logs and SHA-bound artifacts are the evidence store.

Static checks remain mandatory, not reporting-only. Full compatibility
retains every currently supported OS/Node combination and all existing
tests. The reduced mode is an execution policy, not a change to supported
Node versions, platforms, test definitions or release requirements.

### Risk policy (proposal, not active)

- Full: protocol, security, runtime, daemon, IPC, adapter, packaging,
  Rust, lockfile, manifests, CI configuration, test infrastructure,
  unknown paths, uncertain reverse dependencies, first push without
  a reliable base, and explicit full verification requests.
- Reduced: only changes proven eligible by a reviewed conservative
  classifier and approved policy. Initial allowlist is docs-only or
  other explicitly approved low-risk changes with no build/runtime
  impact. A label, agent assertion, or a passing selected test is
  insufficient. Do not automatically classify P2 security extractions
  as low risk.
- Scheduled/manual full mode: all six cells, including Windows and macOS
  Node 24. Proposed nightly run and manual dispatch, plus full mode
  for high-risk PRs and main pushes. Owner approves cadence and scope.
- Reduced compatibility proposal: Ubuntu Node 22 with full coverage,
  Ubuntu Node 24, Windows Node 22 and macOS Node 22 with full tests.
  No test selection or coverage threshold change in this program.

For main, classify the actual push range, not the last PR label. For a
multi-commit push include every changed path. A missing/unreliable
baseline selects full or fails closed. Never reuse PR status as the
status of a different merge SHA.

## 4. Implementation slices

### CI-O1 — Deduplicate static checks

Keep the six required Compatibility job names and both triggers.
Run lint, format and no-base dependency validation once on Ubuntu
Node 22. Retain the distinct base-relative Governance validation.
Keep full tests and platform build in all six cells. Assess the
`tsc -b` overlap between typecheck and build, including the version
sync side effect; retain explicit typecheck until equivalence is
demonstrated. Do not remove coverage, test thresholds, frozen installs,
SHA-pinned actions or fail-closed behavior. Preserve local `pnpm verify`
and hooks. A failing canonical job must block merge and Verify Main.

### CI-O2 — macOS scheduling

Investigate the historical reason for sequential macOS jobs and
runner constraints. Trial independent scheduling of Node 22 and 24
only if capacity and repeatable evidence support it. Preserve both
job identities and complete checks. If parallel scheduling increases
cancellation or queue contention, restore the sequence and document
a safer runner strategy. Never ignore cancelled jobs. Limit retries
to infrastructure failures with evidence; do not hide test failures.

#### CI-O2 decision (2026-12-18)

**Decision: retain sequential scheduling.** Do not remove
`needs: test-macos-node22` from `test-macos-node24`. Do not trial
parallel macOS Node 22/24 on Compatibility until capacity evidence
improves.

**Historical reason.** Sequential macOS jobs were introduced in
[PR #651](https://github.com/vitala89/Intentloom/pull/651)
(`a787faf`, 2026-12-02 Europe/Berlin) together with
`concurrency.cancel-in-progress` and push-on-`main` only. The PR
recorded that red checks were cancelled macOS queue timeouts or
duplicate `push`+`pull_request` runs, not product test failures.
Serializing macOS reduced concurrent hosted macOS demand.

**Baseline after CI-O1 (Verify Main).** Compatibility on main
`75c04a2`
([run 50190363465](https://github.com/vitala89/Intentloom/actions/runs/50190363465)),
times Europe/Berlin: macOS Node 22 wall 154 s (01:13–01:16), then a
603 s wait before macOS Node 24, then Node 24 wall 183 s
(01:26–01:29). First-to-last macOS span 940 s. Queue to first step
was ~0 s once a runner was assigned. That CI-O1 main run succeeded
with no cancelled Compatibility job treated as success.

**Broader sample (40 recent Compatibility runs).** Among 27 runs
where both macOS jobs succeeded: median Node 22 wall ~282 s, median
Node 24 wall ~280 s, median Node-22-complete to Node-24-start gap
~3 s, median macOS span ~582 s. Still, 8 of 27 pairs waited ≥600 s
for the second macOS slot after Node 22 finished (including the
CI-O1 main run). Cancelled macOS jobs remain common; many are
expected `cancel-in-progress` supersedes. Separate infrastructure
failures still appear as `runner_id` 0 with no steps (and Node 24
skipped via `needs`). Sequential scheduling did not eliminate those
failures, but it avoids requesting two Compatibility macOS runners
at once while Desktop SEA may also need macOS.

**Why not trial parallel now.** Parallel would cut wall-clock by
roughly one macOS job when two runners are immediately available
(~median 282 s). Capacity evidence does not support that assumption
repeatably: long second-slot waits and empty-step cancellations
persist under the lighter sequential load. Doubling Compatibility
macOS concurrency would raise contention risk. Candidate schedule
therefore equals baseline (sequential retained). Revisit under CI-O6
or a later Owner-authorized trial if hosted macOS acquisition shows
sustained near-zero waits for two concurrent slots without
`runner_id` 0 cancellations.

**Rollback.** If a future parallel trial increases cancellations or
queue waits, restore `needs: test-macos-node22` on
`test-macos-node24` (the current workflow shape). Keep six required
job names, full tests/build/typecheck, CI-O1 static dedup,
Governance, and CodeQL unchanged. Never count cancelled as passed.

#### CI-O2 Verify Main correction (2026-12-18, reconciled 2026-12-19)

Attempt 1 of Compatibility on merge SHA `77e41355`
([run 50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808))
did **not** fully succeed. `macos-latest / Node 24` concluded
`cancelled` with `runner_id` 0 and empty steps after Node 22
succeeded. Cancellation is not success.

Attempt 2 of the same run completed `success` at 2026-12-18 23:12
Europe/Berlin. Latest jobs include `macos-latest / Node 24` success
with a non-zero runner and full steps. CI-O2 Verify Main is complete.
Attempt 1 remains a recorded cancellation, not a pass.

### CI-O3 — Risk-based compatibility and gate migration

Implement and test the classifier and aggregate gate in shadow mode,
keeping all six required checks active. Verify the aggregate checks
the actual required job results, including the canonical static job.
It must run even after a dependency failure where GitHub permits it,
and reject missing, failed, cancelled or unexpectedly skipped jobs.
Do not mark an unexecuted cell as successful. Only explicitly
inapplicable cells may be excluded by an accepted policy decision.

Keep required workflows triggered for every applicable PR: do not
use workflow-level path filters that leave required checks pending.
Use actual run evidence and stable unique check identities; do not
reuse a SEA name as a Compatibility substitute.

After independent review, Owner checks all protection settings and
adds the new aggregate context while keeping the legacy contexts.
Verify it on a representative PR and main. Only after a separate
explicit Owner decision and successful full-mode evidence may the
Owner remove obsolete individual required contexts and enable reduced
mode in a separately reviewed PR. Until then all six remain required
and run. Keep Governance and both CodeQL contexts required. Document
the before/after Ruleset and rollback sequence. No agent edits
repository administration settings or lowers required approvals.

#### CI-O3 shadow implementation (merged 2026-12-19)

**Scope of this slice.** Shadow classification and aggregate validation
only. Scripts:
`scripts/compatibility-verification-policy.mjs`,
`scripts/compatibility-change-diff.mjs`,
`scripts/compatibility-change-impact.mjs`, and
`scripts/compatibility-aggregate-gate.mjs`. Workflow jobs:
`Change impact (shadow)` and `Compatibility aggregate (shadow)`.
Policy version `ci-o3-shadow-3`.

**Classifier.** Diffs exact base/head SHAs with argv-safe `git` calls
(`git diff --raw`) so executable (`100755`), symlink (`120000`), and
gitlink modes force `full`. Null or missing base, unknown paths,
sensitive paths, mixed changes, renames out of the allowlist, deletions
of non-docs paths, governance policy tree changes under
`docs/governance/`, VitePress build configuration, executable scripts
under `docs/`, and unknown extensions classify as `full`. Reduced
candidates are limited to reviewed docs text/image assets under
`docs/` outside the governance policy tree. PR body, labels, and agent
claims are ignored. Shadow execution policy remains `full` for every
class; `reducedModeActive` stays false. Evidence always includes
`event`, `baseSha`, `changedPaths`, `reasons`, and required
`runAttempt`.

**Artifacts and safe rerun.** Change-impact and aggregate artifacts are
named with `run_id`, `run_attempt`, and `sha`. A full rerun uploads and
downloads the current attempt's evidence. A partial rerun may reuse a
successful Change impact job, so the aggregate downloads the artifact
from the attempt that uploaded it only when that job finished before
the current attempt started. The gate requires matching run, SHA, and
repository. Evidence from an older attempt is rejected unless that
reuse condition holds. Missing values fail closed.

**Aggregate gate.** After the six Compatibility jobs finish
(`if: always()`), the gate loads SHA/run/attempt/repository-bound
change-impact evidence and the run's Actions jobs list
(`actions: read`). It validates the complete evidence schema, always
enforces the canonical six Compatibility job names independently of
classifier `expectedCompatibilityJobs`, and rejects empty, partial,
duplicated, or unknown expected sets. It rejects missing, failed,
cancelled, or unexpectedly skipped jobs, stale or mismatched evidence,
ambiguous duplicate job identities, and jobs whose `head_sha` /
`run_id` / `run_attempt` do not match the checked run. SEA or other
workflow names cannot substitute.

**Trusted-policy boundary (required before gate activation).** The
checked-out policy scripts are the only authority for classification
and aggregate validation. Untrusted PR content cannot authorize
reduced verification. Before any Owner Ruleset change that makes the
aggregate context required: (1) confirm the gate still ignores
classifier-supplied expected job lists that are empty, partial,
duplicated, or unknown; (2) confirm evidence schema and
SHA/repository/run/attempt binding reject stale artifacts; (3) confirm
cancelled and skipped cells fail the gate; (4) keep all six Compatibility
jobs running and required until a separate Owner decision enables
reduced mode. Shadow jobs remain non-Ruleset until that decision.

**Merge evidence.** PR #742 merged as `2cb71030`. Hosted PR checks on
head `ca09d370` succeeded, including all six Compatibility jobs plus
`Change impact (shadow)` and `Compatibility aggregate (shadow)`
([run 50401802466](https://github.com/vitala89/Intentloom/actions/runs/50401802466)).
Verify Main Compatibility on `2cb71030`
([run 50451489962](https://github.com/vitala89/Intentloom/actions/runs/50451489962))
succeeded, including both shadow jobs. CodeQL and Documentation on
that SHA also succeeded.
The active Protect main Ruleset still requires the six OS/Node names,
Commit and change policy, and both CodeQL names. Shadow check names
are not required.

**Observed trust gap.** Shadow jobs run on the `pull_request`
workflow, which GitHub loads from the pull-request merge ref. Those
jobs check out the pull-request commit and execute its policy
scripts. A pull request can therefore rewrite the classifier, the
aggregate gate, or the workflow that invokes them. That is acceptable
only while the six Compatibility jobs remain required and reduced
mode stays inactive. It is not acceptable for a required aggregate
gate or for any decision that skips a Compatibility cell.

**Out of scope of CI-O3.** Ruleset edits, reduced-mode activation,
CI-O4, and P2.B8. Rollback: remove the two shadow jobs and the four
scripts; restore the prior Compatibility workflow shape.

### CI-O3B — Trusted gate and Ruleset migration design

The design merged in [PR #743](https://github.com/vitala89/Intentloom/pull/743)
as `aef0040c`. Implementation is a separate pull request. It does
not edit the Ruleset or activate reduced mode.

#### Implementation record

The trusted evaluator workflow is
`.github/workflows/compatibility-evaluator.yml`. It triggers on
`workflow_run` completion of Compatibility, checks out the default
branch only, installs the trusted lockfile, and runs
`scripts/compatibility-trusted-command.mjs`. Policy scripts never
execute pull-request trees. The evaluator binds repository,
workflow path, workflow id, event, run id, attempt, PR head, base,
and tested merge commit; pages the jobs API to completion; accepts
a latest-job snapshot after partial reruns; recomputes
classification with default-branch scripts; inspects artifact
metadata only and rejects stale, future-attempt, expired, missing,
unverified, and contradictory artifacts; never treats artifact
names, downloads, or the current pull-request merge SHA as
independent merge provenance; requires the tested Compatibility
workflow file to match the trusted default-branch workflow
exactly; requires every
mandatory step to succeed; and compares verification scripts,
lockfile, and Vitest configuration with the default-branch
contract. Pull-request evaluation remains diagnostic-only.
Missing provenance is reported as unverified and never published
as success. Reduced mode and Ruleset migration stay deferred.

Publication uses a commit status named `Compatibility aggregate`
on the tested merge commit and the PR head, or on the `main` SHA
for push. The native `workflow_run` job check is named
`Evaluate Compatibility` and attaches to the default-branch SHA,
so it is not treated as pull-request Ruleset evidence. GitHub
documents that `workflow_run` job checks are not evaluated for
pull-request Rulesets, and that `GITHUB_TOKEN` Checks API runs can
remain Expected. Commit statuses can be written by any token with
`statuses: write`. Producer provenance for a required Ruleset
context is therefore not demonstrated. The trusted result stays
non-required. All six Compatibility jobs remain required and still
run. Shadow checks remain. Hosted observation of the evaluator
itself requires post-merge Verify Main, because `workflow_run`
loads only a workflow that already exists on the default branch.

#### Diagnostic scheduling follow-up

PRs #761 and #763 demonstrate that all six required Compatibility
cells and the shadow aggregate can pass while the trusted evaluator
publishes an unverified failure due to missing independent merge
provenance. The Owner approved skipping the hosted evaluator job
unless the completed Compatibility run is a same-repository push to
the default branch. The workflow run may still be recorded as
skipped; it must not allocate an evaluator runner or publish a PR
commit status. Existing PR statuses are not rewritten.

The evaluator's fail-closed policy, CLI, evidence-binding tests,
permissions, action pins, and main-push status publication remain
unchanged. No required check, Ruleset, matrix cell, shadow check,
security workflow, release gate, or reduced-mode policy changes.
Rollback is a revert of the scheduling guard and its matching test.

Validate the job-level guard in the workflow regression suite and
run the full verification gate. After Owner merge, verify a
Compatibility main-push run still evaluates and publishes its
actual verdict. On the next PR run, verify the evaluator job is
skipped and publishes no `Compatibility aggregate` PR status.
Neither a skipped diagnostic nor an unverified result is a
successful compatibility verdict.

#### Problem and requirements

CI-O3 proved a conservative classifier and a fail-closed aggregate
evaluator in shadow mode. Before that evaluator can become a required
check, or before reduced execution can skip a cell, policy execution
must be independent of untrusted pull-request changes.

Requirements:

- Trusted policy execution independent of untrusted PR workflow YAML,
  scripts, artifacts treated as code, labels, and PR text.
- Exact binding of repository, checked commit, workflow run, and run
  attempt. A result for another SHA, repository, run, or stale
  attempt is not evidence.
- Fail-closed behavior for missing, failed, cancelled, timed-out,
  unexpectedly skipped, duplicated, or unbound results.
- Safe reruns that recompute or revalidate current-attempt evidence
  and never reuse a prior attempt's artifacts as a substitute.
- An adversarial test strategy against policy and evidence
  manipulation.
- A staged Ruleset migration that preserves every existing required
  check until its replacement has been demonstrated.
- Reduced-mode activation criteria, measurable success metrics, and
  rollback. Activation remains a later Owner decision.

Non-goals: implementing the trusted evaluator in this PR; changing
the Ruleset; enabling reduced mode; skipping any of the six
Compatibility jobs; path-filtering required workflows; executing
untrusted code under `pull_request_target` or `workflow_run`;
changing product behavior, coverage thresholds, or publication.

#### Observed GitHub binding and enforcement facts

GitHub documents that `pull_request` uses the workflow from the merge
ref and sets `GITHUB_SHA` to the merge commit, while the pull-request
head SHA is `github.event.pull_request.head.sha`. Compatibility jobs
on PR #743 recorded `head_sha` equal to PR head `6000c216`. The
tested merge commit for that run is `0e64c92f`, whose parents are
base `2cb71030` and head `6000c216`. Artifact names in the current
workflow use `github.sha`. Binding only the head SHA is insufficient:
a later base movement creates a new merge commit that the previous
run did not test.

GitHub documents that required checks must pass on the commit the
pull-request status box evaluates. If the test merge commit has a
status, that merge commit must pass. If it has no status, the head
commit must pass. The trusted evaluator must record and bind PR
head, PR base, and the actual tested merge commit. A verdict for
another head, base, or merge commit is not evidence.

GitHub documents that `pull_request_target` and `workflow_run` run in
the default-branch context. Their `GITHUB_SHA` is the last commit on
the default branch. GitHub also documents that checks created by
workflow jobs satisfy a pull-request Ruleset only when the workflow
was triggered by `push`, `pull_request`, `pull_request_review`,
`pull_request_target`, `deployment`, or `deployment_status`.
`workflow_run` is not in that list. A native `workflow_run` job check
therefore cannot be assumed to satisfy a required pull-request
context.

GitHub documents that `GITHUB_TOKEN` Checks API publication can leave
a required check `Expected` even after the check run succeeded,
because the run may attach to the wrong check suite. GitHub
recommends reporting through a workflow job check, a commit status,
or a GitHub App token. Job-name uniqueness alone does not identify
the producer.

GitHub documents that a skipped job reports Success and does not
block merge, even when that job name is a required check. Keeping
the six Compatibility names required does **not** prevent a skipped
cell from merging. The earlier CI-O3B text that treated remaining
required names as a skip barrier was incorrect.

Anyone with write permission can set a status. A Ruleset can pin a
required check to one GitHub App, but GitHub Actions is one app for
every workflow in the repository. App pinning is necessary and not
sufficient.

`workflow_run` `requested` does not fire on re-run. Evaluation must
use `completed` and bind the triggering run's attempt.

The current aggregate job fetches
`/actions/runs/{id}/jobs?per_page=100` with the API default
`filter=latest`. Pagination beyond 100 jobs is not handled. A
required gate must page until complete or fail closed.

#### Proposed trusted architecture

Keep Compatibility as the untrusted execution workflow: it may run
PR code, including tests. Add a separate **trusted Compatibility
evaluator** whose workflow file is loaded only from the default
branch. Untrusted PR workflow YAML can keep the six job names and
still skip the real commands. Job names and `success` conclusions
are therefore insufficient.

Trusted execution requirements:

1. Load the evaluator workflow from the default branch only. Never
   execute head-tree scripts, lockfiles, or artifacts.
2. Identify the triggering Compatibility run by workflow `path`
   `.github/workflows/compatibility.yml`, workflow id, event
   (`pull_request` or `push`), repository, head repository, run id,
   and run attempt. A same-named job from another workflow is not
   evidence.
3. Bind PR head SHA, PR base SHA, and the tested merge commit. For
   `pull_request`, resolve the merge commit GitHub actually checked
   out. Its parents must be the bound base and head. If the merge
   commit cannot be resolved, fail closed.
4. Recompute the base/head diff with default-branch policy scripts.
5. Evaluate the latest Compatibility jobs for that run. Page the
   jobs API to completion. Step names and `success` conclusions are
   not evidence that verification ran. For each expected cell the
   evaluator must verify the actual commands and executable
   configuration, as specified below. A job that kept the required
   name and step names but replaced `pnpm test` or coverage with a
   no-op is a failure.
6. Produce the required verdict through a check whose producer can
   be proven. Prefer a dedicated job on a default-branch
   `pull_request_target` workflow, because that event is eligible
   for pull-request required checks and the job check is created in
   the correct suite. `workflow_run` may collect evidence, but its
   native job check must not be treated as a required pull-request
   context unless hosted proof shows GitHub evaluates it for the
   PR. Do not publish the required result with a `GITHUB_TOKEN`
   Checks API call unless hosted proof shows the required check
   does not remain `Expected`.
7. Least privilege: `contents: read`, `actions: read`, and
   `statuses: write` only if a commit status is the proven
   publication path. No secrets other than `GITHUB_TOKEN`. No cache
   restore from the untrusted run.

If any of these provenance or publication properties cannot be
demonstrated on this repository, retain full verification: all six
Compatibility jobs continue to run, remain required, and no cell is
skipped. The same fallback applies if command or configuration
provenance cannot be demonstrated.

#### Command and configuration provenance

A preserved job name, step name, and `success` conclusion can hide a
no-op. On current `main`, Compatibility test steps are named `Test`
or `Test with coverage`, or unnamed `run: pnpm test` on macOS, and
the executable scripts are `package.json` `"test": "vitest run"` and
`"test:coverage": "vitest run --coverage"`. A pull request can keep
those names and replace the `run:` line or the script body with
`true`, `exit 0`, or another no-op.

The trusted evaluator therefore verifies, from data only:

1. Fetch the workflow file GitHub executed for the bound run and
   tested merge commit. Compare each required job's `run` and
   `uses` values, `if` conditions, and pinned action SHAs with the
   default-branch command contract. Display names are ignored for
   this comparison.
2. Fetch the executable verification configuration from the tested
   merge commit: `package.json` scripts used by Compatibility
   (`install` is frozen-lockfile; `typecheck`, `lint`, `deps:check`,
   `format:check`, `build`, `test`, `test:coverage`), the lockfile,
   and Vitest or coverage configuration those scripts load.
3. Require those script bodies and configuration values to match
   the default-branch contract, unless a later Owner-approved
   policy version explicitly allows a reviewed change. A
   `package.json` `"test": "true"` fails even if the workflow still
   says `pnpm test`.
4. Where the Actions API or job logs expose the command that ran,
   require that command to match the contract. If the executed
   command cannot be observed and the workflow or configuration
   blobs cannot be read, fail closed.
5. Treat any change to Compatibility workflow commands, action
   pins, `package.json` verification scripts, lockfile, or test
   configuration as full verification. That classification does not
   by itself prove the commands ran; the command and configuration
   comparison still applies.

The evaluator never executes those PR files. It reads them as data
from the bound merge commit or `main` SHA. If this repository cannot
read the executed workflow, the verification configuration, or the
commands that ran, retain full verification and do not treat the
aggregate as a replacement for the six required jobs.

`push` to `main` is evaluated the same way. The checked commit is
the `main` SHA. Main verification does not reuse a PR status.

```mermaid
flowchart TD
    PR[Pull request or main push] --> C[Compatibility workflow from event ref]
    C --> J[Six OS/Node jobs run; none skipped while names stay required]
    C --> S[Shadow classifier and aggregate: non-required]
    C --> T[Default-branch trusted evaluator]
    T --> B[Bind head, base, and tested merge commit]
    T --> P[Verify workflow path, id, event, run, attempt]
    T --> D[Recompute diff with base-side policy]
    T --> R[Verify commands and verification config]
    B --> G[Fail-closed aggregate decision]
    P --> G
    D --> G
    R --> G
    G --> K[Producer-bound required check]
    K --> M[Keep six required names until skip-safe migration]
    G --> F[If provenance cannot be proven: retain full verification]
```

Rejected or deferred alternatives:

- Keep executing policy from the `pull_request` checkout. Rejected:
  the PR controls the workflow and scripts.
- Check out base-side scripts inside the `pull_request` workflow.
  Insufficient: the PR can still change that workflow YAML.
- `pull_request_target` that checks out or runs PR code. Rejected:
  GitHub documents this as a pwn-request class vulnerability.
- `workflow_run` as the required-check producer. Deferred: GitHub
  documents that `workflow_run` job checks are not evaluated for
  pull-request Rulesets. Revisit only with hosted proof that the
  published result is evaluated for the PR and bound to head, base,
  and merge commit.
- `GITHUB_TOKEN` Checks API as the required-check publisher.
  Deferred: GitHub documents that such check runs can remain
  `Expected`.
- Make the existing shadow check required. Rejected: it is
  PR-controlled and named as shadow.
- Treat remaining required job names as a barrier against skipped
  cells. Rejected: GitHub treats a skipped required job as Success.
- Organization required workflows. Unavailable as the primary
  control: this repository is a user repository.
- Rely on job name and `success` conclusion alone. Rejected: a PR
  can keep the name and skip the real steps.
- Rely on step names and step conclusions alone. Rejected: a PR
  can keep those names and replace `run:` commands or
  `package.json` test scripts with no-ops.

The trusted workflow file exists on the default branch only after
its implementation PR merges. Until then the six Compatibility jobs
remain the required Compatibility evidence. The implementation PR
itself is still gated by those six names.

#### Binding contract

Every trusted verdict records and checks:

| Field               | Source                                                             | Fail-closed rule                                                  |
| ------------------- | ------------------------------------------------------------------ | ----------------------------------------------------------------- |
| Repository          | `GITHUB_REPOSITORY` and the triggering run                         | Missing or unequal values reject                                  |
| Head commit         | PR head SHA, or `main` push SHA                                    | Job `head_sha` and evidence `headSha` must match                  |
| Base commit         | PR base SHA, or push `before` SHA                                  | Missing, null, stale, or unreliable base rejects                  |
| Tested merge commit | `pull_request` merge commit GitHub checked out                     | Parents must be the bound base and head; unresolved merge rejects |
| Workflow identity   | Path, workflow id, and event of the triggering run                 | Another workflow or event rejects                                 |
| Workflow run id     | Triggering Compatibility `run_id`                                  | Jobs and evidence from another run reject                         |
| Run attempt         | Triggering Compatibility `run_attempt`                             | Missing attempt rejects; stale artifacts reject                   |
| Check producer      | Trusted evaluator workflow path, id, event, and GitHub Actions app | Same check name from another producer rejects                     |
| Policy version      | Default-branch policy                                              | Unknown version rejects                                           |
| Required jobs       | Canonical names plus command and configuration contract            | Name, step name, or conclusion alone is insufficient              |
| Workflow commands   | Executed workflow `run`/`uses`/`if` values on the tested commit    | Mismatch, unread blob, or no-op command rejects                   |
| Verification config | `package.json` scripts, lockfile, and test/coverage configuration  | Weakened or unreadable verification config rejects                |

While reduced mode is inactive, the canonical set remains the six
current OS/Node names, including the Ubuntu Node 22 static-check
cell. After a later Owner activation, the trusted policy — not the
PR — selects the expected set. An unexecuted cell is never marked
successful. Only an accepted policy decision may treat a cell as
inapplicable, and only after reduced mode is active.

Shadow job names must not become required names. The required
trusted name is `Compatibility aggregate`, distinct from
`Compatibility aggregate (shadow)`.

#### Check-producer provenance and anti-spoofing

A required check is trusted only when all of the following hold:

- The check name is `Compatibility aggregate`.
- The producer is the default-branch trusted evaluator workflow,
  identified by path, workflow id, and eligible event.
- The GitHub App is GitHub Actions, and the Ruleset pins that app
  as the expected source. App pinning alone is not enough, because
  every repository workflow uses the same app.
- Exactly one latest check or status with that name exists on the
  evaluation commit. A second producer with the same name fails
  closed.
- The check records the bound head, base, merge commit, run id,
  and attempt.

A pull-request workflow that adds a job named
`Compatibility aggregate`, a commit status with that context, or a
replayed check from another run is spoofing. The evaluator and the
Ruleset must reject it. If this repository cannot distinguish the
trusted producer from a same-named untrusted producer, do not make
the aggregate the sole Compatibility gate and retain full
verification.

#### Fail-closed behavior and safe reruns

The trusted evaluator fails closed when any of the following holds:
Compatibility `conclusion` is not `success`; a required latest job
is missing, incomplete, failed, cancelled, timed out, or
unexpectedly skipped; job identities are duplicated; evidence schema
is incomplete; repository, head, base, merge-commit, run, attempt,
or producer binding fails;
jobs API pagination is incomplete; policy scripts are missing from
the default-branch checkout; classification cannot be recomputed;
or the published check cannot be attached to the checked SHA.

Cancelled Compatibility runs still complete `workflow_run`. The
evaluator must publish failure, not skip, so a required check cannot
remain pending as a silent pass.

Safe reruns:

- Re-run all jobs: new attempt; recompute classification; evaluate
  latest jobs for that attempt.
- Re-run failed jobs: GitHub keeps successful jobs and re-runs
  failures and dependents. The evaluator consumes the latest job
  snapshot for the run. It must not ignore a successful required job
  solely because that job's original start time belongs to an
  earlier attempt, provided `head_sha` and `run_id` still match and
  the latest conclusion is `success`. CI-O2 attempt 2 of run
  50197657808 is evidence that latest jobs can include earlier
  successful cells alongside a rerun cell.
- A partial rerun may reuse a successful producer job. The shadow
  aggregate and the trusted evaluator then accept that job's prior
  artifact only when the producer finished before the current
  attempt started. If the producer ran in the current attempt and
  the current artifact is missing, evaluation fails closed. Missing
  jobs, missing attempt start times, expired reused artifacts, and
  contradictory reused metadata also fail closed. The trusted
  evaluator still recomputes classification from the tested tree.
- A successful job from another run, another SHA, or a superseded
  PR head is never reused.
- Infrastructure reruns remain Owner or maintainer actions.
  Cancelled is never success.

#### Adversarial test strategy

Implementation of CI-O3B, after this design is approved, must add
automated tests and hosted negative evidence for at least:

- PR rewrites of classifier, gate, or Compatibility workflow YAML
  that attempt to force success, skip cells, or rename jobs. The
  trusted evaluator still uses default-branch policy and fails
  closed if required jobs are missing.
- Policy-file, workflow, lockfile, and `docs/governance/` changes
  classify as full; reduced mode cannot activate from those diffs.
- Forged change-impact JSON with a valid schema but wrong
  repository, SHA, run id, attempt, or policy version.
- Replay of a prior successful run or artifact onto a new head.
- Duplicate required job names; SEA or other workflow names used as
  substitutes; empty, partial, duplicated, or unknown expected sets.
- Missing, failed, cancelled, skipped, and `runner_id` 0 jobs.
- Path, mode, and rename attacks already covered by CI-O3, plus
  executable content disguised as docs.
- Check publication on the default-branch SHA, the head SHA only,
  or a stale merge commit after the base moved.
- Binding that accepts head SHA while ignoring base or merge
  commit, or a merge commit whose parents are not the bound pair.
- Pagination or truncated jobs payloads.
- `workflow_run` from a cancelled Compatibility run.
- Fork pull requests: evaluator still must not execute head code.
- Required job that keeps its name and `success` conclusion after
  the PR rewrites the step to skip tests or coverage.
- Required job and steps keep their names and `success`
  conclusions while the workflow `run:` line or `package.json`
  `test` / `test:coverage` script is replaced with `true`,
  `exit 0`, or another no-op. The evaluator must fail closed.
- Compatibility job produced by a different workflow path or id.
- Spoofed `Compatibility aggregate` job, commit status, or check
  run from the pull-request workflow or another app.
- Two producers publishing `Compatibility aggregate` on the same
  commit.
- Ruleset source left as any source, or pinned only to GitHub
  Actions, while an untrusted workflow emits the same name.
- Skipped required Compatibility job treated by GitHub as Success
  while the design still expected the required name to block merge.
- `workflow_run` native check assumed to satisfy a pull-request
  required context.
- `GITHUB_TOKEN` Checks API publication that leaves the required
  check `Expected`.

Hosted proof on a representative PR must show that a deliberately
weakened PR-side shadow gate cannot make `Compatibility aggregate`
succeed while a required Compatibility job failed. Until that proof
exists, the trusted check stays non-required.

#### Staged Ruleset migration

Observed Protect main required contexts on 2026-12-19:
`ubuntu-latest / Node 22`, `ubuntu-latest / Node 24`,
`macos-latest / Node 22`, `macos-latest / Node 24`,
`windows-latest / Node 22`, `windows-latest / Node 24`,
`Commit and change policy`, `Analyze (actions)`, and
`Analyze (javascript-typescript)`. Classic branch protection was
previously unreadable (403); the Owner must inspect every applicable
protection before any migration.

Stages, each requiring independent review where code changes and
explicit Owner administrative action where settings change:

1. **Design.** This CI-O3B document. No workflow or Ruleset change.
2. **Trusted evaluator implementation.** Separate PR. Shadow jobs
   remain. All current required contexts remain. Trusted check is
   published and observed, not required.
3. **Add required trusted context.** Owner adds
   `Compatibility aggregate` while keeping the six OS/Node names
   and the existing Governance and CodeQL names. Verify on a
   representative PR and on `main`.
4. **Reduced-mode implementation.** Separate reviewed PR. While
   any of the six Compatibility names remain required, those jobs
   must still run and conclude `success`. A skipped required job
   reports Success on GitHub and would not block merge. Reduced
   mode therefore cannot skip a cell until the Owner, in the same
   coordinated settings change, removes that cell's required name
   and leaves `Compatibility aggregate` required. If that
   coordination or the trusted producer proof is unavailable,
   retain full verification.
5. **Remove obsolete individual Compatibility contexts.** Only
   after reduced-mode evidence, trusted-gate evidence, producer
   proof, and a separate explicit Owner decision. Governance and
   both CodeQL contexts stay required.

Never remove a required check before its replacement has been
demonstrated on the same class of event. Never skip a still-required
Compatibility job. No agent edits Ruleset or branch-protection
settings. If trustworthy enforcement cannot be established, retain
full verification and keep the six names required.

#### Reduced-mode activation, metrics, and rollback

Reduced mode stays inactive until all of the following are true:

- CI-O3B design independently reviewed, Owner-approved, and merged.
- Trusted evaluator implemented, independently reviewed, merged,
  and verified on `main`.
- Adversarial suite green, including the hosted weakened-shadow
  negative case.
- Trusted check added to the Ruleset while the six Compatibility
  names remain required, with the expected GitHub App pinned and
  the trusted producer proven.
- Full-mode trusted verdicts agree with the six required jobs on
  representative docs-only, mixed, workflow, and product PRs, and
  on `main`, including head, base, and merge-commit binding.
- Implementation proved that skipped required jobs are not used as
  a merge barrier.
- False `reduced_candidate` count on sensitive or unknown fixtures
  is zero.
- Explicit Owner decision in a later PR to enable reduced
  execution. This design does not grant that decision.

Measurable success metrics, recorded per change class with at least
three comparable runs where CI-O6 later evaluates savings:

- Gate false-pass count: 0.
- Binding rejection of mismatched SHA, repository, run, or attempt:
  100% of fixtures.
- Cancelled or skipped required cells counted as success: 0.
- Trusted-check publication on the wrong SHA: 0.
- Eligible reduced PRs: runner execution seconds and wall-clock,
  compared with the full-mode baseline; CI-O6 retains the 20%
  execution-seconds target without lost required evidence.
- Retry and cancellation rate not worse than the CI-O2 sequential
  baseline.
- Required-check set during each migration stage matches the stage
  table above.

If eligibility is too narrow or savings are unproven, retain full
mode.

Rollback order:

1. Disable reduced execution and restore full six-cell runs.
2. Restore the six individual Compatibility contexts if they were
   removed.
3. Verify a fresh full run on `main` and both CodeQL analyses.
4. Only then remove the aggregate requirement if the trusted gate
   itself is being withdrawn.
5. Revert the affected optimization slice. Do not revert product
   code unless a product regression is independently proven.

### CI-O4 — Dependency-aware Desktop verification

Retain Desktop SEA for all possibly impacted daemon/desktop builds;
Protocol is a daemon dependency and its security contracts are not
safe to exclude by path alone. Review the actual build graph, catalog,
runtime and packaging inputs, including transitive dependencies.
Add fixtures for relevant changes and unknown paths. Use conservative
full fallback. Do not narrow existing triggers until evidence proves
safe exclusions. Keep three-platform packaging, doctor, shutdown,
integrity, Linux bundle and macOS sidecar probes when applicable.
Review Desktop Rust and Dependency Review trigger completeness,
including shared inputs. No scope reduction without Owner approval.

#### CI-O4A — Audit and design (this slice)

This slice is design only. It does not change workflow triggers,
path filters, required checks, packaging steps, security scans, or
smoke probes. Implementation requires independent review and Owner
approval of this design, then a separate pull request.

Preflight on main `2724406a` (PR #744): Compatibility
[run 50478883369](https://github.com/vitala89/Intentloom/actions/runs/50478883369)
succeeded, including all six cells and both shadow jobs. CodeQL
[run 50478883429](https://github.com/vitala89/Intentloom/actions/runs/50478883429)
and Documentation
[run 50478883383](https://github.com/vitala89/Intentloom/actions/runs/50478883383)
succeeded. The first trusted evaluator
[run 50479662450](https://github.com/vitala89/Intentloom/actions/runs/50479662450)
succeeded and published non-required `Compatibility aggregate`
success bound to run `50478883369` attempt 1. Desktop SEA, Desktop
Rust, and Dependency Review did not run on that main push, which
matches their current triggers. No unexpected failure was observed.

CI-O3B remains diagnostic-only. The trusted evaluator stays
non-required. Reduced Compatibility mode and Ruleset migration stay
deferred and are out of scope for CI-O4.

##### Current workflow audit

Verified against the workflow files on main `2724406a`.

| Workflow                | Events                              | Current path filter                                                                                                                                                                                | Jobs and checks that must stay                                                                                                                                                                                                                                                              |
| ----------------------- | ----------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop SEA Feasibility | `pull_request`, `workflow_dispatch` | workflow file, `packages/application/**`, `packages/daemon/**`, `packages/protocol/**`, `scripts/desktop/**`, `scripts/build-daemon.mjs`, `apps/desktop/**`, `pnpm-lock.yaml`, root `package.json` | Three OS jobs. Frozen install, `pnpm build`, postject integrity, `pnpm desktop:package --skip-build`, doctor protocol `1`, graceful shutdown, endpoint removal, sidecar stamp. Linux `.deb`. macOS `.app` sidecar hash match and packaged catalog. Windows packages without a Tauri bundle. |
| Desktop Rust            | `pull_request` and `push` to `main` | `apps/desktop/**`, `packages/daemon/**`, `scripts/build-daemon.mjs`, workflow file                                                                                                                 | Ubuntu `Tauri crate`: Tauri Linux deps, `tsc -b`, `scripts/build-daemon.mjs`, `cargo fmt --check`, Clippy `-D warnings`, `cargo test`. Debug launch expects `packages/daemon/dist/intentloomd.cjs`.                                                                                         |
| Dependency Review       | `pull_request`                      | root `package.json`, `pnpm-lock.yaml`, `packages/**/package.json`, `apps/**/package.json`, `Cargo.toml`, `Cargo.lock`, workflow file                                                               | `fail-on-severity: high`. Documented GHSA allow remains until vitepress ships a patched vite major.                                                                                                                                                                                         |

Desktop SEA has no `push` to `main` trigger. A merge that changes
SEA inputs is therefore not re-packaged on Verify Main unless a
later Owner decision adds that trigger. CI-O4A records the gap and
does not add the trigger.

##### Direct and transitive inputs

```mermaid
flowchart TD
    Lock[pnpm-lock.yaml / workspace manifests / tsconfig] --> Install[pnpm install --frozen-lockfile]
    Protocol[packages/protocol] --> DesktopUI[apps/desktop frontend]
    Protocol --> Application[packages/application]
    Core[packages/core] --> Application
    Adapters[packages/adapters] --> Application
    Validator[packages/validator] --> Application
    Evidence[evidence-analysis / checker / git] --> Application
    CatalogPack[catalog/packs/specialized-engineering] --> Application
    Application --> Daemon[packages/daemon]
    Protocol --> Daemon
    Daemon --> Bundle[scripts/build-daemon.mjs]
    Build[pnpm build: sync-version, tsc -b, CLI, daemon, MCP] --> Bundle
    CliMcp[packages/cli / mcp-server / evidence-provider] --> Build
    Bundle --> Sea[SEA executable + postject integrity]
    Catalog[catalog/**] --> Probe[doctor / packaged catalog]
    Sea --> Probe
    DesktopUI --> Tauri[Tauri crate + Cargo.lock]
    Rust[apps/desktop/src-tauri] --> Tauri
    Sea --> Package[desktop:package three platforms]
    Catalog --> Package
    Tauri --> Package
    Package --> Smoke[doctor, shutdown, integrity, Linux deb, macOS sidecar]
    Manifests[package.json / Cargo.toml / lockfiles] --> DepReview[Dependency Review]
```

Daemon compile graph, from `packages/daemon/package.json`,
`packages/daemon/tsconfig.json`, `packages/application/package.json`,
and `packages/application/tsconfig.json`:

- Direct daemon dependencies: `@intentloom/application`,
  `@intentloom/protocol`.
- Application dependencies: adapters, core, evidence-analysis,
  evidence-checker, evidence-git, protocol, validator, `yaml`.
- Application TypeScript project also references
  `catalog/packs/specialized-engineering`.
- `packages/daemon/src/bin.ts` imports application outputs, so a
  daemon bundle rebuild consumes the application graph.
- Desktop UI depends on `@intentloom/protocol` only among workspace
  packages. Vite aliases come from `scripts/workspace-source-aliases.mjs`.
- Packaging resources in `tauri.packaging.conf.json`:
  `resources/intentloomd*` and `../../../catalog`.
- SEA probe and Rust `catalog_root` both require `catalog/`.
- `pnpm build` also runs `scripts/sync-version.mjs`,
  `scripts/build-cli.mjs`, and `scripts/build-mcp.mjs`. CLI and MCP
  consume evidence-provider. Those packages are workspace-build
  inputs for Desktop SEA even though they are outside the daemon
  TypeScript graph.
- Rust crate inputs: `apps/desktop/src-tauri/**`, `Cargo.toml`,
  `Cargo.lock`, Tauri Linux packages, and the debug daemon bundle.
- Third-party packaging input: `postject@1.0.0-alpha.6` with a
  pinned SHA-512 check. That tarball is not in `pnpm-lock.yaml`.

##### Missing trigger coverage

These inputs can change Desktop packaging, the daemon bundle, Rust
launch, or dependency review without matching the current filters.

Desktop SEA currently misses:

- `packages/core/**`, `packages/adapters/**`, `packages/validator/**`
- `packages/evidence-analysis/**`, `packages/evidence-checker/**`,
  `packages/evidence-git/**`
- `catalog/**`
- `scripts/sync-version.mjs`, `scripts/build-cli.mjs`,
  `scripts/build-mcp.mjs`, `scripts/workspace-source-aliases.mjs`
- `packages/cli/**`, `packages/mcp-server/**`,
  `packages/evidence-provider/**` as `pnpm build` inputs
- `pnpm-workspace.yaml`, `tsconfig.json`, `tsconfig.base.json`,
  package `tsconfig.json` files
- nested `packages/*/package.json` and `apps/desktop/package.json`
  except insofar as the lockfile or root manifest also changes
- `push` to `main`

Desktop Rust currently misses:

- protocol, application, and the rest of the daemon compile graph
- `catalog/**`
- lockfile, root and nested manifests, workspace file, tsconfig
- `scripts/sync-version.mjs`

Dependency Review currently misses:

- `pnpm-workspace.yaml`
- source-only changes, which is correct: review is for manifest and
  lockfile edits

The lifecycle table in `docs/governance/ENGINEERING_LIFECYCLE.md`
understates Desktop Rust triggers (`apps/desktop/**` only) relative
to the workflow file. Correct that table in the implementation PR
if triggers change.

##### Safe exclusions

An exclusion is safe only when every current job input is proven
untouched. Until fixtures prove that, keep the current filters and
add missing inputs. Do not drop a path that is already covered.

Candidate later exclusions, after fixtures and Owner approval:

- `docs/**` other than files consumed by packaging or catalog
- repository `tests/**` Vitest files that are not Tauri or SEA
  scripts
- `PROJECT_STATE.md`, `DUTY_WATCH.md`, and journal archives
- unrelated workflows other than the three audited files

Not safe to exclude by path alone:

- `packages/protocol/**`
- `catalog/**`
- lockfiles, manifests, workspace file, TypeScript project files
- packaging scripts, postject pin, Tauri config, Cargo files
- unknown paths, renames, deletions, mode changes, missing base

CLI, MCP, and evidence-provider stay SEA-relevant while the job
runs `pnpm build`. A later slice may isolate daemon-only build
only after proving `--skip-build` packaging does not hide a
workspace build break that Compatibility would still catch. Even
then, do not skip SEA solely because Compatibility built.

##### Duplicated verification

Observed overlap, not a license to remove a check:

- Compatibility already typechecks, builds, and tests the workspace
  on six cells. That does not replace SEA packaging smoke, Rust
  fmt/Clippy/test, or Dependency Review.
- Desktop SEA and Desktop Rust both install Node, pnpm, Rust, and
  Linux Tauri libraries, and both produce a daemon artifact.
- Desktop SEA runs full `pnpm build`. Desktop Rust runs `tsc -b`
  and `scripts/build-daemon.mjs` only.
- Root `package.json` and `pnpm-lock.yaml` trigger SEA today, but
  not Desktop Rust, so a lockfile change can skip `cargo test`.

CI-O4 implementation may add missing triggers. It must not merge
the three workflows, drop an OS from SEA, or treat Compatibility
success as a substitute for packaging, Rust, or dependency review.

##### Conservative impact policy

Policy version proposed: `ci-o4a-1`. Not active.

For each pull request or `main` push, classify the exact base/head
path set. Ignore PR body, labels, and agent claims.

Run the applicable workflow in full when any of these hold:

- a path is in that workflow's current filter or in the missing
  input sets above
- a lockfile, manifest, workspace, tsconfig, catalog, packaging,
  Rust, protocol, daemon, application, or reverse-dependency path
  changed
- the path is unknown, the base is missing, or the diff includes a
  rename, deletion, executable, symlink, or gitlink
- the workflow file or this policy changed
- classification cannot be proven

Skip a path-filtered workflow only when every changed path is in
the reviewed exclusion allowlist and no fail-closed condition
holds. Mixed changes run the workflow. `workflow_dispatch` always
runs SEA. Unknown classification is full execution of the affected
workflow, not a skip.

##### Native path-filter limits and conservative fallback

GitHub evaluates workflow `paths` and `paths-ignore` before any job
starts. A workflow that does not start cannot run jobs, upload
evidence, or execute an in-workflow fallback. Absence of a run is
not a passed check. If those checks later become required, GitHub
leaves a path-skipped required check Pending and blocks merge.

GitHub documents these change-detection limits for filtered
`push` and `pull_request` events
([workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#onpushpull_requestpull_request_targetpathspaths-ignore)):

- Pull requests use a three-dot diff against the last sync with
  the base branch. Pushes to an existing branch use a two-dot
  diff of head and base. Those comparisons can disagree with an
  exact `git diff` of the tested SHAs.
- If a push contains more than 1,000 commits, GitHub starts the
  workflow even when path filters are present.
- If generating the diff times out, GitHub starts the workflow
  even when path filters are present. That native start is not
  evidence that the jobs succeeded.
- If the generated diff contains more than 3,000 files and the
  matching paths are not in the first 3,000 returned files, the
  workflow does not run. Truncated file lists may omit matching
  paths.
- Tag pushes do not evaluate path filters.
- An empty changed-file list does not start a path-filtered
  workflow.

Observed community reports also describe silent skips when a
matching path falls outside an earlier truncated file list,
including lists shorter than 3,000 files. Native GitHub behavior
and the desired fail-closed policy are different:

- Native: a diff-generation timeout starts the workflow; a
  truncated returned file list is matched only against the files
  GitHub actually returned, so a matching path may be omitted
  and the workflow may skip.
- Desired policy: truncated, timed-out, unordered, or otherwise
  incomplete detection retains full verification coverage. A
  timeout start still needs the jobs to run and succeed. A
  truncated skip is unproven, not passed.

Simulated fixtures record native matching and policy assertions.
They do not prove hosted workflow execution.

Because native path filtering can prevent the workflow from
starting, conservative fallback cannot live only inside that
workflow. The fail-closed rule is:

1. If change detection is incomplete, unknown, or disagrees with
   an exact base/head `git diff`, the applicable Desktop SEA,
   Desktop Rust, and Dependency Review workflows must start and
   run their full current jobs.
2. A path-filtered workflow that did not start is not evidence
   that packaging, Rust, or dependency review passed.
3. CI-O4 implementation may widen native path filters so missing
   inputs start the workflow. Widening is coverage repair. It is
   not an exclusion and not a skip.
4. Future conditional execution is a separate optimization. It
   may skip jobs only after the workflow has started, after a
   complete exact-SHA diff is available, and after Owner approval
   of proven exclusions. It must not use native path filters as
   the skip mechanism, because a non-started workflow cannot fall
   back.
5. Until exclusions and complete detection are proven, retain the
   current verification jobs whenever the workflow starts, and do
   not treat a GitHub path skip as success.

Full-verification fallback therefore has two layers. If the
workflow starts and impact cannot be computed, run Desktop SEA on
all three platforms, Desktop Rust, and Dependency Review in full.
If native path filtering prevented the workflow from starting
while detection was incomplete or a relevant input may have
changed, that skip is a coverage failure: the later implementation
must start the workflow, not invent a passing result. Never
convert a cancelled, skipped, or absent applicable job into
success.

##### Trigger widening versus later conditional execution

These are different changes and stay in different pull requests.

- **Safe trigger widening** adds missing input paths to the
  existing native filters, or otherwise makes the workflow start
  for changes that can affect its jobs. It preserves every
  current job, platform, smoke probe, and security threshold.
  CI-O4 implementation may do this after this design is approved.
- **Conditional execution optimization** would start a workflow
  and then skip jobs after classification. It is out of scope for
  CI-O4. It requires a started workflow, complete change
  detection, proven exclusions, fixtures, and a later Owner
  decision. It must keep CI-O3B diagnostic-only and must not
  weaken Compatibility, CodeQL, packaging, Rust, or Dependency
  Review.

CI-O4 does not add `paths-ignore` exclusions and does not narrow
a current filter. If a safe exclusion cannot be proven, retain
full verification coverage.

##### Trigger matrix

| Change class                                                                | Desktop SEA                              | Desktop Rust                                       | Dependency Review                                              |
| --------------------------------------------------------------------------- | ---------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------- |
| Current SEA paths                                                           | Run three platforms                      | Run if daemon, Desktop, or build-daemon also match | Run if manifests or lockfile match                             |
| Transitive daemon graph, catalog, tsconfig, workspace, CLI/MCP build inputs | Run (coverage gap today)                 | Run (coverage gap today except daemon)             | No, unless a manifest changed                                  |
| `apps/desktop/**` including Rust and frontend                               | Run                                      | Run                                                | Run if `apps/**/package.json` or Cargo files match             |
| Lockfile or root `package.json`                                             | Run                                      | Run (gap today)                                    | Run                                                            |
| Nested package or app manifest, Cargo manifest or lock                      | Run if packaging install can change      | Run if Cargo or daemon install can change          | Run                                                            |
| Docs-only, journal-only, or Vitest-only after proven fixtures               | Skip only after Owner-approved exclusion | Skip only after Owner-approved exclusion           | Skip                                                           |
| Unknown path, missing base, policy or workflow edit                         | Full fallback                            | Full fallback                                      | Full fallback                                                  |
| Incomplete, truncated, or timed-out GitHub diff                             | Start and run full jobs                  | Start and run full jobs                            | Start and run full jobs                                        |
| Path filter prevented start while detection was incomplete                  | Coverage failure; must start, not pass   | Coverage failure; must start, not pass             | Coverage failure; must start, not pass                         |
| `workflow_dispatch`                                                         | Run                                      | Not applicable                                     | Not applicable                                                 |
| `push` to `main`                                                            | Not triggered today; record gap          | Run on current filter; expand with missing inputs  | Not triggered; PR-only by design unless Owner adds main review |

When SEA runs, keep all of: Ubuntu, macOS, Windows; postject
integrity; doctor protocol `1`; graceful shutdown; endpoint
removal; sidecar files and stamp; Linux `.deb`; macOS `.app`
sidecar hash and packaged catalog probe.

##### Implementation constraints

A later CI-O4 implementation PR may widen path filters to close
coverage gaps. Widening is not conditional execution and is not
an exclusion. It may not narrow a current filter until the
fixtures below pass and the Owner approves the exclusion. It must
not use native path filters as a fail-closed skip, change
Rulesets, activate reduced Compatibility mode, or treat CI-O3B as
a merge gate. If complete change detection or a safe exclusion
cannot be proven, retain full verification coverage.

##### Regression fixtures

Add table-driven fixtures before any trigger edit:

- protocol-only, application-only, daemon-only, Desktop UI-only,
  Rust-only, catalog-only
- core, adapters, validator, each evidence package used by
  application
- CLI-only, MCP-only, evidence-provider-only
- `catalog/packs/specialized-engineering` TypeScript
- lockfile-only, nested `package.json`-only, `pnpm-workspace.yaml`
- `Cargo.toml`-only, `Cargo.lock`-only
- `scripts/desktop/**`, `scripts/build-daemon.mjs`,
  `scripts/sync-version.mjs`, workspace aliases
- docs-only, `tests/**`-only, mixed docs plus protocol
- rename out of an allowlist, deletion, unknown extension, missing
  base
- workflow-file edit for each of the three workflows
- more than 3,000 changed files, with a matching Desktop or
  manifest path outside the first returned files
- truncated or incomplete GitHub file list while an exact
  `git diff` still shows a catalog, lockfile, or daemon-graph
  change
- three-dot pull-request diff versus two-dot push diff for the
  same head, when those comparisons disagree
- push of more than 1,000 commits, and diff-generation timeout
- path-filtered workflow that did not start; assert that absence
  is not recorded as passed
- docs-only change that current filters skip; assert this remains
  an unproven exclusion until Owner-approved fixtures exist
- mixed docs plus truncated unknown remainder; full fallback

Each fixture records expected SEA, Desktop Rust, and Dependency
Review execution. A fixture that expects skip must also show that
no packaging, catalog, Rust, or manifest input changed, and that
change detection was complete. A fixture for a non-started
path-filtered workflow must fail closed rather than treat the
missing run as success.

##### Measurable acceptance criteria

Design acceptance for CI-O4A:

- This document contains the audit, dependency diagram, trigger
  matrix, conservative policy, fixtures, rollback, and the
  diagnostic-only CI-O3B record.
- The design states that native path filtering can prevent a
  workflow from starting, that a non-started workflow cannot fall
  back, and that incomplete GitHub diffs retain full coverage.
- Trigger widening and later conditional execution are separate.
- No workflow trigger, required check, packaging step, or security
  threshold changes in the design PR.

Implementation acceptance, later:

- Every missing-input fixture starts the previously omitted
  workflow.
- Every proven exclusion fixture skips only the workflows whose
  inputs are untouched.
- Unknown or mixed fixtures run full applicable verification.
- Truncated, timed-out, or otherwise incomplete diffs start the
  applicable workflows and run full jobs. That is the desired
  fail-closed policy. Native GitHub already starts a workflow
  when diff generation times out. Native GitHub may skip a
  workflow when a truncated file list omits a matching path.
- A path-filtered workflow that did not start is not accepted as
  passed verification.
- SEA still runs three platforms and the existing smoke and
  integrity assertions.
- Desktop Rust still runs fmt, Clippy, and `cargo test`.
- Dependency Review still fails on high severity except the
  documented GHSA allow.
- Cancelled applicable jobs are not treated as passed.
- Hosted evidence exists for at least one protocol change, one
  catalog change, one lockfile change, and one docs-only change.

##### Rollback

Revert the CI-O4 implementation commit or restore the previous
workflow files. Keep current packaging, Rust, and Dependency
Review steps. Do not revert product code unless a product
regression is independently proven. If a widened trigger causes
runner contention, restore the previous filter only after Owner
review; do not drop a newly covered security or packaging input
without a replacement check.

##### Out of scope

Workflow edits, Ruleset edits, reduced Compatibility mode, CI-O3B
activation as a required check, CI-O5, CI-O6, and P2.B8.

#### CI-O4B — Trigger coverage repair

Merged in [PR #746](https://github.com/vitala89/Intentloom/pull/746)
as `5561454e`. Verify Main on that SHA succeeded: Compatibility
[run 50510724053](https://github.com/vitala89/Intentloom/actions/runs/50510724053)
with all six cells and both shadow jobs, CodeQL
[run 50510724171](https://github.com/vitala89/Intentloom/actions/runs/50510724171),
Documentation
[run 50510724096](https://github.com/vitala89/Intentloom/actions/runs/50510724096),
Desktop Rust
[run 50510724104](https://github.com/vitala89/Intentloom/actions/runs/50510724104),
and trusted evaluator
[run 50511557621](https://github.com/vitala89/Intentloom/actions/runs/50511557621).
Desktop SEA did not run on that main push, matching its current
triggers.

This slice widens native path filters. It does not add
`paths-ignore`, does not narrow a current filter, does not skip
jobs after a workflow starts, and does not add a Desktop SEA
`push` to `main` trigger.

Covered additions:

- Desktop SEA: transitive daemon packages, `catalog/**`, CLI/MCP
  and evidence-provider workspace-build inputs, nested manifests,
  `pnpm-workspace.yaml`, TypeScript project files, and the
  `sync-version`, `build-cli`, `build-mcp`, and workspace-alias
  scripts.
- Desktop Rust, on pull requests and `main` pushes: the daemon
  compile graph, `tsc -b` project references, catalog, lockfile,
  manifests, workspace file, TypeScript project files,
  `scripts/sync-version.mjs`, and
  `scripts/workspace-source-aliases.mjs`.
- Dependency Review: `pnpm-workspace.yaml`.

Every previous path, platform, job, smoke probe, integrity
assertion, security threshold, and action pin stays in place.
CI-O3B remains diagnostic-only. Reduced Compatibility mode and
Ruleset migration stay deferred.

Regression fixtures live in
`tests/desktop-workflow-trigger-coverage.test.ts` and
`tests/desktop-workflow-trigger-evidence.test.ts`. They simulate
native matching for Desktop SEA, Desktop Rust, and Dependency
Review, including incomplete diffs, missing base, unknown paths,
and absent runs. They assert that missing-input, mixed, rename,
deletion, and workflow-file changes start the applicable workflow
when the simulated changed-file list is complete. Docs-only and
`tests/**`-only native skips remain unproven exclusions. Absent,
cancelled, or skipped applicable jobs are not passed. Simulated
fixtures are not hosted workflow execution evidence.

Unresolved limitations:

- GitHub evaluates `paths` before any job starts. A workflow that
  does not start cannot fall back.
- If generating the diff times out, GitHub starts the workflow.
  Native start is not a passed check until the jobs succeed.
- If a truncated file list omits a matching path, including lists
  shorter than 3,000 files in community reports, the workflow
  does not run. Widening filters does not close that detection
  gap. A truncated skip is unproven, not passed.
- Pull-request three-dot diffs and push two-dot diffs can disagree.
- Desktop SEA still does not re-run on Verify Main.
- Isolated hosted evidence for protocol-only, catalog-only,
  lockfile-only, and docs-only changes on the repaired filters
  was collected on Owner-approved temporary validation pull
  requests against `ci/desktop-trigger-coverage`. Exact SHAs,
  changed paths, run IDs, and job conclusions are recorded on
  PR #746. Those native skips remain unproven, not passed. This
  implementation pull request also changes the workflow files, so
  its own hosted runs are workflow-file evidence in addition to
  the isolated validation runs.

Those cases remain coverage failures or unproven results, not
passed checks. Universal fail-closed startup needs a later
Owner-approved mechanism that does not rely on native path
filters as the skip decision.

### CI-O5 — Reporting benchmark efficiency

Execute each requested benchmark sample set once, retain structured
JSON and render the human-readable summary from that exact result.
Preserve warmup, sample count, artifacts and reporting-only status.
Consider reduced PR observation plus scheduled/manual full matrix
only after reviewing benchmark comparability and consumer contracts.

#### CI-O5 implementation

This slice keeps the six OS/Node cells, one warm-up, three measured
samples, artifact names, JSON schema, environment metadata, existing
triggers, `continue-on-error: true`, and reporting-only job names.
Each cell runs `matrix-observation` once with `--json`, writes the
existing artifact file, then renders the human-readable summary from
that same file through `scripts/harness-benchmark-report.mjs`. The
report script reuses `validateHarnessBenchmarkResult` and the single
CLI formatter `formatHarnessBenchmarkResult`. It rejects malformed
JSON and contract failures. `invalid` keeps exit code 2 after the
summary is printed. `unsupported` and `inconclusive` keep their
status text and exit 0, matching the CLI. The workflow path filter
adds the report script and keeps every previous path. No threshold,
required gate, reduced matrix, new dependency, or public CLI flag is
added. Reduced PR observation remains deferred.

Regression coverage lives in
`tests/harness-benchmark-report.test.ts`. The tests require a single
`harness benchmark` invocation, one formatter implementation,
JSON-to-summary consistency, visible `unsupported` and
`inconclusive` statuses, and rejection of malformed results.
`continue-on-error` is not treated as successful execution. Savings
are not claimed from this slice; CI-O6 records the measurement.

Rollback: restore the previous two-step benchmark commands in
`.github/workflows/harness-benchmark.yml` and remove the report
script. Do not change Compatibility, Rulesets, or product packages.

### CI-O6 — Evaluation and closure

Compare at least three representative baseline and candidate runs
per relevant change class using the same commands, warm/cold cache
labels and comparable runner conditions. Record median wall-clock
time, queue time, runner execution seconds, retry/cancellation rate
and required checks. Include PR and actual main evidence. Report
outliers and do not claim a cost saving from execution seconds.

Target: at least 20% lower runner execution for eligible reduced PRs
without lost required evidence. From #737, removing Windows/macOS
Node 24 would save 515 of 1,645 s (31.3%) before other changes.
That is an illustrative upper-level calculation, not a measured
candidate or a promised wall-clock improvement. Safe deduplication
should also benefit full-mode runs. If reduced eligibility is too
narrow or savings are not proven, retain full mode and close only
the safely validated improvements.

#### CI-O6 measurement record (2026-12-19, corrected 2026-12-20)

Preflight: `main` `bd5223556ec7fa7f41c0edd6a4bdf39ed9e59e9c`
(PR #751). Compatibility
[run 50547627938](https://github.com/vitala89/Intentloom/actions/runs/50547627938)
attempt 1 succeeded, including all six cells and both shadow jobs.
CodeQL
[run 50547627963](https://github.com/vitala89/Intentloom/actions/runs/50547627963),
Documentation
[run 50547627945](https://github.com/vitala89/Intentloom/actions/runs/50547627945),
and Desktop Rust
[run 50547627955](https://github.com/vitala89/Intentloom/actions/runs/50547627955)
succeeded. Trusted evaluator
[run 50548443337](https://github.com/vitala89/Intentloom/actions/runs/50548443337)
succeeded and published `Compatibility aggregate` as
`bound run 50547627938 attempt 1`. Governance remains
pull-request only. Harness Performance Benchmark does not run on
`main` push. Desktop SEA still has no `main` push trigger.

Method. Source data are the GitHub Actions run and job records
for the listed run IDs, plus the retained job logs. Wall-clock is
the measured attempt's earliest job `created_at` to latest job
`completed_at`. Queue for one job is `started_at` minus
`created_at`. A run's queue median and queue max use the six
matrix jobs. Six-cell seconds sum successful matrix job
`started_at` to `completed_at`. Shadow seconds sum the two shadow
jobs when those jobs exist. A median of an odd count is the middle
sorted value. A median of an even count is the arithmetic mean of
the two central values. Each median below lists the source values
in table order. Mixed-attempt reruns are excluded from wall and
queue medians because the latest-attempt job timestamps are not a
single attempt. Cancelled jobs are not passes. Execution seconds
are not billing and are not a cost saving.

Comparable commands. Before CI-O1, every Compatibility cell ran
`pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`,
`pnpm deps:check`, `pnpm format:check`, `pnpm build`, and
`pnpm test`, with Ubuntu Node 22 running `pnpm test:coverage`.
After CI-O1, Ubuntu Node 22 still runs lint, `deps:check` and
format. The other cells keep install, typecheck, build and test.
Windows and Ubuntu cells skip the named Lint, Dependency graph
and Format steps. The sampled macOS Node 24 candidate logs omit
those static steps. Harness Performance Benchmark baseline cells
ran `harness benchmark --profile matrix-observation --warmup 1
--samples 3 --json` and then ran the same profile again without
`--json`. Candidate cells ran the JSON command once and rendered
`scripts/harness-benchmark-report.mjs`.

Cache and runners. Every sampled matrix job log was retained.
Baseline Compatibility and baseline benchmark cells restored a
warm pnpm cache. Candidate Compatibility and candidate benchmark
cells also restored a warm pnpm cache, except the lockfile-only
validation run recorded below. No cold-cache Compatibility sample
was observed in the timing classes. All sampled jobs used
GitHub-hosted runners. Image names stayed `ubuntu-26.04`,
`windows-2025-vs2026` and `macos-26-arm64`. Image versions changed
between the baseline window and most candidate runs, and some
candidate runs mixed two macOS image versions. Runner labels are
comparable. Image versions are not identical, so cross-era
wall-clock differences are not treated as proven timing savings.

Unavailable evidence. No protocol product pull request landed
after CI-O1, so a same-class protocol candidate median is
unavailable. Isolated protocol-only validation is coverage
evidence, not a protocol product candidate. Billing amounts,
reduced-mode execution, and native truncated-diff skips were not
measured. Mixed-attempt wall-clock and queue values are
unavailable from the latest-attempt job timestamps.

Change classes kept separate: protocol Compatibility PRs, docs
Compatibility PRs, workflow-change Compatibility PRs, `main`
Compatibility pushes, Harness Performance Benchmark PRs, and
Desktop trigger coverage. Later six-cell totals are not a
same-class protocol product comparison.

Required checks remain the six Compatibility OS/Node names,
Commit and change policy, and both CodeQL names. Shadow jobs and
the trusted aggregate stay non-required. Full Compatibility still
runs on every sampled PR and `main` push.

##### Comparable Compatibility samples

Protocol PR baseline, all successful attempt 1. Primary median
set is PR #735, #736 and #737. PR #734 is listed and also shown
in the four-run median.

| Run                                                                                    | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| -------------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [49672527073](https://github.com/vitala89/Intentloom/actions/runs/49672527073) PR #737 | `a40d73e2e3d9248d0cfe639d5fc10d3ad6df5a2f` | 1       | 442    | 2 / 3                | 2/1/2/3/3/2                              | 1,645      | 0        |
| [49605937438](https://github.com/vitala89/Intentloom/actions/runs/49605937438) PR #736 | `af739f7a2391e12303dfd3fa0c459d6b69f52a00` | 1       | 1,220  | 2.5 / 602            | 2/2/5/1/602/3                            | 1,589      | 0        |
| [49568962763](https://github.com/vitala89/Intentloom/actions/runs/49568962763) PR #735 | `00b87e0ac7364d7ff7024b9687a7a8f3106f4928` | 1       | 436    | 2 / 3                | 2/2/2/2/2/3                              | 1,766      | 0        |
| [49557112959](https://github.com/vitala89/Intentloom/actions/runs/49557112959) PR #734 | `f374f029399980c2480823f665a2ddbe8e08f968` | 1       | 529    | 2.5 / 3              | 2/3/2/2/3/3                              | 1,714      | 0        |

Primary protocol median, source values 442, 1,220 and 436:
wall 442 s. Six-cell source 1,645, 1,589 and 1,766: median
1,645 s. Queue-median source 2, 2.5 and 2: median 2 s.
Queue-max source 3, 602 and 3: median 3 s. Including #734,
wall source 442, 1,220, 436 and 529: median 485.5 s. Six-cell
source 1,645, 1,589, 1,766 and 1,714: median 1,679.5 s.
PR #736 is the wall-clock outlier from a 602 s macOS Node 22
queue. Protocol candidate median: unavailable.

Docs PR baseline, all successful attempt 1:

| Run                                                                                    | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| -------------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [49687120868](https://github.com/vitala89/Intentloom/actions/runs/49687120868) PR #738 | `c24fb041066083815ec4779ea7984019ea9df12b` | 1       | 1,237  | 3 / 604              | 3/2/2/3/3/604                            | 1,788      | 0        |
| [49417334364](https://github.com/vitala89/Intentloom/actions/runs/49417334364) PR #732 | `54a9311a649a7d772de2fef48223fb7e95780cb0` | 1       | 1,524  | 2.5 / 603            | 1/2/3/2/603/303                          | 1,793      | 0        |
| [49141300294](https://github.com/vitala89/Intentloom/actions/runs/49141300294) PR #727 | `f5aa77d64d13d97e675439c2f92372a6049a9076` | 1       | 569    | 2 / 3                | 2/2/3/2/2/3                              | 1,541      | 0        |

Docs baseline median, wall source 1,237, 1,524 and 569:
median 1,237 s. Six-cell source 1,788, 1,793 and 1,541:
median 1,788 s. Queue-median source 3, 2.5 and 2: median
2.5 s. Queue-max source 604, 603 and 3: median 603 s.

`main` baseline, attempt 1 successes:

| Run                                                                                 | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| ----------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [49682391028](https://github.com/vitala89/Intentloom/actions/runs/49682391028) #737 | `34a8595372e5fb739bd365749c9130952a67f567` | 1       | 695    | 2.5 / 7              | 2/7/3/2/4/2                              | 1,798      | 0        |
| [49423933375](https://github.com/vitala89/Intentloom/actions/runs/49423933375) #732 | `f7e8484dafb6041c047bb570c0aa9217944c4b78` | 1       | 1,421  | 2 / 604              | 1/2/2/1/303/604                          | 1,689      | 0        |
| [49342611668](https://github.com/vitala89/Intentloom/actions/runs/49342611668) #730 | `9e007d6c8f59bcf5ff138d182b8a92676cc24231` | 1       | 1,124  | 1.5 / 602            | 1/1/2/1/602/3                            | 1,666      | 0        |

`main` baseline median, wall source 695, 1,421 and 1,124:
median 1,124 s. Six-cell source 1,798, 1,689 and 1,666:
median 1,689 s. Queue-median source 2.5, 2 and 1.5: median
2 s. Queue-max source 7, 604 and 602: median 602 s.

Docs PR candidates after CI-O1, all successful attempt 1.
This set replaces the earlier docs-candidate median that mixed
in a docs-only validation branch.

| Run                                                                                          | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| -------------------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [50193334887](https://github.com/vitala89/Intentloom/actions/runs/50193334887) CI-O1 handoff | `46165c5a02e77945a89161d4602c45e07d32f8ad` | 1       | 837    | 2 / 302              | 2/2/2/2/302/3                            | 1,400      | 0        |
| [50456875622](https://github.com/vitala89/Intentloom/actions/runs/50456875622) PR #743       | `65f10476808e550eebda05c86e2df89c9924aca8` | 1       | 515    | 3 / 5                | 5/5/2/1/2/4                              | 1,604      | 16       |
| [50484228001](https://github.com/vitala89/Intentloom/actions/runs/50484228001) PR #745       | `46cb6a70233c82de87fc10ee1648d1cc4a1300d1` | 1       | 621    | 2 / 17               | 6/17/2/2/2/2                             | 1,656      | 16       |

Docs candidate median, wall source 837, 515 and 621:
median 621 s. Six-cell source 1,400, 1,604 and 1,656:
median 1,604 s. Queue-median source 2, 3 and 2: median 2 s.
Queue-max source 302, 5 and 17: median 17 s. The CI-O1
handoff run is the queue outlier at 302 s and predates the
shadow jobs.

`main` candidates after CI-O3, attempt 1 successes:

| Run                                                                                 | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| ----------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [50451489962](https://github.com/vitala89/Intentloom/actions/runs/50451489962) #742 | `2cb710309af8d9e71d58c2edc12e9c589cc30973` | 1       | 487    | 2 / 6                | 6/6/2/2/2/2                              | 1,601      | 17       |
| [50458391327](https://github.com/vitala89/Intentloom/actions/runs/50458391327) #743 | `aef0040c1b56077d98fc1acb06e164cc3a6fae6e` | 1       | 541    | 2 / 21               | 21/6/1/2/2/2                             | 1,695      | 19       |
| [50478883369](https://github.com/vitala89/Intentloom/actions/runs/50478883369) #744 | `2724406a875e22ec5033ae6adea2236e6bc919d7` | 1       | 498    | 2.5 / 7              | 7/5/2/3/2/2                              | 1,561      | 14       |
| [50487012142](https://github.com/vitala89/Intentloom/actions/runs/50487012142) #745 | `efa5f0b424ae70d8cf15cbd108661955a7f0f8f1` | 1       | 473    | 2.5 / 6              | 6/6/3/2/2/2                              | 1,592      | 22       |
| [50510724053](https://github.com/vitala89/Intentloom/actions/runs/50510724053) #746 | `5561454e6c25bc4faf5ae7ffa87c900d9d3855af` | 1       | 483    | 3 / 7                | 6/7/3/2/3/3                              | 1,653      | 16       |
| [50547627938](https://github.com/vitala89/Intentloom/actions/runs/50547627938) #751 | `bd5223556ec7fa7f41c0edd6a4bdf39ed9e59e9c` | 1       | 486    | 2.5 / 7              | 6/7/2/2/2/3                              | 1,653      | 16       |

`main` candidate median, wall source 487, 541, 498, 473, 483
and 486: median 486.5 s. Six-cell source 1,601, 1,695, 1,561,
1,592, 1,653 and 1,653: median 1,627 s. Queue-median source
2, 2, 2.5, 2.5, 3 and 2.5: median 2.5 s. Queue-max source 6,
21, 7, 6, 7 and 7: median 7 s. Shadow source 17, 19, 14, 22,
16 and 16: median 16.5 s.

Workflow-change PR candidates after CI-O1, all successful
attempt 1. These runs changed CI. They are not protocol
product candidates.

| Run                                                                                    | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| -------------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [50188276438](https://github.com/vitala89/Intentloom/actions/runs/50188276438) PR #739 | `b953df2f2e364c7ccce8b4ad3cd9db0a4fa5985c` | 1       | 459    | 3 / 10               | 10/6/2/2/3/3                             | 1,398      | 0        |
| [50194676038](https://github.com/vitala89/Intentloom/actions/runs/50194676038) PR #741 | `450e4dace4db5ce88f075dc72b9500237628ec5e` | 1       | 629    | 4.5 / 13             | 13/6/3/3/2/6                             | 1,674      | 0        |
| [50401802466](https://github.com/vitala89/Intentloom/actions/runs/50401802466) PR #742 | `ca09d370e42000f260afeaeb72aedf8f09646d85` | 1       | 478    | 3.5 / 7              | 7/6/2/2/4/3                              | 1,524      | 11       |
| [50477767685](https://github.com/vitala89/Intentloom/actions/runs/50477767685) PR #744 | `d88db4216dd3c67e362bfbf0dbc394862f031082` | 1       | 529    | 2.5 / 6              | 6/6/1/3/2/2                              | 1,747      | 17       |
| [50509343689](https://github.com/vitala89/Intentloom/actions/runs/50509343689) PR #746 | `3f3fe1066b099d2ab06f5b79912c8e121fc08c75` | 1       | 440    | 2.5 / 7              | 6/7/2/2/3/2                              | 1,639      | 17       |
| [50523725006](https://github.com/vitala89/Intentloom/actions/runs/50523725006) PR #751 | `90db77ffcac00d292aa890dc158778c47a762aba` | 1       | 566    | 2.5 / 6              | 5/6/2/2/2/3                              | 1,561      | 14       |

Workflow-change candidate median, wall source 459, 629, 478,
529, 440 and 566: median 503.5 s. Six-cell source 1,398,
1,674, 1,524, 1,747, 1,639 and 1,561: median 1,600 s.
Queue-median source 3, 4.5, 3.5, 2.5, 2.5 and 2.5: median
2.75 s. Queue-max source 10, 13, 7, 6, 7 and 6: median 7 s.

Additional successful attempt 1 rows, excluded from the class
medians above:

| Run                                                                                                     | SHA                                        | Attempt | Wall s | Queue median / max s | Six-cell queue s U22/U24/W22/W24/M22/M24 | Six-cell s | Shadow s |
| ------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------- | ------ | -------------------- | ---------------------------------------- | ---------- | -------- |
| [50190363465](https://github.com/vitala89/Intentloom/actions/runs/50190363465) CI-O1 `main`             | `75c04a2cf69c323c1d656f49ea6f764bcd37e2dc` | 1       | 942    | 4 / 603              | 6/6/2/2/2/603                            | 1,400      | 0        |
| [50550156567](https://github.com/vitala89/Intentloom/actions/runs/50550156567) PR #752                  | `25f4c53bd5bb00af4dc18122b83cff3ab7ff958e` | 1       | 412    | 2.5 / 11             | 11/5/3/2/2/1                             | 1,413      | 12       |
| [50507529576](https://github.com/vitala89/Intentloom/actions/runs/50507529576) protocol-only validation | `cb92cd0ed962588cd5b3d86da8e74a2f5e54c5bf` | 1       | 468    | 4.5 / 17             | 6/6/2/2/3/17                             | 1,391      | 15       |
| [50507530873](https://github.com/vitala89/Intentloom/actions/runs/50507530873) catalog-only validation  | `5d0912130975900f6a82c086f80aa875ec0c3876` | 1       | 525    | 13.5 / 124           | 22/5/124/2/2/28                          | 1,351      | 14       |
| [50507534243](https://github.com/vitala89/Intentloom/actions/runs/50507534243) lockfile-only validation | `3275ec1a65697c3574cd46cd475521d02a5f5e18` | 1       | 623    | 137 / 220            | 220/154/191/120/24/2                     | 1,786      | 15       |
| [50507534984](https://github.com/vitala89/Intentloom/actions/runs/50507534984) docs-only validation     | `b79edbb92d6d45a25464e20d281faaf63b191d6d` | 1       | 765    | 233 / 240            | 240/234/200/232/240/2                    | 1,459      | 14       |

CI-O1 `main` waited 603 s for macOS Node 24. The validation
runs are coverage evidence. Their queue outliers are not a
Compatibility command change. PR #752 is later docs evidence
on the evaluation branch and is not part of the three-run docs
candidate median.

##### Cache and runner image versions

Image versions below are the Runner Image `Version` line in
each matrix job log. U, W and M are Ubuntu, Windows and macOS.
A slash means the two macOS jobs used different image versions.

| Run                                                                                                                                                                                               | Cache                                                                                                                   | Image versions                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| 49672527073, 49605937438, 49568962763, 49557112959, 49687120868, 49417334364, 49141300294, 49682391028, 49423933375, 49342611668, 49120260825, 49120104083, 49038004292                           | warm-hit on all six matrix cells                                                                                        | U 20261129.15.1; W 20261207.335.1; M 20261207.0551.1                 |
| 50193334887                                                                                                                                                                                       | warm-hit on all six cells                                                                                               | U 20261129.15.1; W 20261213.340.1; M 20261215.0569.1                 |
| 50456875622, 50484228001, 50510724053, 50194676038, 50401802466, 50507530873                                                                                                                      | warm-hit on all six cells                                                                                               | U 20261214.36.1; W 20261213.340.1; M 20261207.0551.1/20261215.0569.1 |
| 50451489962, 50478883369, 50487012142, 50547627938, 50188276438, 50477767685, 50509343689, 50523725006, 50190363465, 50550156567, 50507529576, 50507534984, 50523725005, 50513413072, 50513121860 | warm-hit on all six cells                                                                                               | U 20261214.36.1; W 20261213.340.1; M 20261215.0569.1                 |
| 50458391327                                                                                                                                                                                       | warm-hit on all six cells                                                                                               | U 20261214.36.1; W 20261213.340.1; M 20261207.0551.1                 |
| 50507534243                                                                                                                                                                                       | warm-hit Ubuntu Node 22 and macOS Node 24; cold-miss Ubuntu Node 24, Windows Node 22, Windows Node 24 and macOS Node 22 | U 20261214.36.1; W 20261213.340.1; M 20261215.0569.1                 |

Baseline Ubuntu cache key on the sampled timing runs:
`node-cache-Linux-x64-pnpm-dc00f3318e35da478a1c17c384d7fece8de1624ede38a38c8bca6e396d903f95`.
The lockfile-only validation Ubuntu Node 22 job restored
`node-cache-Linux-x64-pnpm-c90d50f61c481c7db1384d334511f00adb1feb9b5ae85b63d0a33181c7872c05`.
Cold-miss cells logged `pnpm cache is not found`.

##### Retry and cancellation rates

Window source: Compatibility workflow runs created from
2026-12-13T00:00:00Z up to, but not including, the CI-O1
`main` push at 2026-12-18T00:13:41Z, then candidate runs from
that push up to, but not including, the CI-O6 pull request at
2026-12-19T22:48:09Z. The latest listed attempt is the run
record used here. A retry is a listed run whose latest
`run_attempt` is greater than 1.

| Window                                | Runs | Success | Failure | Cancelled | Latest attempt > 1 | Cancellation rate | Retry rate   |
| ------------------------------------- | ---- | ------- | ------- | --------- | ------------------ | ----------------- | ------------ |
| PR before CI-O1                       | 34   | 21      | 2       | 11        | 4                  | 11/34 = 32.4%     | 4/34 = 11.8% |
| PR after CI-O1                        | 33   | 24      | 1       | 8         | 0                  | 8/33 = 24.2%      | 0/33 = 0%    |
| `main` before CI-O1                   | 14   | 12      | 2       | 0         | 3                  | 0/14 = 0%         | 3/14 = 21.4% |
| `main` after CI-O1 through `bd522355` | 8    | 8       | 0       | 0         | 1                  | 0/8 = 0%          | 1/8 = 12.5%  |

Baseline PR cancelled runs: 50187867710, 49672152412,
49605528887, 49565750095, 49556701953, 49351596909,
49327763196, 49182358120, 49178811887, 49137395204, 49120104192. Candidate PR cancelled runs: 50513121844,
50480452600, 50460560636, 50456307550, 50453029772,
50401773304, 50202339960, 50194231421. Baseline PR retries:
49415472359 attempt 2 success, 49409725560 attempt 2 failure,
49352512191 attempt 2 success, 49328587185 attempt 2 success.
Baseline `main` retries: 49648654975 attempt 3 success,
49595355401 attempt 2 success, 49563095422 attempt 2 failure.
Candidate `main` retry: 50197657808 attempt 2 success.
Most PR cancellations match superseded `cancel-in-progress`
runs. The lower candidate PR cancellation rate is observed.
It does not prove a scheduling improvement.

Mixed-attempt outliers, excluded from wall and queue medians:

- `#736` `main`
  [49648654975](https://github.com/vitala89/Intentloom/actions/runs/49648654975)
  latest attempt 3. Attempt 1 cancelled macOS Node 22 with
  `runner_id` 0 and skipped macOS Node 24. Latest-attempt job
  timestamps mix earlier successful jobs with later macOS jobs,
  so wall-clock and queue are unavailable for the median set.
- CI-O2 `main`
  [50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808)
  latest attempt 2. Attempt 1 cancelled macOS Node 24 with
  `runner_id` 0. Attempt 2 succeeded. Latest-attempt job
  timestamps again mix attempts, so wall-clock and queue are
  unavailable for the median set.

##### CI-O1 — Deduplicate static checks

Measured structural change. Before CI-O1, lint, `deps:check`
and format ran on all six cells: 18 successful static steps.
Protocol PR static seconds were 168 on #737, 156 on #736, 170
on #735 and 171 on #734. The #735–#737 median is 168 s.
Including #734, the median is 169 s. After CI-O1, Ubuntu
Node 22 runs Lint, Dependency graph and Format. Observed
static seconds after CI-O1 are 18–32 on the sampled runs,
including CI-O1 PR
[50188276438](https://github.com/vitala89/Intentloom/actions/runs/50188276438)
at 21 s and `main` `bd522355` at 28 s. That is a measured drop
of about 140 static-step seconds on a full six-cell run.
Six-cell totals remain dominated by tests and vary by several
minutes. Image versions also differ across the two windows.
This evaluation does not convert the static-step drop into a
claimed overall Compatibility percentage or a cost saving.

##### CI-O2 — macOS scheduling

Sequential macOS jobs remain. Candidate schedule equals the
baseline decision. Recent successful runs often show a short
gap from macOS Node 22 completion to Node 24 start, but long
second-slot waits remain: CI-O1 `main`
[50190363465](https://github.com/vitala89/Intentloom/actions/runs/50190363465)
macOS Node 24 queue 603 s; `#732` `main` macOS Node 24 queue
604 s. Attempt 1 of CI-O2 `main`
[50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808)
cancelled macOS Node 24 with `runner_id` 0; attempt 2
succeeded. Parallel scheduling is still not justified. Retry
and cancellation remain non-passing.

##### CI-O3 — Shadow overhead

CI-O3 added `Change impact (shadow)` and
`Compatibility aggregate (shadow)` without skipping any of the
six cells. On the six `main` candidate runs, shadow seconds
were 17, 19, 14, 22, 16 and 16, median 16.5 s. Those jobs do
not change the required six-cell command set. The aggregate
job starts after the six cells finish, so it adds a short tail
to Compatibility wall-clock. Reduced mode stayed inactive on
every sampled run. The 20% reduced-mode execution target is
therefore not evaluated and is not achieved.

##### CI-O3B — Trusted evaluator overhead

The trusted evaluator runs after Compatibility completes.
Successful `main` evaluator jobs took 16 s on `2724406a`
([50479662450](https://github.com/vitala89/Intentloom/actions/runs/50479662450)),
16 s on `5561454e`
([50511557621](https://github.com/vitala89/Intentloom/actions/runs/50511557621)),
and 22 s on `bd522355`
([50548443337](https://github.com/vitala89/Intentloom/actions/runs/50548443337)).
The job interval is `started_at` to `completed_at`.
Pull-request evaluator failures remain diagnostic: missing
independent merge provenance is unverified, not a
Compatibility pass. The trusted status stays non-required.

##### CI-O4B — Coverage repair, not a timing optimization

This class is changed workflow coverage. It is not compared as a
wall-clock saving.

Before the repair, protocol PR #737 head `a40d73e2` started
Desktop SEA
[49672527057](https://github.com/vitala89/Intentloom/actions/runs/49672527057)
and did not start Desktop Rust or Dependency Review. Docs PR
heads `c24fb041` (#738), `65f10476` (#743) and `46cb6a70` (#745)
started none of SEA, Rust, or Dependency Review.

After the repair, isolated validation on the CI-O4B branch
started SEA and Rust for protocol-only `cb92cd0e` (SEA
[50507529518](https://github.com/vitala89/Intentloom/actions/runs/50507529518),
Rust
[50507529549](https://github.com/vitala89/Intentloom/actions/runs/50507529549))
and catalog-only `5d091213` (SEA
[50507530848](https://github.com/vitala89/Intentloom/actions/runs/50507530848),
Rust
[50507530872](https://github.com/vitala89/Intentloom/actions/runs/50507530872)).
Lockfile-only `3275ec1a` started SEA, Rust, and Dependency Review
[50507534240](https://github.com/vitala89/Intentloom/actions/runs/50507534240).
Docs-only `b79edbb9` started none of those three. CI-O5 head
`90db77ff` started SEA and Rust because the change included
application and CLI paths; Dependency Review did not start.

Native truncated-diff skips remain unproven, not passed. Desktop
SEA still does not run on Verify Main.

##### CI-O5 — Single benchmark execution

Harness Performance Benchmark is pull-request only. The earlier
record used run `created_at` to `updated_at` for benchmark wall
time. This correction uses the same job-span formula as
Compatibility. Run durations for the same six runs were 58, 58
and 64 s baseline and 55, 57 and 64 s candidate.

Baseline double execution, three successful attempt 1 runs:

| Run                                                                            | SHA                                        | Attempt | Job-span wall s | Queue median / max s | Six-job queue s U22/U24/W22/W24/M22/M24 | Sum of six job s |
| ------------------------------------------------------------------------------ | ------------------------------------------ | ------- | --------------- | -------------------- | --------------------------------------- | ---------------- |
| [49120260825](https://github.com/vitala89/Intentloom/actions/runs/49120260825) | `d067efaec531e1f0137114c781bf8a53e6499406` | 1       | 56              | 1.5 / 2              | 2/1/2/1/1/2                             | 210              |
| [49120104083](https://github.com/vitala89/Intentloom/actions/runs/49120104083) | `1270d3778f016b98351be0a6c2ef97943b9652b9` | 1       | 56              | 2 / 3                | 2/2/2/2/2/3                             | 205              |
| [49038004292](https://github.com/vitala89/Intentloom/actions/runs/49038004292) | `77f7698d1a4ffeaf54061fb469ef792b99b66cab` | 1       | 63              | 3 / 3                | 3/2/3/3/2/3                             | 233              |

Candidate single execution, the three successful CI-O5 heads:

| Run                                                                            | SHA                                        | Attempt | Job-span wall s | Queue median / max s | Six-job queue s U22/U24/W22/W24/M22/M24 | Sum of six job s |
| ------------------------------------------------------------------------------ | ------------------------------------------ | ------- | --------------- | -------------------- | --------------------------------------- | ---------------- |
| [50523725005](https://github.com/vitala89/Intentloom/actions/runs/50523725005) | `90db77ffcac00d292aa890dc158778c47a762aba` | 1       | 55              | 3 / 7                | 7/5/3/2/2/3                             | 208              |
| [50513413072](https://github.com/vitala89/Intentloom/actions/runs/50513413072) | `c8f7a3559fabed58fe890387558990c70ac671d8` | 1       | 55              | 2.5 / 5              | 5/4/1/2/2/3                             | 185              |
| [50513121860](https://github.com/vitala89/Intentloom/actions/runs/50513121860) | `909bd73aa32003516bb89ee0de67701ebd3e3833` | 1       | 63              | 2.5 / 7              | 5/7/2/2/2/3                             | 214              |

Baseline job-span source 56, 56 and 63: median 56 s.
Candidate job-span source 55, 55 and 63: median 55 s.
Baseline summed-job source 210, 205 and 233: median 210 s.
Candidate summed-job source 208, 185 and 214: median 208 s.
Baseline queue-median source 1.5, 2 and 3: median 2 s.
Candidate queue-median source 3, 2.5 and 2.5: median 2.5 s.
Ubuntu Node 22 logs show the structural change: baseline job
151099713090 ran `harness benchmark --json` and then ran
`harness benchmark` again for the summary; candidate job
155894555024 ran the JSON command once and rendered
`scripts/harness-benchmark-report.mjs`. Sampled benchmark
cells restored a warm pnpm cache. Image versions differ
between the baseline and candidate benchmark windows.
Benchmark steps are about 0–1 s at GitHub job-step
resolution, and install plus build dominate the job. The
single-execution contract is observed. A measured
runner-second or wall-clock saving is not demonstrated.

##### Closure recommendation

Close CI-O1 through CI-O5 as implemented and measured, with these
limits:

- CI-O1 static deduplication is measured and remains in force.
- CI-O2 retains sequential macOS jobs; parallel scheduling stays
  unjustified.
- CI-O3 and CI-O3B remain diagnostic. Shadow and evaluator
  overhead is measured and small relative to the six cells.
  Reduced mode was never activated, so the 20% reduced-mode
  target is not achieved.
- CI-O4B repaired Desktop trigger coverage for the sampled
  protocol, catalog and lockfile inputs. Native skip gaps remain.
- CI-O5 executes each sample set once. Timing savings are not
  demonstrated at hosted timestamp resolution.
- Keep all six Compatibility jobs required. Keep reduced
  Compatibility mode and Ruleset migration deferred.
- Do not claim financial savings.
- Resume P2.B8 only after Owner acceptance of this closure or an
  explicit Owner deferral. This evaluation does not start P2.B8.

Hypothetical savings, not measured candidates: skipping Windows
and macOS Node 24 on eligible reduced PRs, or a future parallel
macOS trial. Neither is authorized by this record.

## 5. Trust boundaries and failure handling

Untrusted PR content must not decide its own verification eligibility.
Use reviewed base-side policy for decisions that could reduce checks,
or default to full when policy/configuration changes. Use safe argument
passing for paths and Git references; no shell evaluation of PR text.
Use read-only permissions by default, pinned actions and frozen lockfile.
Keep privileged CodeQL and Pages permissions scoped as today. Never
execute untrusted code under a privileged `pull_request_target` or
`workflow_run` context. The CI-O3B trusted evaluator may use those
events only to load default-branch policy, read Git objects and Actions
metadata, and publish a producer-bound result for the bound head, base,
and tested merge commit. Publish on the commit GitHub evaluates for the
pull request: the test merge commit when that commit has a status, and
the head commit when GitHub evaluates the head. A result that exists
only on the head SHA, only on the default-branch SHA, or on a stale
merge commit is not a passing publication. No publishing, secrets
exposure, new service, or external telemetry.

Current verified behavior keeps the six Compatibility jobs required
and runs CI-O3 policy from the pull-request checkout. The proposed
trusted path is specified in CI-O3B.

```mermaid
sequenceDiagram
    participant H as GitHub event
    participant C as Compatibility jobs
    participant T as Default-branch evaluator
    participant G as Producer-bound aggregate check
    H->>C: Run required cells without skipping still-required jobs
    C-->>T: Completed Compatibility run
    T->>T: Bind head, base, merge commit, and producer
    T->>C: Verify workflow commands and verification config
    alt Binding, provenance, commands, and required jobs succeed
        T->>G: Publish success on the evaluated head and merge commit
    else Skip, spoof, missing result, or mismatch
        T->>G: Publish failure; do not pass
    end
```

A cancelled entire workflow cannot be counted as success. Retain
concurrency cancellation for superseded PR runs only where stale
results cannot satisfy a new head. Main must be verified for the
actual current SHA. Timeouts are bounded and failure is visible.

Rollback: restore full execution before restoring individual required
contexts if the aggregate migration has occurred. Verify a fresh full
run and both security scans before removing the aggregate requirement.
Never remove a required check before its replacement has been
demonstrated. Revert the affected optimization slice, not product
code, unless a product regression is independently proven.

## 6. Test and acceptance strategy

Before implementation, record baseline commands, contexts, timings and
trigger behavior. Implement tests for every material routing change
before changing the policy. Use existing tooling; no dependency
installation without approval.

- Check full/reduced routing, mixed changes, renamed/deleted files,
  missing base, unknown paths, policy changes and manual/scheduled runs.
- Check every aggregate failure, unexpected skip, cancellation and
  missing result; prove that required context names cannot collide.
- After CI-O3B approval, execute the adversarial cases in that
  section, including PR-side policy rewrites, skipped required
  jobs, no-op commands behind preserved step names, producer
  spoofing, and head/base/merge-commit publication.
- Verify static failure, dependency cycle, coverage failure, build
  failure and platform test failure still block the applicable gate.
- Verify Desktop and dependency-review trigger coverage with
  representative transitive changes.
- After CI-O4A approval, execute the CI-O4 fixtures in that
  section before editing any Desktop SEA, Desktop Rust, or
  Dependency Review trigger. Include truncated-diff, non-started
  workflow, and three-dot versus two-dot disagreement cases.
  Keep three-platform packaging, doctor, shutdown, integrity,
  Linux bundle, and macOS sidecar probes. Do not treat CI-O3B
  diagnostic results as a substitute for those checks.
- Verify benchmark summaries use the same samples as the artifact.
- Validate YAML, repository tests, `pnpm verify`, `pnpm deps:check`,
  `pnpm docs:build`, staged checks, diff whitespace and actual hosted CI.
- Update the canonical engineering lifecycle verification description
  in each implementation PR when actual behavior changes. Do not
  announce completion from a design or unmeasured optimization.

Accessibility: no user interface or accessibility contract changes.
Existing manual accessibility and release gates are not modified.

## 7. Plan, responsibilities and RAID

Task triage: 8/10 (radius 2, ambiguity 1, risk 2, verification 2,
unknowns 1); Frontier, high effort, large context, no delegation.
The Owner is accountable for design, required-check policy and merge.
The coding agent is responsible for one scoped slice at a time.
The Independent Reviewer is responsible for review evidence; security
and CI expertise are consulted. The Owner receives the gate status.

Work breakdown: CI-O1, CI-O2, CI-O3 shadow, CI-O3B design, and
CI-O3B trusted-evaluator implementation are merged. CI-O3B remains
diagnostic-only. CI-O4A merged in PR #745. CI-O4B merged in PR
#746. CI-O5 merged in PR #751. CI-O6 records the measurement and
closure recommendation. Reduced mode and Ruleset migration stay
deferred.
Calendar time depends on queues and independent review. No deadline or
billable savings is inferred.

RAID:

- Risk: false low-risk classification or incomplete dependency graph
  (high severity). Full fallback; test negative cases; revert routing.
- Risk: Desktop path filters omit catalog, transitive daemon
  packages, or lockfile inputs for Rust (high severity). Widen
  coverage before any exclusion; keep three-platform SEA smoke.
- Risk: native path filtering skips a workflow before any job
  can fall back, including truncated GitHub diffs (high
  severity). Treat a non-started workflow as unproven, not
  passed. Widen triggers separately from later conditional
  execution. If detection or exclusion cannot be proven, retain
  full verification coverage.
- Risk: treating CI-O3B diagnostic evaluator output as a merge
  gate (high severity). Keep the trusted status non-required;
  keep reduced mode and Ruleset migration deferred.
- Issue: intermittent cancelled macOS jobs with absent logs.
  Cause unknown. Measure scheduling; keep cancellation non-passing.
- Risk: required check migration lockout or accidental weakening
  (high severity). Shadow gate; trusted evaluator; Owner verifies
  settings; staged migration and rollback.
- Risk: trusted event publishes its native check on the default-branch
  SHA (high severity). Bind head, base, and tested merge commit;
  fail closed if publication misses the evaluated commit.
- Risk: skipped required jobs report Success (high severity). Do
  not skip a still-required Compatibility cell. Remove the
  individual name only in the same Owner change that leaves the
  trusted aggregate required.
- Risk: spoofed aggregate check or same-named untrusted producer
  (high severity). Bind producer path, workflow id, event, and
  app; reject duplicates. If provenance cannot be proven, retain
  full verification.
- Risk: `workflow_run` or `pull_request_target` executes PR code
  (high severity). Checkout default branch only; treat head trees
  and artifacts as data.
- Risk: job name, step name, and success conclusion accepted
  without command provenance (high severity). Verify executed
  workflow commands and verification configuration.
- Risk: preserved job and step names hide no-op test commands or
  scripts (high severity). Verify executed workflow commands and
  verification configuration. If that cannot be demonstrated,
  retain full verification.
- Risk: lost cross-platform regression detection (high severity).
  Preserve full verification for sensitive/unknown changes and
  scheduled/manual full runs; compare actual evidence.
- Assumption: test execution and queue contention dominate latency.
  Supported by #736/#737 but validate more runs; avoid billing claims.
- Dependency: independent design review, Owner approval, current
  GitHub runner capacity and Ruleset administration.

Alternatives: keep current full CI unchanged (safe, repeated compute);
delete OS/Node checks globally (rejected, loses evidence); skip all
post-merge tests (rejected, violates Verify Main); adopt a new
monorepo orchestrator now (deferred, unnecessary for this scope).
The staged plan preserves current checks until a safer policy is
proved and approved.

## 8. Owner decisions and stop gate

Review the safe deduplication/scheduling scope and the proposed reduced
matrix separately. CI-O1 through CI-O5 are merged. CI-O3B remains
diagnostic-only. CI-O6 records hosted measurement and recommends
closing the safely validated improvements while retaining full
Compatibility mode. This evaluation does not authorize branch
protection changes, weakening required checks, reduced-mode
activation, a Desktop SEA main-push trigger, or P2.B8.
Independent review and Owner merge remain required.

After each implementation PR: independent review, Owner merge, Verify
Main. Resume P2.B8 only after Owner acceptance of CI-O6 closure or
an explicit Owner decision to defer remaining optimizations with
existing full gates.

macOS acquisition cancellations observed after CI-O6, including
Compatibility run 51227668883, are recorded in the proposed
[macOS runner stabilization design](../ci-macos-runner-stabilization/SYSTEM_DESIGN.md).
That proposal does not authorize a workflow change, a Ruleset edit,
reduced mode, or a check-name change.

Section 9 records the later Owner-approved CI-O7 development fast
path proposal and the independent-review correction of that
proposal. It does not change the current six required Compatibility
jobs.

## 9. CI-O7 — Development fast path (proposal)

**Status:** design correction merged in
[PR #771](https://github.com/vitala89/Intentloom/pull/771) as
`85160d48`. The Project Owner approved the development fast path
direction on 2026-12-24. The original proposal merged in
[PR #770](https://github.com/vitala89/Intentloom/pull/770) as
`0fecf895`. Section 9.2 remains normative. Stage 2 implements
observational CI-O7 classification and evaluator recording. It does
not activate two-cell execution, change Rulesets, required checks,
release configuration, or reduced mode. Later stages stay in
separate pull requests. Do not start P2.B20 from this work.

Verified current `main` at the start of stage 2 is `85160d48`.
Compatibility still runs six required OS/Node jobs on every pull
request and every push to `main`. Desktop SEA still has no `push` to
`main`. Desktop Rust still runs on matching pull requests and matching
`main` pushes. CI-O3 shadow and the CI-O3B trusted evaluator remain
diagnostic. All six Compatibility names remain required. `release.yml`
stays dispatch-only and does not yet require bound pre-release
evidence.

### 9.1 Problem, scope, and requirements

Ordinary development currently waits on Windows and macOS
Compatibility cells, including hosted macOS acquisition. Cancelled
macOS jobs with `runner_id` 0 remain failures. Windows has an
intermittent hook timeout in `tests/adapter-packed-process.test.ts`.
Those cells still provide unique platform evidence. They do not need
to block every Ubuntu-sufficient change if a later, reviewed policy
keeps full coverage on Ubuntu, keeps security gates, and keeps
cross-platform validation on a defined schedule, on platform-sensitive
changes, and before release.

Owner-approved direction:

- Keep Ubuntu Node 22 and Ubuntu Node 24 as mandatory development
  checks.
- Move Windows and macOS Compatibility checks to scheduled,
  platform-sensitive, and pre-release execution.
- Optimize Desktop SEA and Desktop Rust triggers without dropping
  packaging or Rust coverage.
- Preserve full test coverage, security gates, and cross-platform
  release validation.
- Migrate the Ruleset, the change-impact classifier, and the
  Compatibility evaluator in stages.
- Define rollback, acceptance criteria, and Desktop reactivation
  conditions.

Independent review of the merged proposal required the corrections
in section 9.2 before any implementation. Those corrections are
normative for later CI-O7 work.

Non-goals: workflow, Ruleset, or release-configuration edits in this
design pull request; weakening CodeQL, Governance, Dependency Review,
coverage thresholds, or `pnpm verify`; treating cancelled or skipped
jobs as passed; activating the old CI-O3 four-cell reduced matrix;
adding a Desktop SEA `push` to `main` trigger in this design;
starting P2.B20.

### 9.2 Independent review findings and corrections

The original CI-O7 proposal left nine gaps. Independent review of
PR #771 then required four further corrections. This section closes
those findings. Later subsections replace any earlier CI-O7 sentence
that disagrees with this table.

| Finding                             | Required correction                                                                                                                                                                       |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Platform-sensitive merge gate       | A mandatory, trusted, fail-closed merge gate must exist for platform-sensitive changes before any required Compatibility name is removed.                                                 |
| Classifier and evaluator provenance | Classifier and evaluator producers must be proven. Untrusted pull-request content must never authorize cheaper execution.                                                                 |
| Pre-release binding                 | Pre-release validation binds to the exact release commit. Publication requires that bound evidence.                                                                                       |
| Duplicated Desktop stages           | Schedule and pre-release Desktop reactivation is one stage. It is not added twice.                                                                                                        |
| Daily full CI                       | Daily full CI starts at `03:15` UTC. Desktop SEA macOS does not overlap Compatibility macOS.                                                                                              |
| `tests/**` classification           | The first implementation classifies every `tests/**` change as platform-sensitive.                                                                                                        |
| Verify Main                         | Verify Main requirements are event-specific.                                                                                                                                              |
| Preserved gates                     | Existing security gates, CI-O4B coverage, test thresholds, and rollback guarantees stay.                                                                                                  |
| Hosted activation evidence          | Actual hosted trigger evidence is required before the two-cell development path is activated.                                                                                             |
| Shadow versus enforcement           | Shadow classification is observational. Until two-cell execution is explicitly activated, the trusted gate still requires all six Compatibility results.                                  |
| Verify Main completeness            | Verify Main requires the trusted aggregate and both CodeQL analyses on the exact `main` SHA. Governance stays a pull-request gate and is not a main-push check.                           |
| Publication prohibition             | Actual publication is prohibited until exact-SHA pre-release enforcement is implemented and independently verified.                                                                       |
| Migration stage references          | Windows and macOS leave the development path only after the staged migration in section 9.11. Stage 3 requires six cells. Stage 7 may authorize two cells only after explicit activation. |

### 9.3 Current and proposed architecture

Current development path: every pull request and every `main` push
starts Compatibility. Ubuntu Node 22 runs coverage. The other five
cells run the full test suite. Desktop SEA starts on a broad pull
request path filter and on manual dispatch. Desktop Rust starts on a
matching path filter for pull requests and `main`. The trusted
evaluator remains diagnostic and currently evaluates only
same-repository default-branch pushes.

```mermaid
flowchart TD
    PR[Pull request or main push] --> U22[Ubuntu Node 22 required]
    PR --> U24[Ubuntu Node 24 required]
    PR --> W[Windows Node 22 and 24 required]
    PR --> M[macOS Node 22 then Node 24 required]
    PR --> G[Governance and CodeQL]
    PR --> D[Desktop SEA or Rust if path filter matches]
    U22 --> R[Independent review and Owner merge]
    U24 --> R
    W --> R
    M --> R
    G --> R
    D --> R
```

Proposed development path, after a later approved implementation,
proven producer, required trusted gate, hosted trigger evidence, and
a coordinated Ruleset change:

```mermaid
flowchart TD
    E[Event] --> T[Trusted default-branch classifier]
    T --> Dev[Development: Ubuntu Node 22 and 24]
    T --> Plat[Platform-sensitive: all six Compatibility cells]
    T --> Desk[Desktop reactivation: SEA and/or Rust]
    S[Daily 03:15 UTC] --> Full[Full six-cell Compatibility]
    Full --> DeskS[Desktop Rust, then Desktop SEA after Compatibility macOS]
    P[Pre-release dispatch on exact SHA] --> Rel[Six cells, Desktop SEA, Desktop Rust, CodeQL]
    Dev --> Gate[Required trusted Compatibility aggregate]
    Plat --> Gate
    Rel --> Pub[Publication only if bound evidence matches the release SHA]
    Full --> Obs[Observed platform evidence]
    Gate --> Review[Independent review and Owner merge]
```

Development checks remain mandatory: `ubuntu-latest / Node 22` with
coverage, lint, format, and no-base dependency validation, and
`ubuntu-latest / Node 24` with the full test suite. Governance and
both CodeQL analyses stay required. Full test definitions stay. No
test selection.

Windows and macOS Compatibility leave the ordinary development path
only after the staged migration in section 9.11 and an explicit
Owner activation of two-cell execution. Until that activation, all
six jobs still run, remain required, and remain the Compatibility
results the trusted gate must see. A shadow development class does
not omit Windows or macOS.

The old CI-O3 reduced matrix (`Ubuntu 22`, `Ubuntu 24`, `Windows 22`,
`macOS 22`) is superseded as a development target by this Owner
direction. It remains a historical proposal. It is not activated.

### 9.4 Event classes

The trusted classifier later records one execution class. That
record is shadow classification until two-cell execution is
explicitly activated. Unknown, missing base, truncated detection,
policy edits, mixed unclassified changes, and any `tests/**` path
fail closed to the platform-sensitive class. The pull-request
shadow classifier never selects the class that can omit Windows or
macOS.

The Compatibility column below is the activated target after
section 9.11 stage 7. Until that explicit activation, every class
still requires all six Compatibility results. Shadow agreement with
a development class is not authorization to skip Windows or macOS.

| Class              | Compatibility cells                    | Desktop SEA and Rust                                        | Typical events                                                                                  |
| ------------------ | -------------------------------------- | ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Development        | Ubuntu Node 22 and 24                  | Only if Desktop reactivation matches                        | Docs-only and other changes with no platform-sensitive path                                     |
| Platform-sensitive | All six cells, macOS sequential        | If Desktop reactivation matches                             | Workflows, lockfile, manifests, adapters, daemon, `tests/**`, Desktop, packaging, unknown paths |
| Scheduled          | All six cells                          | Rust at `03:15` UTC; SEA after Compatibility macOS finishes | Daily `03:15` UTC                                                                               |
| Pre-release        | All six cells on the exact release SHA | SEA three platforms and Rust on that SHA                    | Manual dispatch before publication                                                              |
| Manual full        | All six cells                          | Dispatch                                                    | `workflow_dispatch`                                                                             |

Platform-sensitive Compatibility paths, first implementation list:

- `.github/**`
- `scripts/**`
- `pnpm-lock.yaml`, `pnpm-workspace.yaml`, root and nested manifests
- `packages/adapters/**`, `packages/daemon/**`, `packages/cli/**`
- `apps/desktop/**`
- `tests/**`
- CI policy scripts and Compatibility workflows
- any unknown path, rename out of a reviewed allowlist, or missing base

A later implementation may narrow `tests/**` or another listed path
only with fixtures that prove the excluded paths cannot change
Windows or macOS behavior, plus an Owner decision. Until then, keep
this list.

### 9.5 Trusted merge gate and producer provenance

Removing a Windows or macOS required name without a replacement
merge gate would let a platform-sensitive change merge after Ubuntu
success alone. That is rejected.

Before any of the four Windows or macOS Compatibility names leave
the Ruleset, `Compatibility aggregate` must be a required,
trusted, fail-closed merge gate. The gate uses the CI-O3B producer
contract:

- The producer is the default-branch trusted evaluator, identified
  by workflow path, workflow id, eligible event, and GitHub Actions
  app. The Ruleset pins that app. App pinning alone is not enough.
- Exactly one latest check with that name exists on the evaluation
  commit. A same-named pull-request job, commit status, or replayed
  check is spoofing and fails closed.
- The verdict binds repository, head, base, tested merge commit,
  Compatibility run id, and attempt.
- The evaluator recomputes classification with default-branch
  scripts. It does not trust the pull-request shadow classifier,
  pull-request workflow YAML, labels, comments, or artifacts as
  code.
- For a platform-sensitive, unknown, missing-base, truncated, or
  policy-changing class, the gate requires all six Compatibility
  cells, with command and configuration provenance. A missing,
  failed, cancelled, timed-out, or unexpectedly skipped expected
  cell fails the gate.
- Until two-cell execution is explicitly activated, the gate
  requires all six Compatibility results on every pull request and
  every `main` push, including a change the shadow classifier
  records as development. A development shadow class does not make
  Windows or macOS inapplicable.
- After explicit two-cell activation, a trusted development class
  requires Ubuntu Node 22 and Ubuntu Node 24 with the same command
  and configuration provenance. Windows and macOS cells are
  inapplicable only after that trusted development verdict and only
  after that activation.
- Publication must attach to the commit GitHub evaluates for the
  pull request. Prefer a dedicated default-branch
  `pull_request_target` job that never checks out or executes
  pull-request code. `workflow_run` job checks and `GITHUB_TOKEN`
  Checks API publication stay unusable as the required producer
  unless hosted proof shows GitHub evaluates them for the pull
  request and they do not remain `Expected`.

Untrusted pull-request content never authorizes cheaper execution.
The current shadow `Change impact` job and the current diagnostic
evaluator cannot authorize two-cell execution. Pull-request
evaluation stays diagnostic until producer provenance is proven on
this repository.

If producer provenance, publication, command provenance, or
fail-closed platform-sensitive enforcement cannot be demonstrated,
retain full verification: all six Compatibility jobs continue to
run and remain required.

The required trusted name remains `Compatibility aggregate`,
distinct from `Compatibility aggregate (shadow)`. Shadow names do
not become required names.

### 9.6 Schedule, macOS contention, and Desktop reactivation

Daily full CI starts at `03:15` UTC. That time is after the Monday
CodeQL window at `02:30` UTC. CodeQL uses `ubuntu-latest`. The
contention risk is hosted macOS, not CodeQL.

Current macOS consumers that CI-O7 can start:

- Compatibility `macos-latest / Node 22`, then sequential
  `macos-latest / Node 24`
- Desktop SEA `macos-latest`

Desktop Rust uses `ubuntu-latest` and does not take a macOS runner.

Daily schedule, after a later approved workflow change:

1. At `03:15` UTC, start six-cell Compatibility and Desktop Rust.
2. Keep Compatibility macOS sequential, as CI-O2 requires.
3. Start Desktop SEA only after Compatibility `macos-latest /
Node 24` has concluded. Do not start Compatibility macOS and
   Desktop SEA macOS at the same time.
4. If Compatibility macOS is queued, cancelled, or still running,
   Desktop SEA waits or fails closed. A non-started Desktop SEA
   run is unproven, not passed.

Desktop reactivation is one later implementation stage. It is not
split across additive full runs and a second Desktop stage.

After that single Desktop stage:

- current CI-O4B path filters still start SEA or Rust;
- the daily schedule covers `main` without adding a SEA `push` to
  `main`;
- pre-release dispatch runs SEA on three platforms and Desktop Rust
  on the exact release SHA;
- `workflow_dispatch` remains;
- incomplete or truncated diffs start the applicable Desktop
  workflow; a non-started path-filtered workflow is not a pass;
- docs-only changes continue to skip Desktop only while the current
  filters already skip them.

Do not narrow CI-O4B coverage in that Desktop stage. Optimization
here means adding the single schedule and pre-release reactivation,
keeping fail-closed start rules, and reducing hosted macOS
contention.

### 9.7 Event-specific Verify Main

Verify Main always checks the actual current `main` SHA. It never
reuses a pull-request status. Cancelled is never success.

Every Verify Main evaluation of a `main` SHA also requires:

- the trusted `Compatibility aggregate` bound to that exact `main`
  SHA;
- both CodeQL analyses, `Analyze (actions)` and
  `Analyze (javascript-typescript)`, on that exact `main` SHA.

Until producer provenance is proven and the Owner adds
`Compatibility aggregate` as a required context, Verify Main still
requires the six Compatibility cells on that `main` SHA. The
current diagnostic evaluator remains diagnostic. An unverified,
skipped, or failed aggregate is not a pass and is not a substitute
for those six cells. After the aggregate becomes the required
trusted producer, Verify Main still requires that aggregate on the
exact `main` SHA.

Governance, `Commit and change policy`, remains a mandatory
pull-request gate. The Governance workflow currently triggers only
on `pull_request`. A `main` push therefore has no Governance job to
reuse or to treat as Verify Main evidence. Pull-request Governance
success does not verify `main`.

Until two-cell execution is explicitly activated, every `main` push
still runs all six Compatibility cells, and Verify Main requires
those six results. After activation, Verify Main follows the
trusted class of that `main` SHA:

| Event                                              | Compatibility on the `main` SHA         | Also required on that SHA                  | Desktop                                                                        |
| -------------------------------------------------- | --------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------ |
| Development-class merge, before activation         | All six cells                           | Trusted aggregate and both CodeQL analyses | Desktop Rust if CI-O4B paths match. Desktop SEA still has no `push` to `main`. |
| Development-class merge, after activation          | Ubuntu Node 22 and Ubuntu Node 24       | Trusted aggregate and both CodeQL analyses | Desktop Rust if CI-O4B paths match. Desktop SEA still has no `push` to `main`. |
| Platform-sensitive merge                           | All six cells, macOS sequential         | Trusted aggregate and both CodeQL analyses | Desktop Rust if CI-O4B paths match. Desktop SEA still has no `push` to `main`. |
| Unknown, missing base, truncated, or policy change | All six cells                           | Trusted aggregate and both CodeQL analyses | Fail-closed start of the applicable Desktop workflow                           |
| Daily schedule                                     | All six cells on the current `main` SHA | Trusted aggregate and both CodeQL analyses | Desktop Rust at `03:15` UTC; Desktop SEA after Compatibility macOS finishes    |
| Pre-release                                        | All six cells on the exact release SHA  | Trusted aggregate and both CodeQL analyses | SEA three platforms and Desktop Rust on that SHA                               |
| Manual full                                        | All six cells                           | Trusted aggregate and both CodeQL analyses | Dispatch                                                                       |

A development-class merge does not wait for the next daily full run
before Verify Main can succeed, provided the required Compatibility
set for that activation state, the trusted aggregate, and both
CodeQL analyses succeed on that `main` SHA. The next daily run
still records Windows and macOS evidence for the then-current
`main` SHA. A scheduled or pre-release failure is visible and
blocks release validation. It does not rewrite a previous
development merge as failed unless the Owner later adds that rule.

### 9.8 Pre-release binding and publication enforcement

Pre-release validation is bound to one exact commit: the `main` SHA
or `v*` tag SHA that `release.yml` will later dispatch. Evidence
from another SHA, a pull-request merge commit, a later `main` SHA,
or a scheduled run of a different commit is not release evidence.

The later pre-release dispatch must:

- check out and record that exact SHA;
- run six Compatibility cells, three-platform Desktop SEA, Desktop
  Rust, and both CodeQL analyses on that SHA;
- fail closed on missing, failed, cancelled, skipped, or unbound
  results;
- publish a producer-bound record that names the SHA, workflow
  identities, run ids, and attempts.

Publication enforcement, in a later release-configuration change
that this design does not make:

- `release.yml` stays dispatch-only and still requires the
  protected `npm-publish` environment.
- A non-dry-run publication fails closed unless the dispatched SHA
  equals the bound pre-release SHA and that SHA has successful
  pre-release evidence.
- A dry run may execute without publishing. A successful dry run is
  not publication authorization.
- Missing, stale, or mismatched pre-release evidence blocks
  publication. It does not fall back to Ubuntu-only development
  checks.

This design pull request does not edit `release.yml`. Actual
publication is prohibited until exact-SHA pre-release enforcement
is implemented and independently verified. That prohibition covers
every non-dry-run `release.yml` dispatch and every other actual
publish path. A dry run may still execute. A successful dry run is
not publication authorization. Owner intent, a release pull
request, or Ubuntu-only development checks do not lift the
prohibition. Until that later enforcement exists and independent
review records that it fails closed on the exact release SHA,
CI-O7 does not claim that publication is already gated, and actual
publication stays forbidden.

### 9.9 Security, trust, and failure handling

Untrusted pull-request text still cannot choose a cheaper class.
Classification that can omit Windows or macOS must run from
default-branch policy. The trusted evaluator stays non-required
until producer provenance is proven and the Owner adds
`Compatibility aggregate` as a required context. Commit-status
publication remains insufficient for a required Ruleset context.

Skipped required jobs report Success on GitHub. Windows and macOS
jobs must keep running while their names remain required. Never skip
a still-required cell. Cancelled jobs remain failures.

CodeQL, Governance, Dependency Review, coverage thresholds, frozen
installs, and SHA-pinned actions stay. CI-O4B Desktop path coverage
stays. `pnpm verify` and current test thresholds stay. Rollback
still restores six-cell execution before any trusted-gate
requirement is withdrawn.

### 9.10 Alternatives

- Keep all six Compatibility jobs required on every pull request and
  `main` push. Safest current policy. Rejected as the target because
  the Owner approved the development fast path. Remains the rollback
  state.
- Activate the old CI-O3 four-cell reduced matrix. Rejected. The
  Owner moved Windows and macOS off ordinary development checks.
- Drop Windows and macOS entirely. Rejected. Loses release and
  platform evidence.
- Skip Windows and macOS while those names remain required.
  Rejected. GitHub treats a skipped required job as Success.
- Remove Windows and macOS required names before a trusted
  platform-sensitive merge gate exists. Rejected by independent
  review.
- Let the pull-request shadow classifier authorize two-cell
  execution. Rejected. Untrusted pull-request content must never
  authorize cheaper execution.
- Bind pre-release evidence to a nearby `main` SHA or to a
  scheduled run of another commit. Rejected. Publication requires
  the exact release commit.
- Add Desktop schedule and pre-release reactivation in two stages.
  Rejected as duplicated work.
- Start Compatibility macOS and Desktop SEA macOS together at
  `03:15` UTC. Rejected. That creates avoidable hosted macOS
  contention.
- Classify only process and packed-process tests as
  platform-sensitive in the first implementation. Rejected. All
  `tests/**` changes start platform-sensitive.
- Treat simulated trigger fixtures as activation evidence.
  Rejected. Hosted trigger evidence is required.
- Add a Desktop SEA `push` to `main` now. Deferred. Schedule and
  pre-release reactivation cover `main` without that trigger.
- Make the trusted aggregate required before producer proof.
  Rejected by CI-O3B and unchanged here.

### 9.11 Staged migration

Each code stage is a separate pull request. Ruleset edits are Owner
administrative actions. No agent edits repository settings.

1. **Design correction.** This section. No workflow, Ruleset, or
   release-configuration change. Current six required Compatibility
   names stay.
2. **Classifier and evaluator shadow.** Teach the trusted
   classifier the CI-O7 classes, including all `tests/**` paths as
   platform-sensitive. Teach the evaluator to record the expected
   development or platform-sensitive set. All six jobs still run.
   Shadow output stays non-required. Fixtures cover docs-only,
   `tests/**`, platform-sensitive, unknown, missing base, and
   truncated diffs. Pull-request shadow output still cannot
   authorize cheaper execution.

   Stage 2 implementation record: policy `ci-o7-shadow-2` extends
   `scripts/compatibility-verification-policy.mjs`,
   `scripts/compatibility-change-impact.mjs`,
   `scripts/compatibility-change-diff.mjs`, and
   `scripts/compatibility-trusted-evaluator.mjs`. Evidence keeps
   `riskClass`, `executionPolicy: full`, `reducedModeActive: false`,
   and the six-job `expectedCompatibilityJobs` set. It adds
   `eventClass`, `proposedCompatibilityJobs`,
   `enforcedCompatibilityJobs`, and `twoCellExecutionActive: false`.
   Docs-only pull-request and push events may record `development`
   and propose Ubuntu Node 22 and 24. Every other class proposes
   six jobs. The aggregate gate and trusted evaluator still require
   all six Compatibility results. Raw diff parsing fails closed on a
   missing terminal NUL, malformed metadata, unknown modes or
   statuses, and incomplete rename or copy records. Empty or
   malformed change entries cannot classify as development.
   Development evidence requires a non-empty, reliable, allowlisted
   path set on a pull-request or push event. The trusted evaluator
   reuses `validateChangeImpactSchema`. Incompatible CI-O3 legacy
   evidence, including policy `ci-o3-shadow-3`, fails closed. The
   trusted evaluator version is `ci-o7-trusted-shadow-1`.
   Publication stays limited to same-repository default-branch
   pushes. Two-cell execution stays inactive.

3. **Producer proof and required trusted gate.** Prove classifier
   and evaluator producer provenance on this repository. The Owner
   adds `Compatibility aggregate` as a required context while all
   six Compatibility names remain required. At this stage the
   trusted evaluator still requires all six Compatibility results
   on every pull request and every `main` push, including a change
   the shadow classifier records as development. Verify that
   six-cell gate on a representative development pull request, a
   platform-sensitive pull request, and `main`. If producer proof
   fails, stop and retain full verification. Stage 3 does not
   authorize two-cell execution.
4. **Additive full runs and one Desktop reactivation stage.** Add
   daily `03:15` UTC six-cell Compatibility. In the same Desktop
   stage, add scheduled Desktop Rust, delayed Desktop SEA, and
   pre-release dispatch bound to an exact SHA. Do not add those
   Desktop triggers again in a later stage. Do not remove any
   current required name.
5. **Observe hosted trigger evidence.** Shadow classes must agree
   with the still-running six jobs on representative development
   and platform-sensitive pull requests and on `main`. Collect
   actual hosted evidence for a docs-only change, a `tests/**`
   change, another platform-sensitive change, an unknown or
   truncated fail-closed case, one scheduled run with the Desktop
   SEA delay, and one pre-release dispatch on an exact SHA.
   Simulated fixtures are not this evidence. The two-cell
   development path stays inactive.
6. **Owner Ruleset change.** After independent review of the hosted
   observation evidence, the Owner inspects every applicable
   protection, keeps Ubuntu Node 22, Ubuntu Node 24, Governance,
   both CodeQL names, and `Compatibility aggregate` required, and
   removes the four Windows and macOS Compatibility names only in
   the same coordinated change that leaves no skipped required job
   and leaves the trusted gate enforcing six cells for every
   platform-sensitive class. If that coordination cannot be done,
   retain the six required names.
7. **Development execution change.** Only after stages 3, 5, and 6,
   and only after an explicit Owner activation of two-cell
   execution, ordinary development events may run Ubuntu Node 22
   and 24 under the required trusted gate. Until that activation,
   the evaluator continues to require all six Compatibility
   results. After activation, platform-sensitive, scheduled,
   pre-release, and manual events still run all six cells. macOS
   Node 24 still needs macOS Node 22 when those jobs run.
8. **Publication enforcement.** Separate later change. Bind
   `release.yml` non-dry-run publication to successful pre-release
   evidence for the exact dispatched SHA, then obtain independent
   verification of that enforcement. Actual publication stays
   prohibited until that implementation and independent
   verification both exist. This design does not authorize the
   edit or any actual publication.

Never remove a required check before its replacement evidence exists
for that event class. Never start stage 7 while any Windows or macOS
Compatibility name remains required, while `Compatibility aggregate`
is not required, while hosted trigger evidence is missing, or while
the Owner has not explicitly activated two-cell execution. Stage 3
keeps the six-cell evaluator requirement. Stage 7 is the first stage
that may treat Windows and macOS as inapplicable, and only for a
trusted development class after that activation.

### 9.12 Acceptance criteria

Design acceptance for this correction pull request:

- This section records the Owner direction, the independent-review
  findings, current versus proposed diagrams, event classes, the
  trusted merge gate, producer provenance, exact-SHA pre-release
  binding, one Desktop reactivation stage, the `03:15` UTC
  schedule, `tests/**` classification, event-specific Verify Main,
  hosted activation evidence, rollback, preserved gates, the
  separation of shadow classification from active enforcement, the
  Verify Main aggregate and CodeQL requirements, the publication
  prohibition, and the stage 3 versus stage 7 evaluator split.
- No workflow, Ruleset, classifier script, evaluator script, or
  release-configuration change.
- Current required checks remain the six Compatibility names,
  Governance, and both CodeQL names.

Later implementation acceptance:

- Ubuntu Node 22 and Ubuntu Node 24 remain required on every
  development pull request and every `main` push.
- Ubuntu Node 22 still runs coverage with unchanged thresholds.
- Ordinary development pull requests still run the full Vitest
  suite on Ubuntu.
- `Compatibility aggregate` is required, producer-proven, and
  fail-closed for platform-sensitive changes before any Windows or
  macOS required name is removed.
- Until two-cell execution is explicitly activated, the trusted
  gate requires all six Compatibility results, including on a
  shadow development class.
- Untrusted pull-request content never authorizes cheaper
  execution.
- Shadow classification stays observational and cannot authorize
  two-cell execution.
- After stage 7, Windows and macOS Compatibility run on
  platform-sensitive, scheduled, pre-release, and manual events.
- Every `tests/**` fixture starts all six cells in the first
  implementation.
- Unknown or incomplete detection fails closed to six cells.
- A skipped still-required job is never used as a merge barrier.
- Cancelled Windows or macOS jobs remain failures.
- Governance remains a mandatory pull-request gate. Verify Main
  does not treat Governance as a `main`-push check.
- Both CodeQL analyses remain required on pull requests and on the
  exact `main` SHA.
- Verify Main requires the trusted aggregate and both CodeQL
  analyses on the exact `main` SHA.
- Pre-release validation runs on the exact release SHA.
  Actual publication stays prohibited until exact-SHA pre-release
  enforcement is implemented and independently verified.
- Desktop path-filter coverage from CI-O4B remains, unless a later
  Owner-approved fixture set proves a narrower filter.
- Daily full CI starts at `03:15` UTC, and Desktop SEA macOS does
  not overlap Compatibility macOS.
- Verify Main follows section 9.7 for the event class of the
  actual `main` SHA.
- Hosted trigger evidence from stage 5 exists before stage 7.

### 9.13 Rollback

1. Restore six-cell Compatibility on pull requests and `main`.
2. Restore the four Windows and macOS required names if they were
   removed.
3. Keep Ubuntu Node 22, Ubuntu Node 24, Governance, CodeQL, and
   `Compatibility aggregate` required until a fresh full run
   succeeds. Remove the aggregate requirement only if the trusted
   gate itself is being withdrawn, and only after six-cell
   execution is restored.
4. Verify a fresh full Compatibility run on `main` and both CodeQL
   analyses.
5. Revert the CI-O7 implementation slice. Do not revert product code
   unless a product regression is independently proven.
6. Leave scheduled and pre-release jobs in place if they still add
   evidence; remove them only if they cause contention or false
   confidence.
7. Restore the previous `release.yml` publication checks if the
   later publication-enforcement slice is withdrawn. Do not publish
   from an unbound SHA during rollback.

### 9.14 Test strategy

This design pull request changes documentation only. Validate
`pnpm docs:build`, `pnpm verify`, `pnpm verify:staged`, and
`git diff --check`. Do not invent hosted timings.

Later implementation tests, before workflow edits:

- trusted classifier fixtures for each event class, every
  `tests/**` path, and each fail-closed case;
- evaluator fixtures that reject a development verdict when a
  platform-sensitive path changed, including `tests/**`;
- producer-spoofing fixtures for a same-named pull-request job,
  commit status, or replayed check;
- fixtures that reject pull-request shadow output as authorization
  for cheaper execution;
- workflow tests that keep six jobs while those names remain
  required;
- one Desktop reactivation fixture set for schedule delay,
  pre-release exact SHA, path match, docs-only skip, and truncated
  diff;
- pre-release fixtures that reject evidence from another SHA;
- publication fixtures that fail closed on missing or mismatched
  bound evidence;
- Verify Main fixtures for development, platform-sensitive,
  scheduled, and pre-release events, including trusted-aggregate
  and CodeQL binding to the exact `main` SHA, and Governance
  remaining a pull-request-only gate;
- fixtures that keep the trusted gate on all six Compatibility
  results while two-cell execution is inactive, even when the
  shadow classifier records development;
- publication fixtures that reject actual publication before
  exact-SHA enforcement is implemented and independently verified;
- regression that cancelled or skipped required cells are not
  success.

Existing behavior to preserve until stage 7: six Compatibility jobs,
shadow checks, diagnostic trusted evaluator on default-branch pushes,
CI-O1 static deduplication, sequential macOS jobs, CI-O4B Desktop
path filters, coverage thresholds, and current `release.yml`
dispatch rules.

### 9.15 Plan, RACI, SWOT, and RAID

RACI: the AI coding agent writes this design correction. The
Independent Reviewer reviews it. The Project Owner approves or
rejects implementation, performs any Ruleset change, and is the only
merger. Security and CI review are consulted.

SWOT: current six-cell required checks are a strength because they
fail closed and already run the full suite on every supported cell.
The weakness is development latency and hosted macOS acquisition on
every change. The opportunity is an Ubuntu development path with a
trusted platform-sensitive merge gate and scheduled, platform-
sensitive, and pre-release cross-platform evidence. The threat is a
platform regression landing on `main` between scheduled runs, a
Ruleset change that skips a still required job, or cheaper execution
authorized by untrusted pull-request content.

RAID:

- Risk: platform regression on a development-only merge. Mitigation:
  conservative platform-sensitive list, including all `tests/**`,
  daily full schedule, pre-release full matrix. Contingency:
  rollback to six required cells.
- Risk: skipped required Windows or macOS jobs report Success.
  Mitigation: required trusted gate before any name removal; stage 6
  before stage 7. Contingency: restore the six names and six-cell
  runs.
- Risk: classifier false development class. Mitigation: fail closed
  on unknown paths; default-branch policy; producer provenance.
  Contingency: force platform-sensitive.
- Risk: untrusted pull-request content authorizes cheaper execution.
  Mitigation: trusted classifier and evaluator only. Contingency:
  retain six-cell required execution.
- Risk: publication from a commit that lacks bound pre-release
  evidence. Mitigation: prohibit actual publication until
  exact-SHA enforcement is implemented and independently verified.
  Contingency: keep publication blocked.
- Risk: shadow development classification treated as active
  two-cell enforcement. Mitigation: require all six Compatibility
  results until explicit activation. Contingency: retain six-cell
  required execution.
- Risk: Desktop coverage loss. Mitigation: keep CI-O4B filters; one
  schedule and pre-release reactivation stage; do not treat a
  non-started workflow as passed.
- Risk: hosted macOS contention at `03:15` UTC. Mitigation: delay
  Desktop SEA until Compatibility macOS finishes.
- Issue: hosted macOS `runner_id` 0 cancellations. Scheduled and
  platform-sensitive macOS jobs still fail closed.
- Dependency: independent review, Owner approval, Owner Ruleset
  administration, proven producer, hosted trigger evidence, hosted
  runner capacity.

Resolved review questions:

- Daily full CI starts at `03:15` UTC.
- Every `tests/**` change is platform-sensitive in the first
  implementation.
- Verify Main is event-specific, as section 9.7 records, and
  includes the trusted aggregate and both CodeQL analyses on the
  exact `main` SHA.
- Shadow classification does not activate two-cell execution.
- Actual publication stays prohibited until exact-SHA pre-release
  enforcement is implemented and independently verified.

### 9.16 Stop gate

This proposal does not authorize workflow edits, Ruleset edits,
release-configuration edits, reduced-mode activation, a Desktop SEA
`push` to `main`, merge of this design, actual publication, or
P2.B20. Independent review is required. After approval,
implementation stays in separate pull requests that follow section
9.11. The two-cell development path stays inactive until the
trusted gate is required, producer provenance is proven, hosted
trigger evidence exists, and the Owner explicitly activates
two-cell execution. Actual publication stays prohibited until
exact-SHA pre-release enforcement is implemented and independently
verified.

## 10. Local-First CI transition

**Status:** Owner-approved on 2026-12-25. This section is the
canonical CI design for the transition. Implementation stays in one
focused pull request for independent review. No agent edits Ruleset
or branch-protection settings, and no agent merges.

### 10.1 Problem and decision

Hosted Compatibility still requires two macOS jobs. Those jobs
repeatedly cancel with `runner_id` 0 after hosted macOS acquisition
fails. A cancelled required job is a failure. Full reruns did not
remove the acquisition failure. After
[PR #773](https://github.com/vitala89/Intentloom/pull/773) merged as
`c4cec5da`, `main` Compatibility still cancelled both macOS jobs
while Ubuntu and Windows jobs succeeded.

The Owner explicitly authorizes removing automatic Compatibility
execution. Local `pnpm verify` remains the complete verification
gate. Hosted CI keeps a lightweight Ubuntu Node 22 check plus the
existing Governance, CodeQL, and security protections.

Non-goals: deleting Compatibility tests or scripts; weakening
assertions or coverage thresholds; treating a cancelled job as
passed; changing repository settings from this pull request;
continuing CI-O7 stage 3 or later; starting product milestones that
the Owner has not asked for.

### 10.2 Proposed hosted and local gates

```mermaid
flowchart TD
    Push[Local push] --> Hook[pre-push: pnpm verify]
    Hook --> PR[Pull request or main push]
    PR --> CI[Ubuntu Node 22: install, typecheck, smoke]
    PR --> G[Governance on pull requests]
    PR --> C[CodeQL]
    PR --> S[Dependency Review, Desktop Rust, Desktop SEA when filtered]
    Manual[workflow_dispatch] --> Comp[Compatibility six jobs]
    Manual --> Eval[Compatibility evaluator]
    CI --> Review[Independent review]
    G --> Review
    C --> Review
    Review --> Owner[Owner Ruleset migration, then Owner merge]
```

Automatic hosted checks:

- `.github/workflows/ci.yml` job `Ubuntu Node 22`: frozen-lockfile
  install, `pnpm typecheck`, and `pnpm test:smoke`.
- Governance `Commit and change policy` on pull requests.
- CodeQL `Analyze (javascript-typescript)` and `Analyze (actions)`.
- Existing Dependency Review, Desktop Rust, Desktop SEA, Docs, and
  Release workflows keep their current triggers.

Manual hosted checks:

- `.github/workflows/compatibility.yml` runs only on
  `workflow_dispatch`. The six OS/Node jobs, shadow jobs, tests, and
  scripts stay.
- `.github/workflows/compatibility-evaluator.yml` runs only on
  `workflow_dispatch`. Automatic `workflow_run` evaluation is
  disabled. A dispatch without a Compatibility `workflow_run`
  payload fails closed. Evaluator scripts stay for restoration.

Local gate:

- `.githooks/pre-push` runs `pnpm verify`.
- Install hooks once per checkout with `pnpm hooks:install`.
- `pnpm verify` still runs typecheck, lint, dependency check,
  format check, the full Vitest suite, build, and `git diff --check`.

`pnpm test:smoke` is a hosted contract smoke. It does not replace
the full suite.

### 10.3 Ruleset migration

This pull request does not change the Protect main Ruleset. After
independent review, the Owner must migrate required checks before
merge can succeed. The Ruleset currently requires:

- `ubuntu-latest / Node 22`
- `ubuntu-latest / Node 24`
- `macos-latest / Node 22`
- `macos-latest / Node 24`
- `windows-latest / Node 22`
- `windows-latest / Node 24`
- `Commit and change policy`
- `Analyze (actions)`
- `Analyze (javascript-typescript)`

Those six OS/Node names will not start from Compatibility after this
change. Leaving them required would block merge, or worse, accept a
different workflow that reuses a Node 22 name. Desktop SEA jobs are
currently named `ubuntu-latest / Node 22`, `macos-latest / Node 22`,
and `windows-latest / Node 22`. A SEA result with one of those names
is not Compatibility evidence.

Owner migration, in this order:

1. Confirm the implementation pull request is independently
   reviewed.
2. Add required context `Ubuntu Node 22` from workflow `CI`.
3. Keep `Commit and change policy`, `Analyze (actions)`, and
   `Analyze (javascript-typescript)` required.
4. Remove the six Compatibility OS/Node required contexts.
5. Do not add `Evaluate Compatibility` or either shadow job as a
   required check.
6. Merge only after the new required checks succeed on the pull
   request head.
7. Verify `main` with `Ubuntu Node 22`, both CodeQL analyses, and
   local `pnpm verify`.

Never remove a required check before its replacement has been added.
No agent performs these settings changes.

### 10.4 Restoration

Restore automatic Compatibility only after an explicit Owner
decision that hosted macOS acquisition is reliable enough, or that
Compatibility must again be a merge gate.

1. Restore `pull_request` and `push` to `main` on
   `compatibility.yml`.
2. Restore `workflow_run` completion of Compatibility on
   `compatibility-evaluator.yml`, including the default-branch push
   condition.
3. Owner Ruleset restoration: add back the six OS/Node required
   contexts, keep Governance and CodeQL, then remove `Ubuntu Node 22`
   only after a full Compatibility run succeeds on `main`.
4. Keep local `pnpm verify` on pre-push.
5. Do not treat a cancelled or skipped Compatibility job as passed.

### 10.5 Acceptance

- Compatibility and the evaluator do not start on pull requests or
  `main` pushes.
- Compatibility jobs, tests, and scripts remain for manual dispatch.
- One Ubuntu Node 22 hosted job installs with a frozen lockfile,
  typechecks, and runs smoke tests.
- CodeQL, Governance, and Dependency Review stay.
- Pre-push still requires `pnpm verify`.
- Tests lock the new triggers and the preserved Compatibility jobs.
- Ruleset migration and restoration are documented. Settings stay
  Owner-only.
