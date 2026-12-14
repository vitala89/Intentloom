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

### 2026-12-14, P2.B3 workflow transition report extraction

- **Status:** complete for B3 delivery. Owner merge is pending.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workflow-transition`,
  [PR #731](https://github.com/vitala89/Intentloom/pull/731).
- **Objective:** Extract the workflow transition intervals report under
  Owner-authorized Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B2 as merged
  ([PR #730](https://github.com/vitala89/Intentloom/pull/730) /
  `9e007d6`). Stage A locked
  `validateWorkflowTransitionIntervalsReport` through the public API,
  barrel 4229/4517, zero protocol SCCs. Stage B moved three declarations
  to `workflow-summary/workflow-summary-transition.ts` (173/181), split
  the validator under the 80-line hard limit, and lowered `index.ts` to
  4109/4394 with explicit re-exports only; no subpath; helpers stay
  private. Public API and Neutron topology preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (435 files, 3646 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** Owner merges only. B4–B22 not started.
- **Next first action:** Owner reviews and merges the B3 PR. Do not
  start B4, P3–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-14, P2.B2 workflow contracts extraction

- **Status:** complete for B2 delivery. Merged on main as `9e007d6`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workflow-contracts`,
  [PR #730](https://github.com/vitala89/Intentloom/pull/730).
- **Objective:** Extract shared workflow contracts under Owner-authorized
  Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B1 as merged
  ([PR #729](https://github.com/vitala89/Intentloom/pull/729) /
  `a6e65b6`). Stage A locked three public types and
  `engineeringCaseType` via public validators, barrel 4242/4533, zero
  protocol SCCs. Stage B moved five declarations to
  `workflow-summary/workflow-summary-contracts.ts` (26/31); `index.ts`
  is 4229/4517 with explicit type re-exports; `engineeringCaseTypes`
  stays module-private; `engineeringCaseType` is not root-exported;
  quality baseline lowered; no subpath. Public API and Neutron topology
  preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (434 files, 3643 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** None for B2. B3 follows separately.
- **Next first action:** Continue from the B3 watch entry.

### 2026-12-14, P2.B1 lifecycle contracts extraction

- **Status:** complete for B1 delivery. Merged on main as `a6e65b6`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-lifecycle-contracts`,
  [PR #729](https://github.com/vitala89/Intentloom/pull/729).
- **Objective:** Extract `TrustClass` and `RetentionState` under
  Owner-authorized Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B0 as merged
  ([PR #728](https://github.com/vitala89/Intentloom/pull/728) /
  `d128df1`). Stage A locked unions, public type imports, consumer
  compatibility, barrel 4243/4535, zero protocol SCCs. Stage B moved
  types to `lifecycle/lifecycle-contracts.ts` (6/7); `index.ts` is
  4242/4533 with type-only import and explicit type re-exports; quality
  baseline lowered; no subpath. Public API and Neutron topology
  preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (433 files, 3640 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** None for B1. B2 follows separately.
- **Next first action:** Continue from the B2 watch entry.

### 2026-12-14, P2.B0 private protocol value helpers

- **Status:** complete for B0 delivery. Owner merge is pending.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-private-value-helpers`,
  [PR #728](https://github.com/vitala89/Intentloom/pull/728).
- **Objective:** Extract the six private protocol value helpers under
  Owner-authorized Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Stage A characterization locked success, rejection,
  codes, messages, and precedence via public parsers; baseline exports
  (514 names), package exports, barrel 4280/4578, zero protocol SCCs.
  Stage B moved helpers to `protocol-value/protocol-value.ts` (47/53);
  `index.ts` is 4243/4535; quality baseline lowered; no subpath or root
  re-export. Public API and Neutron topology preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify`; `pnpm docs:build`; staged checks;
  `git diff --check`. Evidence in the pull request.
- **Not completed / risks:** Owner merges only. B1–B22 not started.
- **Next first action:** Owner reviews and merges the B0 PR. Do not
  start B1, P3–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-13, Protocol stabilization design Revision 4

- **Status:** complete for design revision. Owner merge is pending.
- **Agent/tool:** Cursor (Grok).
- **Branch / PR:** `docs/protocol-stabilization-design`,
  [PR #727](https://github.com/vitala89/Intentloom/pull/727).
- **Objective:** Keep accepted Revision 4 architecture; correct Stage B
  verification to the repository checker.
- **Completed:** `extraction-graph-simulation.mjs` is a planned model
  only. Stage B uses `cyclesForRoot` (import-only and re-export
  inclusive, type-only included) and `collectDependencyReport`. Any
  protocol SCC or layer violation fails the slice. No second engine.
  B0–B22 order and Rev 3/4 architecture unchanged.
- **Validation:** Local checks in the pull request. Documentation only.
- **Not completed / risks:** Owner review and merge. No implementation.
- **Next first action:** Owner reviews Revision 4 on PR #727. Do not
  start B0, P3–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-13, Protocol stabilization design Revision 3

- **Status:** complete for design revision. Superseded by Revision 4.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `docs/protocol-stabilization-design`,
  [PR #727](https://github.com/vitala89/Intentloom/pull/727).
- **Objective:** Complete the B-slice dependency DAG on accepted Rev 2.
- **Completed:** B1 lifecycle; finding before policy; B0–B22 declared DAG.
- **Validation:** Local checks in the pull request. Documentation only.
- **Not completed / risks:** Superseded by the Revision 4 entry above.
- **Next first action:** Read the Revision 4 entry above.

### 2026-12-13, Protocol stabilization design Revision 2

- **Status:** complete for design revision. Owner merge is pending.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `docs/protocol-stabilization-design`,
  [PR #727](https://github.com/vitala89/Intentloom/pull/727).
- **Objective:** Resolve independent review findings on the P2A design.
- **Completed:** B0 moved to `protocol-value/`; shared workflow
  contracts before transition; subagent block kept in `index.ts`;
  quality parsers assigned; measured forecasts and exact export map;
  PR-01/PR-06/PR-09 tightened.
- **Validation:** Local checks in the pull request. Documentation only.
- **Not completed / risks:** Superseded by Revision 3 on the same PR.
- **Next first action:** Read the Revision 3 entry above.

### 2026-12-13, P1 gate audit documentation correction

- **Status:** complete for documentation correction. Owner merge is pending.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `docs/p1-stabilization-closure`,
  [PR #726](https://github.com/vitala89/Intentloom/pull/726).
- **Objective:** Correct stale present-state wording and strengthen §32.2
  behavior-preservation evidence without changing the PASS verdict.
- **Completed:** Distinguished historical baselines from present state in
  the SYSTEM_DESIGN opening and program-status. Expanded §32.2.1 with
  approved slice characterization and review records. Recorded preserved
  security limitations and deferred work in §32.4.
- **Validation:** `pnpm docs:build`, `pnpm verify:staged`, documentation
  boundaries, and `git diff --check` on this correction. Prior gate
  `pnpm verify` evidence remains on the branch.
- **Not completed / risks:** Owner merge remains. No release.
- **Next first action:** Owner reviews and merges PR #726. Do not start
  P2–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-13, P1 gate final stabilization audit

- **Status:** complete for documentation audit. Owner merge is pending.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `docs/p1-stabilization-closure`,
  [PR #726](https://github.com/vitala89/Intentloom/pull/726).
- **Objective:** Run the P1 gate against merged PR #725 and declare P1
  complete only if every criterion PASSes.
- **Completed:** Preflight matched `main` `843a063`, a clean tree, and green
  hosted CI. The section 20 and section 14 matrix is all PASS in
  [SYSTEM_DESIGN.md §32](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit).
  Reconciled `PROJECT_STATE.md`, program status, the stabilization README,
  ratchets §14, and this handoff. AFS-6, P2–P6, Undo U4, and Desktop Undo
  U5 stay deferred or unstarted.
- **Validation:** `pnpm deps:check` → 1 grandfathered cycle, 0 layer
  violations. `pnpm verify` → 431 files, 3630 passed, 3 skipped.
  Topology and barrel surface tests passed. `pnpm docs:build` completed.
  `pnpm verify:staged` and `git diff --check` were clean. Node v22.23.2,
  pnpm 10.12.4.
- **Not completed / risks:** Owner merge of this documentation pull request
  remains. No release.
- **Next first action:** Owner reviews and merges the documentation pull
  request. Do not start P2–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-13, Export-only application barrel implementation

- **Status:** complete for implementation review. Owner merge is pending.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `refactor/export-only-application-barrel`,
  [PR #725](https://github.com/vitala89/Intentloom/pull/725).
- **Objective:** Replace import-backed application barrel exports with direct
  re-exports.
- **Completed:** Stage A locked 17 imports, 258 names, 21 stars, 76 runtime
  requests, value identities, the Neutron-only cycle, and 12 package exports.
  Stage B measured 346 effective and 347 physical lines, with zero imports
  and zero local implementations. The name set, stars, runtime order,
  identities, cycle, and package exports match. The barrel baseline and
  seven growth exceptions are removed. The Neutron exception stays.
  Continuing an approved roadmap after the design merge is recorded in
  [Design First](docs/governance/DESIGN_FIRST_POLICY.md).
- **Validation:** `pnpm verify` passed: 431 files, 3630 passed, 3 skipped.
  `pnpm deps:check` reported one grandfathered cycle and zero layer
  violations. `pnpm docs:build` completed. `git diff --check` was clean.
  Node v22.23.2 and pnpm 10.12.4.
- **Not completed / risks:** The owner has not merged. P1 is not complete.
  Moved names appear earlier in the export list. Graphify did not resolve
  the barrel import edges.
- **Next first action:** The owner reviews and merges the pull request. Do
  not release or run the P1 gate.
