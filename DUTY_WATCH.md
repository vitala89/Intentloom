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

### 2026-12-31, Skill Mutation Plan Integrity implementation

- **Status:** partial. Implementation on branch;
  independent review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `fix/skill-mutation-plan-integrity`,
  [PR #817](https://github.com/vitala89/Intentloom/pull/817).
- **Objective:** Implement the approved Skill Mutation
  Plan Integrity design from PR #816.
- **Completed:** Confirmed `main` at `93cd6517` after
  PR #816. Verify Main succeeded for Ubuntu Node 22,
  Documentation, and CodeQL. Protocol now rejects unknown
  `targetState`. Application prepare and apply share one
  checksum function and reject checksum or action-map
  mismatches before writes. Evidence is
  [section 14](docs/designs/skill-mutation-plan-integrity/SYSTEM_DESIGN.md#14-implementation-evidence).
- **Validation:** Baseline characterization passed on
  unmodified `93cd6517`. `pnpm verify` passed: 550 files,
  4269 tests, 3 skipped. `pnpm docs:build` passed. See
  section 14.
- **Not completed / risks:** Independent review and Owner
  merge pending. Checksum remains integrity, not
  authentication. Replay, delimiter ambiguity, and
  mutation-log atomicity stay residual. Do not start
  P4.C4.8 or merge.
- **Next first action:** Independent review of
  [PR #817](https://github.com/vitala89/Intentloom/pull/817).
  Do not merge.

### 2026-12-31, Skill Mutation Plan Integrity review corrections

- **Status:** partial. Design corrections on branch;
  independent review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `design/skill-mutation-plan-integrity`,
  [PR #816](https://github.com/vitala89/Intentloom/pull/816).
- **Objective:** Address independent review findings on
  the Skill Mutation Plan Integrity design. No production
  implementation.
- **Completed:** Corrected the delimiter-ambiguity example,
  required integrity failure when `approvalEvidence`
  changes without a new checksum, recorded that approval
  and evaluation gates run before proposal writes, aligned
  the trust-boundary diagram with CLI to Application to
  Protocol, required a shared checksum function, and
  required rejected-plan tests to assert zero writes and
  zero directory creation. Q1-Q4 stay unchanged.
- **Validation:** See the pull request for `pnpm verify`
  and `pnpm docs:build` on the correction HEAD.
- **Not completed / risks:** Independent review and Owner
  approval pending. Do not implement, start P4.C4.8, or
  merge.
- **Next first action:** Independent re-review of
  [PR #816](https://github.com/vitala89/Intentloom/pull/816).
  Do not implement or merge.

### 2026-12-31, Skill Mutation Plan Integrity design

- **Status:** partial. Design on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `design/skill-mutation-plan-integrity`,
  [PR #816](https://github.com/vitala89/Intentloom/pull/816).
- **Objective:** Prepare a Design First contract for skill
  mutation plan integrity. No production implementation.
- **Completed:** Confirmed `main` at `42a6f534` after
  PR #815. Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Inspected
  `skill-mutation.ts`, `validateSkillMutationPlan`,
  characterization tests, and P1H.3 residuals. Recorded
  checksum verification, action-to-state consistency,
  protocol state membership, compatibility, threat model,
  slices, and rollback in
  [SYSTEM_DESIGN.md](docs/designs/skill-mutation-plan-integrity/SYSTEM_DESIGN.md).
- **Validation:** Design-only. `pnpm verify` passed: 549
  files, 4262 tests, 3 skipped. `pnpm docs:build` passed.
  Production tests were not rewritten.
- **Not completed / risks:** Independent review and Owner
  approval pending. Current apply still accepts a tampered
  checksum. Do not implement, start P4.C4.8, or merge.
- **Next first action:** Independent review of the design
  pull request. Do not implement or merge.

### 2026-12-31, P4.C4.7 proposal command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-proposal-decomposition`,
  [PR #815](https://github.com/vitala89/Intentloom/pull/815).
- **Objective:** Split `runProposalCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #814 merged as `c4bde45d`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized routing,
  defaults, approval, containment, checksum field rules,
  and unmatched-route timing, then extracted focused
  handlers. Remaining C4 functions stay scheduled.
  Evidence is
  [CLI stabilization §25](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#25-c47-proposal-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Proposal lifecycle, CLI,
  and architecture checks passed. Exact-SHA `pnpm verify`
  on `4f0191a1`, `2672ca57`, and `253704cc` passed: 549
  files, 4262 tests, 3 skipped. `pnpm docs:build` passed.
  See section 25.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #815](https://github.com/vitala89/Intentloom/pull/815).
  Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.6 workspace command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-workspace-decomposition`,
  [PR #814](https://github.com/vitala89/Intentloom/pull/814).
- **Objective:** Split `runWorkspaceCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #813 merged as `1fdfa2a4`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized routing,
  defaults, approval, sandbox review, dry-run apply,
  transaction failure, and unmatched-route timing, then
  extracted focused handlers. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §24](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#24-c46-workspace-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Workspace lifecycle, CLI,
  and architecture checks passed. Exact-SHA `pnpm verify`
  on `63114001` and `7cdb22ae` passed: 545 files, 4255
  tests, 3 skipped. `pnpm docs:build` passed. See section 24.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of the C4.6
  pull request. Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.5 security command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-security-decomposition`,
  [PR #813](https://github.com/vitala89/Intentloom/pull/813).
- **Objective:** Split `runSecurityOperationsCommand` and
  `runSecurityFindingsCommand` under the approved P4.C4 design.
- **Completed:** Confirmed PR #812 merged as `65a7947d`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized routing,
  aliases, defaults, SARIF `resolveWithin` containment,
  baseline, dismissal, risk acceptance, sandbox quirks, and
  unmatched-route timing, then extracted focused handlers.
  Remaining C4 functions stay scheduled. Evidence is
  [CLI stabilization §23](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#23-c45-security-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Security lifecycle, CLI, and
  architecture checks passed. Exact-SHA `pnpm verify` on
  `d8900e51`, `9aec3fd6`, and `8270fc83` passed: 542 files,
  4246 tests, 3 skipped. `pnpm docs:build` passed. See
  section 23.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of the C4.5
  pull request. Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.4 memory await-boundary correction

- **Status:** partial. Correction on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-memory-decomposition`,
  [PR #812](https://github.com/vitala89/Intentloom/pull/812).
- **Objective:** Remove unmatched memory route-group
  awaits and restore original post-catalog order.
- **Completed:** Procedural and lifecycle helpers now
  return synchronously when unmatched. After catalog
  validation, filesystem is resolved before root.
  `runMemoryCommand` awaits only a matched route. Timing
  characterization fails on the previous unmatched
  awaits. Evidence is
  [CLI stabilization §22](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#22-c44-memory-command-decomposition-evidence).
- **Validation:** The timing test failed before the
  correction and passed after it. Memory, CLI, and
  dispatch characterization passed. Exact-SHA
  `pnpm verify` on `290fdf82` passed: 539 files, 4231
  tests, 3 skipped. The same gate passed on docs HEAD
  `2e288bc3`. `pnpm docs:build` passed. See section 22.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #812](https://github.com/vitala89/Intentloom/pull/812).
  Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.4 memory command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-memory-decomposition`,
  [PR #812](https://github.com/vitala89/Intentloom/pull/812).
- **Objective:** Split `runMemoryCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #811 merged as `2fefbe88`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized routing,
  validation order, `args[2]` fallback, approval and
  evidence, project scoping, and index `--clear`
  precedence, then extracted procedural, lifecycle,
  transfer, query, and index responsibilities. Remaining
  C4 functions stay scheduled. Evidence is
  [CLI stabilization §22](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#22-c44-memory-command-decomposition-evidence).
- **Validation:** Memory characterization, lifecycle,
  privacy, import/export, index, CLI, and architecture
  checks passed. `pnpm deps:check` passed. Exact-SHA
  `pnpm verify` on `26780f9a` passed: 538 files, 4229
  tests, 3 skipped. `pnpm docs:build` passed. See
  section 22.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #812](https://github.com/vitala89/Intentloom/pull/812).
  Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.3 workspace flag parser decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-workspace-flags`,
  [PR #811](https://github.com/vitala89/Intentloom/pull/811).
- **Objective:** Split `parseWorkspaceFlags` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #810 merged as `c550abd9`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized flags,
  defaults, duplicates, precedence, `Number.parseInt`
  edge cases, property order, and JSON parsing, then
  extracted those responsibilities. Remaining C4
  functions stay scheduled. Evidence is
  [CLI stabilization §21](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#21-c43-workspace-flag-parser-decomposition-evidence).
- **Validation:** Parser characterization, foundation,
  inception, packed CLI, and architecture checks passed.
  `pnpm deps:check` passed. Exact-SHA `pnpm verify` on
  `3b96e8f7` passed: 536 files, 4221 tests, 3 skipped.
  `pnpm docs:build` passed. See section 21.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #811](https://github.com/vitala89/Intentloom/pull/811).
  Do not merge or start the next C4 family.

### 2026-12-30, P4.C4.2 doctor command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-doctor-decomposition`,
  [PR #810](https://github.com/vitala89/Intentloom/pull/810).
- **Objective:** Split `validateProjectSkills` and
  `runDoctorCommand` under the approved P4.C4 design.
- **Completed:** Confirmed PR #809 merged as `3f82f5ae`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized skill
  discovery, ownership filtering, profile and adapter
  precedence, and doctor error mapping, then extracted
  those responsibilities. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §20](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#20-c42-doctor-command-decomposition-evidence).
- **Validation:** Doctor, daemon, skill-validation,
  packed-process, and dispatch characterization passed.
  Architecture checks and `pnpm deps:check` passed.
  Exact-SHA `pnpm verify` on `0fe63e44` passed: 535 files,
  4167 tests, 3 skipped. `pnpm docs:build` passed. See
  section 20.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #810](https://github.com/vitala89/Intentloom/pull/810).
  Do not merge or start the next C4 family.
