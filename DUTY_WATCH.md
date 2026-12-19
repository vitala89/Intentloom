# Intentloom Duty Watch

`DUTY_WATCH.md` is the operational handoff log between agents, sessions, and
maintainers.

The metaphor is a ship's watch: every agent accepts responsibility for the
current state, records what happened during the watch, and leaves the repository
in a condition that the next watch can safely understand and continue.

Present state belongs in [`PROJECT_STATE.md`](PROJECT_STATE.md). This file
holds handoff entries only.

## Watch rules

- Read [`PROJECT_STATE.md`](PROJECT_STATE.md) and the latest entry before
  starting work. Do not add a status section to this file.
- Verify important claims against code, Git history, pull requests, releases,
  and CI.
- Never overwrite historical entries to hide mistakes or overwrite unfinished
  work. Correct them with a new entry.
- Add one entry for each meaningful completed task or work session. Small
  typo-only changes may share one entry in the same branch and pull request.
- Record partial work honestly. Use `partial` when the objective was not
  finished.
- A watch cannot be marked `complete` until required validation and
  documentation updates are finished.
- The next action must be concrete enough for a new agent to begin without
  guessing.
- Do not include secrets, credentials, private user data, or hidden
  chain-of-thought.

### Size boundaries

These limits are canonical in
[`docs/governance/DOCUMENTATION_BOUNDARIES.md`](docs/governance/DOCUMENTATION_BOUNDARIES.md)
and enforced by `tests/documentation-boundaries.test.ts`.

- **No status section.** Present state belongs in `PROJECT_STATE.md`.
- **Entries:** at most 10 in this file, newest first, only under
  "Watch entries". When a new entry would make 11, move the oldest entry
  unchanged to `docs/journal/duty-watch/YYYY-MM.md` for its month, newest
  first, in the same commit.
- **One entry:** at most 40 lines, using the
  [entry template](docs/templates/DUTY_WATCH_ENTRY.md). Put CI run lists,
  measurements, and review tables in the pull request or the design document,
  and link them.

## Entry template

Copy the template from `docs/templates/DUTY_WATCH_ENTRY.md` and place the newest
entry directly below "Watch entries".

## Archive

Older entries and the earlier status text are in
[`docs/journal/duty-watch/`](docs/journal/duty-watch/README.md), one file per
month, newest first. They are history, not current authority.

## Watch entries

### 2026-12-19, CI-O4B review corrections

- **Status:** partial. Corrections on PR #746; independent review
  pending. Isolated hosted trigger evidence awaits Owner approval.
  No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/desktop-trigger-coverage`,
  [PR #746](https://github.com/vitala89/Intentloom/pull/746).
- **Objective:** Complete the CI-O4 regression matrix, distinguish
  native GitHub triggers from fail-closed policy, and record
  hosted evidence without claiming simulated fixtures prove
  workflow execution.
- **Completed:** Matrix covers SEA, Rust, and Dependency Review
  for incomplete diffs, missing base, unknown paths, and absent
  runs. Diff timeout starts a workflow; truncated lists may omit
  matching paths. Jobs, pins, and event boundaries stay.
- **Validation:** Local gates in the pull request. Exact-head
  hosted CI on `0775cd06` succeeded for SEA three platforms,
  Desktop Rust, Dependency Review, Compatibility, Governance,
  and CodeQL.
- **Not completed / risks:** Isolated protocol, catalog, lockfile,
  and docs-only hosted runs on the repaired filters are missing.
  Additional validation PRs need Owner approval. Truncated native
  skips remain unproven.
- **Next first action:** Independent review of PR #746. Approve or
  decline isolated validation PRs. Do not merge or start CI-O5.

### 2026-12-19, CI-O4B Desktop CI trigger coverage repair

- **Status:** partial. Implementation on PR #746; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/desktop-trigger-coverage`,
  [PR #746](https://github.com/vitala89/Intentloom/pull/746).
- **Objective:** Widen Desktop SEA, Desktop Rust, and Dependency
  Review path filters to the missing CI-O4A inputs without
  reducing verification.
- **Completed:** Table-driven fixtures, then path-filter widening.
  Existing jobs, platforms, smoke probes, integrity assertions,
  security thresholds, and action pins stay. No SEA main-push
  trigger. CI-O3B remains diagnostic-only.
- **Validation:** Local gates in the pull request. Exact-head
  hosted CI on `a21a64c1` succeeded for SEA three platforms,
  Desktop Rust, Dependency Review, Compatibility, Governance,
  and CodeQL.
- **Not completed / risks:** Isolated catalog-only hosted
  evidence after the repair is missing. Native filters can still
  skip a workflow on a truncated GitHub diff. Diagnostic
  `Compatibility aggregate` remains non-required and unverified
  for pull-request merge provenance.
- **Next first action:** Independent review of PR #746. Do not
  merge or start CI-O5.

### 2026-12-19, CI-O4A path-filter fallback correction

- **Status:** partial. Design correction on PR #745; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `cursor/ci-o4a-desktop-audit-e850`,
  [PR #745](https://github.com/vitala89/Intentloom/pull/745).
- **Objective:** Close the CI-O4A gap that native GitHub path
  filters can skip a workflow before any fallback job runs.
- **Completed:** Recorded that a non-started workflow cannot fall
  back and is not a passed check. Documented GitHub diff limits,
  incomplete detection, and fail-closed full coverage. Separated
  trigger widening from later conditional execution. Added matching
  regression scenarios. No workflow change.
- **Validation:** GitHub Actions path-filter documentation; local
  gates in the pull request.
- **Not completed / risks:** Design remains unapproved. Current
  filters still omit catalog and transitive daemon inputs.
- **Next first action:** Independent review of the corrected
  CI-O4A design. Do not change workflow triggers or merge.

### 2026-12-19, CI-O4A Desktop CI dependency audit and design

- **Status:** partial. Design PR prepared; independent review and
  Owner approval pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `cursor/ci-o4a-desktop-audit-e850`,
  [PR #745](https://github.com/vitala89/Intentloom/pull/745).
- **Objective:** CI-O4A — audit Desktop SEA, Desktop Rust, and
  Dependency Review and design a conservative impact policy.
- **Completed:** Verified main `2724406a` (PR #744). Compatibility,
  CodeQL, Documentation, and the first trusted evaluator run
  succeeded. Recorded CI-O3B as diagnostic-only. Mapped Desktop
  packaging, daemon, catalog, Rust, and lockfile inputs. Documented
  missing triggers, candidate exclusions, fixtures, acceptance, and
  rollback. No workflow trigger change.
- **Validation:** Preflight CI on `2724406a`; local gates in the
  pull request.
- **Not completed / risks:** Design remains unapproved. Current
  path filters still omit catalog and transitive daemon inputs.
- **Next first action:** Independent review of the CI-O4A design.
  Do not change workflow triggers, activate reduced mode, migrate
  the Ruleset, or merge.

### 2026-12-19, CI-O3B conservative provenance close

- **Status:** partial. Conservative close on PR #744; independent
  review pending. Do not merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/trusted-compatibility-evaluator`,
  [PR #744](https://github.com/vitala89/Intentloom/pull/744).
- **Objective:** Close CI-O3B without treating artifact data as
  independent pull-request merge provenance.
- **Completed:** Reject contradictory artifact metadata. Remove
  artifact download and zip processing. Keep pull-request
  evaluation diagnostic-only unless independent merge evidence
  exists. Never publish success for unverified provenance.
  Record reduced mode and Ruleset migration as deferred.
- **Validation:** Targeted evaluator tests; full repository
  validation recorded on the pull request.
- **Not completed / risks:** Evaluator still runs only after merge
  to the default branch. Trusted status remains non-required.
- **Next first action:** Independent review of PR #744 after CI.
  Do not migrate the Ruleset or activate reduced mode.

### 2026-12-19, CI-O3B remaining provenance corrections

- **Status:** partial. Remaining review corrections on PR #744;
  independent review pending. Do not merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/trusted-compatibility-evaluator`,
  [PR #744](https://github.com/vitala89/Intentloom/pull/744).
- **Objective:** Close remaining artifact-provenance and workflow-
  verification gaps in the trusted Compatibility evaluator.
- **Completed:** Reject stale, future-attempt, and expired
  artifacts. Treat names as a candidate only; corroborate with
  metadata, downloaded JSON, digests, and git parents. Require
  exact trusted Compatibility workflow content. Report missing
  evidence as unverified and never publish an unproven success.
  Added regression tests.
- **Validation:** Targeted evaluator tests 48 passed; `pnpm verify`
  (451 files, 3772 passed, 3 skipped). See the pull request.
- **Not completed / risks:** Evaluator still runs only after merge
  to the default branch. Trusted status remains non-required.
- **Next first action:** Independent review of PR #744 after CI.
  Do not migrate the Ruleset or activate reduced mode.

### 2026-12-19, CI-O3B evaluator review corrections

- **Status:** partial. Review corrections on PR #744; independent
  review pending. Do not merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/trusted-compatibility-evaluator`,
  [PR #744](https://github.com/vitala89/Intentloom/pull/744).
- **Objective:** Close three false-pass paths in the trusted
  Compatibility evaluator.
- **Completed:** Bind the tested merge commit from run and attempt
  artifacts, not the current PR merge SHA. Reject stale evidence
  after base movement. Compare checkout ref, action inputs,
  environment, runner, and continue-on-error. Require every
  mandatory step to succeed. Added regression tests.
- **Validation:** Evaluator tests 34 passed; `pnpm verify` (450
  files, 3758 passed, 3 skipped); `pnpm docs:build`.
- **Not completed / risks:** Evaluator still runs only after merge
  to the default branch. Trusted status remains non-required.
- **Next first action:** Independent review of PR #744 after CI.
  Do not migrate the Ruleset or activate reduced mode.

### 2026-12-19, CI-O3B trusted evaluator implementation

- **Status:** partial. Implementation on branch; independent review
  and Owner merge pending. Do not merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/trusted-compatibility-evaluator`,
  [PR #744](https://github.com/vitala89/Intentloom/pull/744).
- **Objective:** Implement the approved CI-O3B trusted Compatibility
  evaluator without Ruleset or reduced-mode changes.
- **Completed:** Verified main `aef0040c` and PR #743. Added a
  default-branch `workflow_run` evaluator, command/config contract,
  pagination, SHA/run/attempt binding, and adversarial tests. Six
  Compatibility jobs and shadow checks preserved. Trusted status
  stays non-required.
- **Validation:** Evaluator tests 28 passed; `pnpm verify` (450
  files, 3752 passed, 3 skipped); `pnpm docs:build`.
- **Not completed / risks:** Evaluator workflow runs only after
  merge to default branch. Ruleset producer proof is incomplete;
  full verification remains the merge gate.
- **Next first action:** Independent review of PR #744 after CI.
  Do not migrate the Ruleset or activate reduced mode.

### 2026-12-19, CI-O3B command provenance correction

- **Status:** partial. Design correction on PR #743; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `docs/ci-trusted-gate-design`,
  [PR #743](https://github.com/vitala89/Intentloom/pull/743).
- **Objective:** Close the remaining CI-O3B trust-boundary gap:
  step names are not proof that tests ran.
- **Completed:** Required the trusted evaluator to verify executed
  workflow `run`/`uses` commands and executable verification
  configuration, not only step names and conclusions. Added a
  no-op adversarial case that preserves job and step names.
  Reconciled Section 5 publication with head, base, and tested
  merge-commit binding. If that enforcement cannot be
  demonstrated, retain full verification. No workflow, Ruleset, or
  reduced-mode change.
- **Validation:** Current Compatibility commands and
  `package.json` test scripts; local gates in the pull request.
- **Not completed / risks:** Design remains unapproved. Command
  and configuration provenance are unproven on this repository.
- **Next first action:** Independent review of the corrected
  design. Do not implement, migrate the Ruleset, activate reduced
  mode, or merge.

### 2026-12-19, CI-O3B design review corrections

- **Status:** partial. Design corrections on PR #743; independent
  review and Owner approval pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `docs/ci-trusted-gate-design`,
  [PR #743](https://github.com/vitala89/Intentloom/pull/743).
- **Objective:** Correct CI-O3B after review: skipped required
  checks, producer provenance, spoofing, and commit binding.
- **Completed:** Recorded that a skipped required job reports
  Success and cannot be used as a merge barrier. Required trusted
  execution to prove workflow path, id, event, run, attempt, and
  step contract. Added anti-spoof rules for the aggregate check.
  Bound PR head, base, and tested merge commit. Added matching
  adversarial cases. If provenance cannot be proven, retain full
  verification. No workflow, Ruleset, or reduced-mode change.
- **Validation:** GitHub required-check and skip documentation;
  PR #743 head/base/merge SHAs; local gates in the pull request.
- **Not completed / risks:** Design remains unapproved. Trusted
  producer and publication path are unproven on this repository.
- **Next first action:** Independent review of the corrected
  design. Do not implement, migrate the Ruleset, activate reduced
  mode, or merge.
