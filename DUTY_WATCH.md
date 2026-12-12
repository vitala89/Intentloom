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

### 2026-12-12, Adoption import retarget review correction

- **Status:** complete for the review correction and local verification.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `refactor/adoption-import-retarget`,
  [PR #721](https://github.com/vitala89/Intentloom/pull/721).
- **Objective:** Replace the two file-wide `no-shadow` disables with
  function-scoped suppressions.
- **Completed:** Scoped the rule to `adoptGeneratedFiles`,
  `applyPermittedAdoptionSync`, and the three workspace proposal operations.
  Each comment names the rule, the one-parameter shadow, the owner, and the
  review trigger. Approved function hashes are unchanged.
- **Validation:** `pnpm verify` passed: 430 files, 3628 passed, 3 skipped.
  `pnpm deps:check` reported one grandfathered cycle and zero layer
  violations. `git diff --check` was clean. Section 30.8 records adoption
  240 / 256 and workspace lifecycle 165 / 180.
- **Not completed / risks:** Hosted checks on the correction are pending.
  Merge and P1K.17 have not started. The next edit to a suppressed function
  should rename its port parameter and remove that suppression.
- **Next first action:** Review the function-scoped suppressions in PR #721.
  Do not merge and do not start P1K.17.

### 2026-12-12, Adoption import retarget implementation

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `refactor/adoption-import-retarget`,
  [PR #721](https://github.com/vitala89/Intentloom/pull/721).
- **Objective:** Implement the approved P1K.16 adoption import retarget.
- **Completed:** Recorded Owner approval of the five section 30.7 decisions
  against `b90303cf`. Moved five wrappers verbatim and retargeted six
  imports. Removed the application-root-barrel exception. Lowered the
  `index.ts` baseline to 488 / 511. Both SCC graphs are the Neutron trio.
- **Validation:** Stage A before the move: 10 files, 50 tests. `pnpm verify`
  passed: 430 files, 3628 passed, 3 skipped. `pnpm deps:check` reported one
  grandfathered cycle and zero layer violations. `pnpm docs:build` completed.
  `git diff --check` was clean. Main CI at the design SHA is linked from
  [PR #721](https://github.com/vitala89/Intentloom/pull/721).
- **Not completed / risks:** Independent review, hosted checks, and merge
  are pending. `index.ts` remains above 400 effective lines. P1K.17 has
  not started. Graphify had no local index at the start of this session.
- **Next first action:** Review the failure paths and Neutron-only SCC
  arrays in PR #721. Do not merge and do not start P1K.17.

### 2026-12-12, Adoption import retarget design

- **Status:** complete for design preparation.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `docs/adoption-import-retarget`,
  [PR #720](https://github.com/vitala89/Intentloom/pull/720).
- **Objective:** Close P1K.15 from merged evidence and publish the P1K.16
  design gate.
- **Completed:** Recorded the PR #719 merge and its hosted checks. Verified
  the P1K.15 acceptance against PR #709. Measured the 12-member barrel and
  the proposed Neutron-only graph in section 30.
- **Validation:** `pnpm verify:staged` passed. `pnpm deps:check` reported two
  grandfathered cycles and zero layer violations. `pnpm verify` passed:
  430 files, 3626 passed, 3 skipped. `pnpm docs:build` completed, and
  `git diff --check` was clean.
- **Not completed / risks:** Section 30.7 awaits explicit Owner approval.
  P1K.17 has not started. Formatting can move the modeled barrel size by a
  few lines.
- **Next first action:** Review the colocated owners, six retargets, and
  SCC arrays in section 30, then record the Owner decision before any
  production edit.

### 2026-12-12, Approved Apply dispatcher implementation

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `refactor/approved-apply-dispatcher`,
  [PR #719](https://github.com/vitala89/Intentloom/pull/719).
- **Objective:** implement the Owner-approved P1K.14 Option B dispatcher
  extraction from the design merged in PR #718.
- **Completed:** characterized gate, metadata, baseline, and rollback
  behavior, then moved `synchronizeGeneratedFiles` to the generated-file
  leaf and retargeted the engine and harness sample. The barrel baseline
  is now 556 / 584. Import-only cycles stay the Neutron trio. The
  re-export barrel component is the predicted 12 members.
- **Validation:** Stage A passed before and after the move (14 tests).
  `pnpm deps:check` reported two grandfathered cycles and zero layer
  violations. `pnpm verify` passed: 430 files, 3626 passed, 3 skipped.
  `pnpm docs:build` completed and `git diff --check` was clean.
- **Not completed / risks:** independent review and merge remain open.
  The barrel is three lines above the in-memory 553 / 581 model. P1K.15
  has not started.
- **Next first action:** review the Stage A and Stage B commits, the
  engine function hash, and the exact SCC arrays before merge.

### 2026-12-12, Approved Apply Dispatcher design gate

- **Status:** complete for design preparation.
- **Agent/tool:** Codex.
- **Branch / PR:** `docs/approved-apply-dispatcher-design`.
  [Design PR](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fapproved-apply-dispatcher-design).
- **Completed:** reconciled the P1K.13 merge and documented Option B,
  measured source budgets, exact cycle evidence, and staged acceptance.
  [Design and approval decisions](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#29-p1k14-approved-apply-dispatcher--design-first-gate).
- **Validation:** verified main and all hosted jobs at the P1K.13 merge.
  The design PR records local validation.
- **Pending:** explicit Project Owner approval. Stage A and Stage B await
  approval. P1K.15 and later slices remain deferred.
- **Next first action:** review section 29.5 against the Option B evidence
  and record the Owner decision.

### 2026-12-12, Workspace composition review closure

- **Status:** complete for documentation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/workspace-composition-bindings`,
  [PR #717](https://github.com/vitala89/Intentloom/pull/717).
- **Objective:** close the P1K.13 authorization and approval-status review.
- **Completed:** verified the two original Owner messages against the
  Stage A commit, recorded the evidence in section 28.18, and aligned the
  section 28 opening with the current decision. Section 28.21 retains the
  historical pending status.
- **Validation:** the pull request records checks on the documentation
  follow-up. The follow-up diff contains documentation only.
- **Not completed / risks:** the pull request remains open for the maintainer.
- **Next first action:** review the Row 11 source references and checks in
  PR #717.

### 2026-12-12, Workspace composition bindings

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/workspace-composition-bindings`.
  [Implementation pull request](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fworkspace-composition-bindings).
- **Objective:** implement the authorized P1K.13 workspace composition extraction.
- **Completed:** committed characterization first, then moved the three
  declarations to their owning modules and lowered the barrel baseline.
  Section 28.22 records the approved adjustments and measurements.
- **Validation:** all 23 characterization tests passed before and after the
  move. Exact cycle arrays matched the post-cleanup baseline. The pull
  request records local verification and hosted checks on its final head.
- **Not completed / risks:** independent review and merge remain open.
  AFS-6 remains deferred.
- **Next first action:** independently review the two commits, their
  verification evidence, and the dependency and public surface assertions.

### 2026-12-11, Agent token tooling guide

- **Status:** complete for documentation and local verification.
- **Agent/tool:** Claude Code.
- **Branch / PR:** `docs/land-agent-token-tooling-guide`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fland-agent-token-tooling-guide).
  [PR #715](https://github.com/vitala89/Intentloom/pull/715) merged into the
  design branch instead of `main`; this branch lands the same commits.
- **Objective:** publish setup and removal steps for the tools the Project
  Owner approved in the [design](docs/designs/agent-token-tooling/SYSTEM_DESIGN.md).
- **Completed:** added the [guide](docs/guides/AGENT_TOKEN_TOOLING.md) for
  ccusage, Graphify, RTK, and the TokenEconomizer trial, with per-agent
  support and telemetry settings. Ignored project-scoped Graphify skill
  paths. Linked the guide from `AGENTS.md` and `docs/README.md`.
- **Validation:** see the linked pull request for `pnpm verify` results.
- **Not completed / risks:** no tool was installed or measured. Commands
  follow upstream documentation read on 2026-12-11.
- **Next first action:** after merge, record a ccusage baseline before
  installing RTK or TokenEconomizer, then follow the guide one tool at a time.

### 2026-12-11, Agent token tooling design

- **Status:** complete for design preparation and local verification.
- **Agent/tool:** Claude Code.
- **Branch / PR:** `docs/agent-token-tooling-design`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fagent-token-tooling-design).
- **Objective:** propose opt-in local tools that reduce agent token use while
  working on this repository, within the telemetry, hook, and install rules.
- **Completed:** checked repository and session tool state, read upstream
  documentation for nine candidates, and proposed keeping Graphify, adding
  RTK, a measured TokenEconomizer trial, optional context-mode, and offline
  ccusage. [System design](docs/designs/agent-token-tooling/SYSTEM_DESIGN.md).
  Corrected the AFS-7 line in `PROJECT_STATE.md`: PR #713 merged.
- **Validation:** see the linked pull request for `pnpm verify` results.
- **Not completed / risks:** the Project Owner approved the design on
  2026-12-11, deferring context-mode and dropping the check script. The
  design merged in [PR #714](https://github.com/vitala89/Intentloom/pull/714).
  No tool is installed. Savings figures are vendor-reported.
- **Next first action:** see the guide entry above.

### 2026-12-11, AFS-7 CLI source layout

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/cli-source-layout`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fcli-source-layout).
- **Objective:** implement the Project Owner-approved
  [CLI layout design](https://github.com/vitala89/Intentloom/pull/712),
  merged at `be4e3c05c0272abf68f1d814302e2cd6e250888d`.
- **Completed:** moved 70 files, extracted command parsers and workspace
  presentation, added import enforcement, and removed 65 CLI naming exceptions.
  The source root contains only `bin.ts`, `cli-entry.ts`, and `index.ts`.
- **Validation:** see the implementation pull request for the baseline and
  final process and AFS-4 characterization results, staged checks, and
  `pnpm verify`. All tracked snapshots match the baseline.
- **Not completed / risks:** independent review, hosted compatibility checks,
  and merge are pending.
- **Next first action:** review the rename commit, parser extractions, and
  boundary fixtures against the approved design.
