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

### 2026-12-26, P2.L2 quality-gate rename inheritance

- **Status:** partial. Review finding addressed on the L2
  branch. Independent review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-foundation-layout`,
  [PR #784](https://github.com/vitala89/Intentloom/pull/784).
- **Objective:** Restrict quality-baseline inheritance to
  genuine renames of governed production sources. Keep the
  Foundation layout. Do not start L3.
- **Completed:** `scripts/previous-source-path.mjs` now
  records only production-to-production Git renames. Copies
  and non-production sources no longer inherit a baseline.
  Foundation layout files stay. Quality limits and
  exceptions stay.
- **Validation:** Regression tests cover unchanged oversized
  production renames, oversized growth, non-production
  moves, and copies on staged and pull-request gates.
  `pnpm verify` 516/4068 passed, 3 skipped;
  `pnpm verify:staged`; `git diff --check`;
  `validate-diff` against `332072cb`. Exact-head hosted
  CI on `312f216a` is recorded on the pull request.
- **Not completed / risks:** Owner merges only. Do not start
  L3. Desktop SEA macOS cancelled with `runner_id` 0 and
  empty steps; that job is not treated as passed.
- **Next first action:** Independent review of
  [PR #784](https://github.com/vitala89/Intentloom/pull/784).
  Do not merge or start L3–L7.

### 2026-12-26, P2.L2 protocol foundation layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-foundation-layout`,
  [PR #784](https://github.com/vitala89/Intentloom/pull/784).
- **Objective:** Move the protocol root `foundation-*` files into
  `packages/protocol/src/foundation/` after Verify Main on
  `332072cb`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded seven `foundation-*` files; section
  4 named eight. Incoming edges were 7 re-exports plus
  daemon-rpc and scaffold-parse imports. Stage B used
  `git mv`, retargeted those edges and outgoing root
  specifiers, removed 7 `loose-file` rows, and relocated the
  473/525 quality exception. Root TypeScript files besides
  `index.ts` went from 49 to 42. Quality checks now follow
  Git renames. No barrel was added. The 32-key export map
  and frozen Neutron invariants stay.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 516/4062 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L3. Automatic Compatibility did not start.
- **Next first action:** Independent review of
  [PR #784](https://github.com/vitala89/Intentloom/pull/784).
  Do not merge or start L3–L7.

### 2026-12-26, P2.L1 protocol adoption layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-adoption-layout`,
  [PR #783](https://github.com/vitala89/Intentloom/pull/783).
- **Objective:** Move the protocol root `adoption-*` files into
  `packages/protocol/src/adoption/` after Verify Main on
  `11a362cd`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded fourteen `adoption-*` files; section
  4 named thirteen. Incoming edges were 14 re-exports and 10
  parse imports. Stage B used `git mv`, retargeted those edges
  and the outgoing root-module specifiers, and removed 14
  `loose-file` rows. Root TypeScript files besides `index.ts`
  went from 63 to 49. No barrel was added. The 32-key export
  map and frozen Neutron invariants stay.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4060 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L2. Automatic Compatibility did not start.
- **Next first action:** Independent review of
  [PR #783](https://github.com/vitala89/Intentloom/pull/783).
  Do not merge or start L2–L7.

### 2026-12-26, P2.R4 CLI and daemon protocol import retarget

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-cli-daemon-import-retarget`,
  [PR #782](https://github.com/vitala89/Intentloom/pull/782).
- **Objective:** Retarget CLI and daemon relative imports into
  `packages/protocol/src` to Revision 4 section 6 package
  specifiers after Verify Main on `8dd0372f`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and local `pnpm verify` on `main`. Desktop
  Rust did not start on that tests-only merge. Stage A
  recorded 3 relative sites in 3 files, all targeting
  `index.ts`, mapped to `@intentloom/protocol`. Stage B
  replaced those specifiers only. Imported symbols,
  type-only imports, and existing tests stay. The 32-key
  export map and frozen Neutron invariants stay.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4060 passed, 3 skipped;
  `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  layout slices. Automatic Compatibility did not start.
- **Next first action:** Independent review of
  [PR #782](https://github.com/vitala89/Intentloom/pull/782).
  Do not merge or start L1–L7.

### 2026-12-26, P2.R3 tests protocol import retarget

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-test-import-retarget`,
  [PR #781](https://github.com/vitala89/Intentloom/pull/781).
- **Objective:** Retarget test relative imports into
  `packages/protocol/src` to Revision 4 section 6 package
  specifiers after Verify Main on `04c02902`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded 194 relative sites in 123 files
  to 15 protocol targets. Stage B replaced those specifiers
  only. Assertions, fixtures, characterization coverage, and
  filesystem inspection paths stay. The 32-key export map
  and frozen Neutron invariants stay. CLI and daemon relative
  imports into protocol remain for R4.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4060 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  R4 or layout slices. Automatic Compatibility did not
  start.
- **Next first action:** Independent review of
  [PR #781](https://github.com/vitala89/Intentloom/pull/781).
  Do not merge or start R4.

### 2026-12-26, P2.R2 topology protocol export membership

- **Status:** partial. Correction on the R2 pull request.
  Independent review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-validator-import-retarget`,
  [PR #780](https://github.com/vitala89/Intentloom/pull/780).
- **Objective:** Replace the wildcard protocol subpath
  allowance in the validator Neutron topology test with
  exact membership in the approved protocol package exports.
- **Completed:** Loaded the live protocol `exports` map and
  allowed only those package specifiers. Added regression
  coverage that rejects unknown and private protocol
  subpaths. The 41 validator import replacements and the
  existing topology restrictions stay.
- **Validation:** Topology suite; `pnpm verify` 515 files,
  4060 passed, 3 skipped; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  R3–R4 or layout slices.
- **Next first action:** Independent review of
  [PR #780](https://github.com/vitala89/Intentloom/pull/780).
  Do not merge or start R3.

### 2026-12-25, P2.R2 validator protocol import retarget

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-validator-import-retarget`,
  [PR #780](https://github.com/vitala89/Intentloom/pull/780).
- **Objective:** Retarget validator relative imports into
  `packages/protocol/src` to Revision 4 section 6 package
  specifiers after Verify Main on `220e71bf`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded 41 relative sites in 23 files
  to 15 protocol targets. Stage B replaced those specifiers
  only. Imported symbols and type-only imports stay. The
  Neutron topology test accepts the protocol package
  subpaths. The 32-key export map and frozen Neutron
  invariants stay.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4058 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  R3–R4 or layout slices. Automatic Compatibility did not
  start.
- **Next first action:** Independent review of
  [PR #780](https://github.com/vitala89/Intentloom/pull/780).
  Do not merge or start R3.

### 2026-12-25, P2.R1 application protocol import retarget

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-application-import-retarget`,
  [PR #779](https://github.com/vitala89/Intentloom/pull/779).
- **Objective:** Retarget application relative imports into
  `packages/protocol/src` to Revision 4 section 6 package
  specifiers after Verify Main on `86eaadfe`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded 259 relative sites in 121 files
  to 29 protocol targets. Stage B replaced those specifiers
  only. Imported symbols and type-only imports stay. The
  32-key export map and frozen Neutron invariants stay.
  Validator relative imports into protocol remain for R3.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4058 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  R2–R4 or layout slices. Automatic Compatibility did not
  start.
- **Next first action:** Independent review of
  [PR #779](https://github.com/vitala89/Intentloom/pull/779).
  Do not merge or start R2.

### 2026-12-25, P2.S1 protocol package export map

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `cursor/protocol-package-export-map-996c`,
  [PR #778](https://github.com/vitala89/Intentloom/pull/778).
- **Objective:** Set the Revision 4 section 6 protocol
  export map after Verify Main on `491bf600`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Added the 32-key map, preserved the eight existing
  keys and targets, and kept `./approved-apply` on
  `./src/approved-apply.ts`. Updated topology
  `PACKAGE_EXPORTS` and characterization assertions.
  All 32 targets exist and resolve. The 514 public runtime
  names stay. No source files moved.
- **Validation:** Topology and characterization suites;
  `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  `pnpm verify` 515/4058 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  R1. Automatic Compatibility did not start.
- **Next first action:** Independent review of
  [PR #778](https://github.com/vitala89/Intentloom/pull/778).
  Do not merge or start R1.

### 2026-12-25, P2.B22 daemon request dispatcher extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-daemon-read-dispatch`,
  [PR #777](https://github.com/vitala89/Intentloom/pull/777).
- **Objective:** Extract Revision 4 B22 DaemonRequest,
  DaemonResponse, parseDaemonRequest, serializeRequest, and
  parseSerializedRequest after Verify Main on `f1a6511c`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22, and local
  `pnpm verify` on `main`. Characterized dispatcher parsing,
  serialization, rejection codes, messages, precedence, and
  workspace fallback. Moved those contracts to
  `daemon-read-dispatch.ts` (206/212). Split method-group
  validation into `daemon-read-dispatch-parse.ts` (325/332).
  Thinned the barrel to 126/136 with star re-exports where
  public names stay identical. Removed the barrel
  grandfathered baseline. Neutron stays in the barrel.
- **Validation:** Characterization suites; `cyclesForRoot`
  both modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 515/4058 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  S1. Automatic Compatibility did not start.
- **Next first action:** Independent review of
  [PR #777](https://github.com/vitala89/Intentloom/pull/777).
  Do not merge or start S1.
