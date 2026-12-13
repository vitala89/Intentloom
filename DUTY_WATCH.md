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

### 2026-12-13, Protocol stabilization design

- **Status:** complete for design preparation. Owner merge is pending.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `docs/protocol-stabilization-design`.
- **Objective:** Design First for P2A protocol barrel, subpaths, and
  source layout. No production edit.
- **Completed:** Remeasured `packages/protocol` on `fd16dbd`. Recorded
  the empty SCC, the 47-file relative-import recount, and the slice
  sequence in
  [protocol stabilization](docs/designs/protocol-stabilization/SYSTEM_DESIGN.md).
- **Validation:** Remote main matches `fd16dbd`. Documentation, CodeQL,
  and Compatibility succeeded on that commit. Local checks are in the
  pull request.
- **Not completed / risks:** Owner review and merge. Implementation has
  not started. Parser-split slices can change a rejection message if
  Stage A is skipped.
- **Next first action:** Owner reviews and merges the design pull
  request. Do not start B0, P3 through P6, Undo U4, Desktop Undo U5, or
  AFS-6.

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

### 2026-12-13, Export-only application barrel design

- **Status:** complete for design preparation. Implementation has not started.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `docs/export-only-application-barrel`,
  [PR #724](https://github.com/vitala89/Intentloom/pull/724).
- **Objective:** Close P1K.16 from merged evidence and publish the P1K.17
  export-only barrel design.
- **Completed:** Recorded PRs #721, #722, and #723. Measured the formatted
  export-from model at 346 effective and 347 physical lines. Neutron-only
  SCC membership and zero layer violations stay.
  [Section 31](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#31-p1k17-export-only-application-barrel--design-first-gate).
- **Validation:** `pnpm verify` passed: 430 files, 3628 passed, 3 skipped.
  `pnpm deps:check` reported one grandfathered cycle and zero layer
  violations. `pnpm docs:build` completed. `git diff --check` was clean.
  Main CI on `8c7522e` is linked from section 31.
- **Not completed / risks:** Owner approval, Stage A, and Stage B have not
  started. Moved names appear earlier in the export list. Initialization
  order stays.
- **Next first action:** The owner reviews section 31. Do not edit production
  code, add tests, merge, release, or run the P1 gate.

### 2026-12-13, Adoption import retarget recovery closure

- **Status:** complete for the recovery record. Owner merge is pending.
- **Agent/tool:** Cursor (Grok 4.7).
- **Branch / PR:** `revert/adoption-import-retarget`,
  [PR #722](https://github.com/vitala89/Intentloom/pull/722).
- **Objective:** Describe the net diff of PR #722 as the scoped `no-shadow`
  correction.
- **Completed:** PR #721 merged as squash `323f9d9` with file-wide disables.
  [PR #723](https://github.com/vitala89/Intentloom/pull/723) merged the
  reviewed tree onto the recovery branch. The net diff against `main` is
  the function-scoped suppressions. The 488 / 511 baseline, approved
  hashes, and Neutron-only SCC stay in place. The implementation was not
  reverted again.
- **Validation:** Hosted checks for the final head are linked from PR #722.
- **Not completed / risks:** The owner has not merged PR #722. P1K.17 has
  not started.
- **Next first action:** The owner reviews the scoped suppressions in
  PR #722 and merges it. Do not revert the implementation and do not start
  P1K.17.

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
