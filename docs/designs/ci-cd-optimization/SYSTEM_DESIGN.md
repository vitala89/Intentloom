# CI/CD optimization and risk-based verification

**Status:** CI-O1 merged and verified on main (`75c04a2`, PR #739).
CI-O2 merged on main (`77e41355`, PR #741): retain sequential macOS
jobs; Verify Main Compatibility incomplete until Owner reruns cancelled
`macos-latest / Node 24` on run 50197657808. CI-O3 shadow hardening on
`ci/risk-based-compatibility-shadow` / PR #742 (policy `ci-o3-shadow-3`;
all six jobs still run; reduced mode not active). Revision 1 design
merged in PR #738 (`e544696`). Later slices (CI-O4 through CI-O6)
remain proposed until separately authorized. No Ruleset changes in
CI-O1, CI-O2, or CI-O3 shadow.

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
relevant main changes. Harness Benchmark has six reporting-only jobs and
executes each benchmark twice. Release is protected and dispatch-only.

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

Stage 1 keeps all six existing required contexts. Stage 2 introduces
a stable aggregate compatibility gate only after successful shadow
validation and explicit Owner approval of the Ruleset migration.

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

#### CI-O2 Verify Main correction (2026-12-18)

Compatibility on merge SHA `77e41355`
([run 50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808))
did **not** fully succeed. `macos-latest / Node 24` concluded
`cancelled` with `runner_id` 0 and empty steps after Node 22
succeeded. The workflow conclusion is `failure`. Cancellation is not
success. Owner must rerun failed jobs for that run
(`gh run rerun 50197657808 --failed`) and confirm Node 24 success
before treating CI-O2 Verify Main as complete. Agent tokens lack
Actions write permission to perform that rerun.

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

#### CI-O3 shadow implementation (2026-12-18)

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
named with `run_id`, `run_attempt`, and `sha`. A workflow rerun uploads
and downloads only the current attempt's evidence. The gate requires
matching `runAttempt` in workflow context, classifier evidence, and
each job identity; missing values fail closed. Prior-attempt jobs from
the same run id are ignored and never accepted as substitutes.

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

**Out of scope.** Ruleset edits, reduced-mode activation, CI-O4, and
P2.B8. Rollback: remove the two shadow jobs and the three scripts;
restore the prior Compatibility workflow shape.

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

### CI-O5 — Reporting benchmark efficiency

Execute each requested benchmark sample set once, retain structured
JSON and render the human-readable summary from that exact result.
Preserve warmup, sample count, artifacts and reporting-only status.
Consider reduced PR observation plus scheduled/manual full matrix
only after reviewing benchmark comparability and consumer contracts.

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

## 5. Trust boundaries and failure handling

Untrusted PR content must not decide its own verification eligibility.
Use reviewed base-side policy for decisions that could reduce checks,
or default to full when policy/configuration changes. Use safe argument
passing for paths and Git references; no shell evaluation of PR text.
Use read-only permissions by default, pinned actions and frozen lockfile.
Keep privileged CodeQL and Pages permissions scoped as today. Never
execute untrusted code under a privileged pull-request-target context.
No publishing, secrets exposure, new service, or external telemetry.

```mermaid
sequenceDiagram
    participant H as GitHub event
    participant P as Impact policy
    participant J as Expected checks
    participant G as Required gate
    H->>P: Event and exact Git refs
    alt Known approved low-risk impact
        P->>J: Approved reduced cells
    else High-risk or uncertain impact
        P->>J: Full verification
    end
    J->>G: Actual results and decision evidence
    alt All expected checks passed
        G-->>H: Success for checked SHA
    else Failure, missing result or cancellation
        G-->>H: Not successful; block and investigate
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
- Verify static failure, dependency cycle, coverage failure, build
  failure and platform test failure still block the applicable gate.
- Verify Desktop and dependency-review trigger coverage with
  representative transitive changes.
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

Work breakdown: CI-O1 and O2 are the safe first implementation
deliverables after approval. O3 depends on working required contexts
and explicit Owner administrative action. O4 and O5 are independent
conditional-workflow optimizations after their own reviewed scope.
O6 measures the resulting policy and closes the phase. Estimate
O1/O2 small to medium, O3/O4 medium to large, O5 small, O6 medium;
confidence low until runner behavior and migration are tested.
Calendar time depends on queues and independent review. No deadline or
billable savings is inferred.

RAID:

- Risk: false low-risk classification or incomplete dependency graph
  (high severity). Full fallback; test negative cases; revert routing.
- Issue: intermittent cancelled macOS jobs with absent logs.
  Cause unknown. Measure scheduling; keep cancellation non-passing.
- Risk: required check migration lockout or accidental weakening
  (high severity). Shadow gate; Owner verifies settings; staged
  migration and rollback.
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
matrix separately. The design PR does not authorize changing branch
protection or weakening required checks. The Owner may accept O1/O2
while deferring the O3 policy migration. Do not start implementation
until this design is independently reviewed and merged.

After each implementation PR: independent review, Owner merge, Verify
Main. Resume P2.B8 only after CI-O6 closure or an explicit Owner
decision to defer remaining optimizations with existing full gates.
