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

### 2026-12-19, CI-O3B trusted gate design

- **Status:** partial. Design PR prepared; independent review and
  Owner approval pending. No merge from this agent.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `docs/ci-trusted-gate-design`,
  [PR #743](https://github.com/vitala89/Intentloom/pull/743).
- **Objective:** CI-O3B — design a trusted Compatibility gate and
  staged Ruleset migration without implementation.
- **Completed:** Verified main `2cb71030`. CI-O3 PR and Verify Main
  Compatibility succeeded, including both shadow jobs. Reconciled
  CI-O2 Verify Main: attempt 1 cancelled; attempt 2 of run
  50197657808 succeeded. Updated the existing CI optimization
  design with trusted execution, SHA/run/attempt binding,
  fail-closed reruns, adversarial tests, staged Ruleset migration,
  reduced-mode criteria, metrics, and rollback. No workflow,
  Ruleset, or reduced-mode change.
- **Validation:** Hosted CI on `2cb71030` and `ca09d370`; Ruleset
  API required contexts; local gates recorded in the pull request.
- **Not completed / risks:** Design is unapproved. Shadow jobs still
  execute pull-request scripts. Six Compatibility names remain
  required.
- **Next first action:** Independent design review, then explicit
  Owner approval. Do not implement, migrate the Ruleset, activate
  reduced mode, or merge.

### 2026-12-18, CI-O3 shadow evidence and attempt binding

- **Status:** partial. Hardening on PR #742; independent review and
  Owner merge pending.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/risk-based-compatibility-shadow`,
  [PR #742](https://github.com/vitala89/Intentloom/pull/742).
- **Objective:** Close remaining CI-O3 findings: required runAttempt,
  full evidence schema, attempt-scoped artifacts, force-full for
  executable/symlink modes and governance policy paths.
- **Completed:** Policy `ci-o3-shadow-3`. Gate and classifier require
  runAttempt; missing values fail closed. Evidence schema validates
  event, baseSha, changedPaths, and reasons. Artifacts include
  run_attempt. Executable/symlink/gitlink modes and
  `docs/governance/` force full. Regression tests added.
- **Validation:** Hardening unit tests 54 passed; `pnpm verify` (447
  files, 3724 passed, 3 skipped); `pnpm docs:build` and staged checks
  before push.
- **Not completed / risks:** No Ruleset/reduced mode. Owner CI-O2
  rerun of `50197657808` still required.
- **Next first action:** Independent review of PR #742 after CI;
  Owner merges only after review.

### 2026-12-18, CI-O3 Compatibility shadow hardening

- **Status:** partial. Hardening on PR #742; independent review and
  Owner merge pending.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/risk-based-compatibility-shadow`,
  [PR #742](https://github.com/vitala89/Intentloom/pull/742).
- **Objective:** Harden CI-O3 shadow gate and allowlist; correct
  CI-O2 Verify Main cancellation record.
- **Completed:** Aggregate gate now enforces the canonical six-job
  set independently of classifier artifacts; rejects empty/partial/
  duplicated/unknown expected sets and stale evidence bindings.
  Narrowed reduced-candidate allowlist. Added false-positive PASS
  regression tests. Documented trusted-policy boundary. Corrected
  CI-O2 docs: run 50197657808 cancelled macOS Node 24.
- **Validation:** `pnpm verify` (447 files, 3710 passed, 3 skipped);
  hardening unit tests 40/40; `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`. Head `b0aebd6e`. Agent cannot rerun Actions
  (403 on `50197657808`).
- **Not completed / risks:** Owner must `gh run rerun 50197657808
--failed` and confirm Node 24 success. No Ruleset/reduced mode.
- **Next first action:** Owner reruns CI-O2 failed jobs; independent
  review of PR #742; Owner merge.
