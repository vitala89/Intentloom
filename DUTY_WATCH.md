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

### 2027-01-02, P4.C4.16 specialized packs parser decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-specialized-packs-parse`,
  [PR #826](https://github.com/vitala89/Intentloom/pull/826).
- **Objective:** Split `parseSpecializedPacksFlags` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #825 merged as `8f0f7eba`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized first-party
  and external preview/activate parsing, then separated
  scanning, value validation, list normalization, and
  result construction. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §34](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#34-c416-specialized-packs-parser-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Specialized pack, external
  activation, approval, CLI, security, and architecture
  checks passed. Exact-SHA `pnpm verify` on `4d236fec`
  and `a500c2d7` passed: 578 files, 4460 tests, 3 skipped.
  `pnpm docs:build` passed. See section 34.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.17 or C5.
- **Next first action:** Independent review of
  [PR #826](https://github.com/vitala89/Intentloom/pull/826).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.15 checkpoint command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-checkpoint-command`,
  [PR #825](https://github.com/vitala89/Intentloom/pull/825).
- **Objective:** Split `runCheckpointCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #824 merged as `f925b60e`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized create,
  pause, cancel, redirect, resume, list, and delete, then
  separated those seven handlers. Remaining C4 functions
  stay scheduled. Evidence is
  [CLI stabilization §33](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#33-c415-checkpoint-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Checkpoint lifecycle,
  state transition, stale-plan, CLI, security, and
  architecture checks passed. Exact-SHA `pnpm verify` on
  `d4dd2a7c` passed: 575 files, 4429 tests, 3 skipped.
  Exact-SHA `pnpm verify` on `c90ffff6` passed with the same
  counts. `pnpm docs:build` passed. See section 33.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.16 or C5.
- **Next first action:** Independent review of
  [PR #825](https://github.com/vitala89/Intentloom/pull/825).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.14 Neutron command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-neutron-command`,
  [PR #824](https://github.com/vitala89/Intentloom/pull/824).
- **Objective:** Split `runNeutronCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #823 merged as `7d1b3160`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized sync and
  subagent spawn, get, and list, then separated those four
  handlers. Remaining C4 functions stay scheduled. Evidence
  is
  [CLI stabilization §32](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#32-c414-neutron-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Neutron, subagent, workspace
  sync, CLI, security, and architecture checks passed.
  Exact-SHA `pnpm verify` on `268abb90` passed: 572 files,
  4419 tests, 3 skipped. Exact-SHA `pnpm verify` on `4a7b708e`
  passed with the same counts. `pnpm docs:build` passed. See
  section 32.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.15 or C5.
- **Next first action:** Independent review of
  [PR #824](https://github.com/vitala89/Intentloom/pull/824).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.13 blueprint parser decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-blueprint-parse`,
  [PR #823](https://github.com/vitala89/Intentloom/pull/823).
- **Objective:** Split `parseBlueprintFlags` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #822 merged as `cf76cdbe`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized propose,
  compare, approve, and revoke, duplicates, precedence,
  positional tiers, and property order, then separated
  scanning, tier validation, positional resolution, and
  result construction. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §31](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#31-c413-blueprint-parser-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Blueprint, Foundation, CLI,
  approval, security, and architecture checks passed.
  Exact-SHA `pnpm verify` on `feb4b297` passed: 569 files,
  4409 tests, 3 skipped. Exact-SHA `pnpm verify` on `36a56e11`
  passed with the same counts. `pnpm docs:build` passed. See
  section 31.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.14 or C5.
- **Next first action:** Independent review of
  [PR #823](https://github.com/vitala89/Intentloom/pull/823).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.12 update command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-update-command`,
  [PR #822](https://github.com/vitala89/Intentloom/pull/822).
- **Objective:** Split `runUpdateCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #821 merged as `000f1460`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized plan,
  apply, and standard feature planning, then separated
  those three branches. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §30](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#30-c412-update-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Update, adoption, rollback,
  CLI, security, and architecture checks passed. Exact-SHA
  `pnpm verify` on `9f294b63` passed: 566 files, 4377 tests,
  3 skipped. Exact-SHA `pnpm verify` on `76189ce9` passed
  with the same counts. `pnpm docs:build` passed. See
  section 30.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.13 or C5.
- **Next first action:** Independent review of
  [PR #822](https://github.com/vitala89/Intentloom/pull/822).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.11 foundation scaffold parser decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-scaffold-parse`,
  [PR #821](https://github.com/vitala89/Intentloom/pull/821).
- **Objective:** Split `parseScaffoldFlags` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #820 merged as `d9035a44`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized the six
  scaffold subcommands, duplicates, precedence, list
  normalization, empty values, and property order, then
  separated scanning, value validation, list parsing, and
  result construction. Remaining C4 functions stay
  scheduled. Evidence is
  [CLI stabilization §29](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#29-c411-foundation-scaffold-parser-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Foundation, scaffold, CLI,
  security, and architecture checks passed. Exact-SHA
  `pnpm verify` on `57df429a` and `94294b99` passed: 562
  files, 4359 tests, 3 skipped. `pnpm docs:build` passed.
  See section 29.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.12 or C5.
- **Next first action:** Independent review of
  [PR #821](https://github.com/vitala89/Intentloom/pull/821).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.10 harness argument parser decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-harness-parse`,
  [PR #820](https://github.com/vitala89/Intentloom/pull/820).
- **Objective:** Split `parseHarnessArguments` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #819 merged as `43fd8084`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized inspect,
  replay, and benchmark defaults, duplicates, precedence,
  numeric quirks, and matrix-observation, then separated
  scanning, option validation, and result construction.
  Remaining C4 functions stay scheduled. Evidence is
  [CLI stabilization §28](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#28-c410-harness-argument-parser-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Harness parser, CLI, replay,
  benchmark, and architecture checks passed. Exact-SHA
  `pnpm verify` on `61ce7b4a` passed: 560 files, 4337 tests,
  3 skipped. Exact-SHA `pnpm verify` on `64dfeb56` passed
  with the same counts. `pnpm docs:build` passed. See
  section 28.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.11 or C5.
- **Next first action:** Independent review of
  [PR #820](https://github.com/vitala89/Intentloom/pull/820).
  Do not merge or start the next C4 family.

### 2027-01-01, P4.C4.9 adopt apply timing correction

- **Status:** partial. Correction on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-adopt-decomposition`,
  [PR #819](https://github.com/vitala89/Intentloom/pull/819).
- **Objective:** Restore original apply sequencing after
  the plan file is read.
- **Completed:** Removed the extra `readAdoptionPlan`
  async boundary. Apply now reads, parses, and calls
  `applyProjectAdoption` in the original order. A timing
  characterization failed on the previous helper and
  passed on the `c27a6e29` baseline and the correction.
  Evidence is
  [CLI stabilization §27](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#27-c49-adopt-command-decomposition-evidence).
- **Validation:** The timing test failed before the
  correction and passed after it. Adopt characterization,
  packed CLI, rollback, and architecture checks passed.
  Exact-SHA `pnpm verify` on `fd198a11` passed: 558
  files, 4295 tests, 3 skipped. `pnpm docs:build`
  passed. See section 27.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start C4.10 or C5.
- **Next first action:** Independent review of
  [PR #819](https://github.com/vitala89/Intentloom/pull/819).
  Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.9 adopt command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-adopt-decomposition`,
  [PR #819](https://github.com/vitala89/Intentloom/pull/819).
- **Objective:** Split `runAdoptCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #818 merged as `c27a6e29`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized plan,
  apply, and standard adoption, then extracted those
  responsibilities. Remaining C4 functions stay scheduled.
  Evidence is
  [CLI stabilization §27](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#27-c49-adopt-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Adoption, packed CLI,
  rollback, failure-path, and architecture checks passed.
  Exact-SHA `pnpm verify` on `b04e6452` and `fab5aba1`
  passed: 558 files, 4294 tests, 3 skipped.
  `pnpm docs:build` passed. See section 27.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #819](https://github.com/vitala89/Intentloom/pull/819).
  Do not merge or start the next C4 family.

### 2026-12-31, P4.C4.8 session command decomposition

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/p4-cli-session-decomposition`,
  [PR #818](https://github.com/vitala89/Intentloom/pull/818).
- **Objective:** Split `runSessionCommand` under the
  approved P4.C4 design.
- **Completed:** Confirmed PR #817 merged as `f67798f1`.
  Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Characterized routing,
  output bytes, identifier precedence, defaults, isolation,
  deletion, export containment, and unmatched-route timing,
  then extracted focused handlers. Remaining C4 functions
  stay scheduled. Evidence is
  [CLI stabilization §26](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#26-c48-session-command-decomposition-evidence).
- **Validation:** Characterization passed on the unmodified
  baseline and after the split. Session lifecycle, export,
  failure-path, CLI, and architecture checks passed.
  Exact-SHA `pnpm verify` on `901df171` and `5a3524a3`
  passed: 554 files, 4278 tests, 3 skipped.
  `pnpm docs:build` passed. See section 26.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start remaining C4 families or C5.
- **Next first action:** Independent review of
  [PR #818](https://github.com/vitala89/Intentloom/pull/818).
  Do not merge or start the next C4 family.
