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

### 2026-12-27, P2.L7 protocol final layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-final-layout`,
  [PR #789](https://github.com/vitala89/Intentloom/pull/789).
- **Objective:** Move the ten remaining protocol root
  singleton modules into their section 4 directories after
  Verify Main on `655486b6`, and update `./approved-apply`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded ten root singleton files.
  Incoming edges included six barrel re-exports, daemon-read
  imports, and one Neutron mutation type import. Stage B
  used `git mv`, retargeted those edges, updated the
  `./approved-apply` export target, and removed the protocol
  root `loose-file` rows after the root dropped to six
  files. Root TypeScript files besides `index.ts` went
  from 16 to 6.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  topology, Approved Apply, security, and daemon-read
  tests; `pnpm verify` 516/4068 passed, 3 skipped;
  `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`. Branch audit evidence for PR-01
  through PR-09 is in the protocol design record.
- **Not completed / risks:** Owner merges only. Do not
  declare P2 complete before Owner Merge and Verify Main.
  Independent review pending. Do not start P3.
- **Next first action:** Independent review of
  [PR #789](https://github.com/vitala89/Intentloom/pull/789).
  Do not merge or start P3.

### 2026-12-27, P2.L6 protocol workspace layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-workspace-layout`.
- **Objective:** Move the eleven protocol root workspace
  modules into `packages/protocol/src/workspace/` after
  Verify Main on `e7b6aaa5`, leaving
  `workspace-daemon-request.ts` at the root.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded eleven root workspace files.
  Incoming edges included workspace-request re-exports,
  Adoption helper imports, and daemon-read imports of the
  root request union. Stage B used `git mv`, retargeted
  those edges, and removed 11 `loose-file` rows. Root
  TypeScript files besides `index.ts` went from 27 to 16.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  topology and workspace/adoption/bounded-execution/
  continuous-loop tests; `pnpm verify` 516/4068 passed,
  3 skipped; `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L7. Independent review pending.
- **Next first action:** Independent review of the L6 pull
  request. Do not merge or start L7.

### 2026-12-27, P2.L5 protocol extension layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-extension-layout`,
  [PR #787](https://github.com/vitala89/Intentloom/pull/787).
- **Objective:** Move the five protocol root extension
  modules into `extension-lifecycle/` and `extension/` after
  Verify Main on `4a4a62a9`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded five root extension files.
  Incoming edges were three barrel re-exports. Stage B used
  `git mv`, retargeted those edges and the contracts
  specifiers, and removed 5 `loose-file` rows. Root
  TypeScript files besides `index.ts` went from 32 to 27.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  topology and extension/security tests; `pnpm verify`
  516/4068 passed, 3 skipped; `pnpm docs:build`;
  `pnpm verify:staged`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L6. Independent review pending.
- **Next first action:** Independent review of
  [PR #787](https://github.com/vitala89/Intentloom/pull/787).
  Do not merge or start L6–L7.

### 2026-12-27, P2.L4 protocol harness layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-harness-layout`,
  [PR #786](https://github.com/vitala89/Intentloom/pull/786).
- **Objective:** Move the protocol root `harness*.ts` files
  into `packages/protocol/src/harness/` after Verify Main
  on `afaffea0`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded seven root `harness*.ts` files.
  Incoming edges were two barrel re-exports and one
  Foundation type import. Stage B used `git mv`, retargeted
  those edges and the `harness-contracts.ts` specifiers,
  and removed 7 `loose-file` rows. Root TypeScript files
  besides `index.ts` went from 39 to 32.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  topology and harness/foundation tests; `pnpm verify`
  516/4068 passed, 3 skipped; `pnpm docs:build`;
  `pnpm verify:staged`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L5. Independent review pending.
- **Next first action:** Independent review of
  [PR #786](https://github.com/vitala89/Intentloom/pull/786).
  Do not merge or start L5–L7.

### 2026-12-27, P2.L3 protocol inception layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-inception-layout`,
  [PR #785](https://github.com/vitala89/Intentloom/pull/785).
- **Objective:** Move the protocol root `inception*` files into
  `packages/protocol/src/inception/` after Verify Main on
  `1cab08f6`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, Desktop Rust, and local `pnpm verify` on
  `main`. Stage A recorded three `inception*` files.
  Incoming edges were the barrel re-export, workspace
  request imports and re-exports, and two Foundation type
  imports. Stage B used `git mv`, retargeted those edges
  and the outgoing `jsonrpc.ts` specifiers, and removed 3
  `loose-file` rows. Root TypeScript files besides
  `index.ts` went from 42 to 39.
- **Validation:** `cyclesForRoot` both modes empty;
  `collectDependencyReport` zero protocol cycles/layers;
  topology and inception/foundation tests; `pnpm verify`
  516/4068 passed, 3 skipped; `pnpm docs:build`;
  `pnpm verify:staged`; `git diff --check`.
- **Not completed / risks:** Owner merges only. Do not start
  L4. Independent review pending.
- **Next first action:** Independent review of
  [PR #785](https://github.com/vitala89/Intentloom/pull/785).
  Do not merge or start L4–L7.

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
  CI on `3e6edf70`, including Desktop SEA macOS, is
  recorded on the pull request.
- **Not completed / risks:** Owner merges only. Do not start
  L3. Independent review pending.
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
