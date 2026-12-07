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

### 2026-12-07, Desktop resilience basics

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `feat/desktop-resilience-basics`,
  [PR #694](https://github.com/vitala89/Intentloom/pull/694).
- **Objective:** implement the approved shell error boundaries and local
  theme persistence.
- **Completed:** window boundary in `main.tsx`. View boundary in
  `renderWorkspaceView`, keyed by the active view. Fallback copy, focus,
  and `shell-theme-store` match the design. Tests cover DR-AC-01 through
  DR-AC-06, axe on both fallbacks, and the shell import ban. `App.tsx` is
  218 effective lines. `workspace-view-registry.tsx` is 247. The
  `.theme-light` and `[data-theme]` mismatch was left unchanged. P1K.13
  was not changed. The oldest Duty Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on the implementation tree: 417
  files, 3501 passed, 3 skipped. Typecheck, oxlint, `pnpm deps:check`,
  Prettier, build, and `git diff --check` succeeded. The pre-push hook
  repeats that gate. Staged checks pass on commit.
- **Not completed / risks:** no VoiceOver, NVDA, or TalkBack in this
  checkout, so the screen reader row stays BLOCKED. jsdom skips axe color
  contrast. Text zoom and the rendered button height were not measured in
  a browser.
- **Next first action:** review
  [PR #694](https://github.com/vitala89/Intentloom/pull/694).

### 2026-12-07, Desktop resilience design

- **Status:** complete for the design. Pull request opened. Not merged.
  Implementation is not started.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/desktop-resilience-basics`,
  [PR #693](https://github.com/vitala89/Intentloom/pull/693).
- **Objective:** record the Desktop shell error-boundary and theme-persistence
  design, and stop before implementation.
- **Completed:** verified `main` at `e217395`. No error boundary exists under
  `apps/desktop`, and theme is `useState` defaulting to dark in `App.tsx`.
  Added `docs/designs/desktop-resilience-basics/SYSTEM_DESIGN.md`. P1K.13
  was not changed. `PROJECT_STATE.md` was not changed. The oldest Duty
  Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on `9dcbcd4`: 415 files, 3494 passed,
  3 skipped. Typecheck, oxlint, `pnpm deps:check`, Prettier, build, and
  `git diff --check` succeeded. The pre-push hook ran the same gate. Staged
  checks passed.
- **Not completed / risks:** Project Owner approval is pending. No runtime
  code or tests landed. The root fallback stays on dark design tokens.
  Manual assistive-technology check waits for the implementation build.
- **Next first action:** Project Owner reviews the design. Do not implement
  until that approval names this document.

### 2026-12-07, Desktop renderer Node types

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `fix/desktop-renderer-node-types`,
  [PR #692](https://github.com/vitala89/Intentloom/pull/692).
- **Objective:** stop Node types from leaking into the Desktop renderer.
- **Completed:** `apps/desktop/tsconfig.json` is a solution file. The app
  project typechecks `src` with lib ES2022 and DOM and types `vite/client`
  only. The Node project typechecks `vite.config.ts` with Node types. The
  app project still references `packages/protocol`. Renderer source did not
  use Node globals. A fixture fails typecheck with TS2591 when it uses
  `process`, and a DOM file in that program does not. P1K.13 was not
  changed. The oldest Duty Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on `9815c72`: 415 files, 3494
  passed, 3 skipped.
  Typecheck, oxlint, `pnpm deps:check`, Prettier, build, and
  `git diff --check` succeeded. Staged checks passed.
- **Not completed / risks:** `DOM.Iterable` is not in the renderer lib
  list. Current Desktop source typechecks without it. The pull request is
  not merged.
- **Next first action:** review
  [PR #692](https://github.com/vitala89/Intentloom/pull/692).

### 2026-12-06, Desktop interactive test harness

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `test/desktop-interactive-harness`,
  [PR #691](https://github.com/vitala89/Intentloom/pull/691).
- **Objective:** give Desktop its own jsdom Vitest project and interactive tests.
- **Completed:** `tests/unit/desktop/**` is excluded from `classifyTests` and
  owned only by the jsdom project. `tests/architecture/desktop/**` stays on
  the Node project. Twenty-five Desktop module tests moved. Feature and
  Neutron boundary tests moved as file-reading structure tests. The
  classification test requires every `tests/**/*.test.ts` file to belong to
  exactly one project. The mutation review selector, Approve & Apply, and
  Retry verification checks use Testing Library and user-event, with axe.
  The command palette and modal cover keyboard navigation and focus return.
  React pins left the root Vitest config. P1K.13 was not changed. The oldest
  Duty Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on `c3ee541`: 414 files, 3492 passed,
  3 skipped. Typecheck, oxlint, `pnpm deps:check`, Prettier, build, and
  `git diff --check` succeeded. Staged checks passed.
- **Not completed / risks:** axe skips color-contrast because jsdom has no
  canvas. Other `desktop-*` tests that do not import Desktop source stayed
  in `tests/`.
- **Next first action:** review
  [PR #691](https://github.com/vitala89/Intentloom/pull/691).

### 2026-12-06, Vitest projects and coverage

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `perf/vitest-projects-coverage`,
  [PR #690](https://github.com/vitala89/Intentloom/pull/690).
- **Objective:** speed up the suite without changing test behavior, and
  record v8 coverage.
- **Completed:** Unit files run in parallel. Integration is the two files
  that spawn git or a repository script. Process is the six files that
  spawn the packed CLI or daemon, still serial, after unit. Vitest uses
  the full export alias map. Desktop Vite uses only the
  `@intentloom/protocol` entries. Composite tsconfig paths stay the entry
  subset of that map. Per-package thresholds sit two
  points under the measured floors. Ubuntu Node 22 runs
  `pnpm test:coverage` and uploads the report. `isolate: false` failed
  `project-lifecycle` and `project-adoption` mocks, so unit stays isolated.
  P1K.13 was not changed. The oldest Duty Watch entry rotated unchanged.
- **Validation:** Before: 409 files, 3469 passed, 3 skipped, 199.47s.
  `pnpm verify` passed: 412 files, 3476 passed, 3 skipped, test 95.04s.
  Coverage passed in 133.44s with those counts. Same machine. Per-package
  numbers are in the pull request.
- **Not completed / risks:** Thresholds can fail if coverage drops more
  than two points. Process files still run `pnpm build` and pack. The
  baseline measurement allows 60s because coverage instrumentation
  exceeds the 15s default on Ubuntu.
- **Next first action:** review the open pull request.

### 2026-12-06, package dependency and cycle enforcement

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Google Antigravity (Gemini 4 Carbon).
- **Branch / PR:** `chore/enforce-dependency-cycles-and-layers`.
- **Objective:** enforce import and re-export cycles across `packages/` and
  `apps/desktop/src` and workspace layer rules via `pnpm deps:check` in
  `verify` and CI without adding `dependency-cruiser` or upgrading TypeScript.
- **Completed:** generalized `tests/application-source-cycles.ts` into
  `scripts/check-dependencies.mjs` using the TypeScript 7 scanner (including
  regex rescanning and cross-package cycle checks). Recorded all 16 existing
  cycle components as shrink-only named exceptions in
  `docs/governance/dependency-exceptions.json` (`application` 3 -> P1/R4A;
  `protocol` 5, `validator` 2, `cli` 4, `desktop` 1, `evidence-provider` 1 ->
  `audit-follow-up-slices.md`). Replaced the hand-maintained manifest list in
  `ARCHITECTURE.md` with the layer rules, added the `evidence-provider` and
  `validator` barrel cycles plus the TS 7.1 `dependency-cruiser` backlog note
  to `audit-follow-up-slices.md`, and wired `pnpm deps:check` into `verify`,
  Governance CI, and Compatibility CI. P1K.13 was not changed. PR #688 is
  merged at `ddb7d25`. The oldest Duty Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on `e671c2d`: 410 test files, 3483
  passed, 3 skipped. Typecheck, oxlint, `pnpm deps:check`,
  `node scripts/check-dependencies.mjs --base main`, Prettier, build, and
  `git diff --check` succeeded. Staged checks and commit/diff range checks
  passed. Duplicating `*topology*` and `*structure*` tests are listed in the PR.
- **Not completed / risks:** duplicating `*topology*` and `*structure*`
  tests stay in place per task scope. `dependency-cruiser` remains deferred
  until a stable `typescript >= 7.1` release.
- **Next first action:** review the pull request for
  `chore/enforce-dependency-cycles-and-layers`.

### 2026-12-06, structure tests and quality exceptions

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `test/structure-quality-exception-ownership`,
  [PR #688](https://github.com/vitala89/Intentloom/pull/688).
- **Objective:** stop structure tests from pinning the quality-exceptions
  file.
- **Completed:** Twelve structure tests no longer hash
  `docs/governance/quality-exceptions.json` or require its 629 / 659
  baseline text. Each asserts that the files it owns are absent from
  `exceptions` and `grandfatheredBaselines`. Other assertions stay. A
  scratch commit lowered the application index baseline from 629 to 628.
  All 19 structure files passed, 27 tests, and that commit was dropped.
  P1K.13 was not changed. The oldest Duty Watch entry rotated unchanged.
  PR #687 is merged at `6cecb4f`.
- **Validation:** `pnpm verify` passed on `2bb931c`: 409 files, 3469
  passed, 3 skipped. Typecheck, lint, format check, build, and
  `git diff --check` succeeded. Staged checks passed. The scratch run is
  in the pull request.
- **Not completed / risks:** Slice-name text checks stay. Tests outside
  the structure files were not changed.
- **Next first action:** review
  [PR #688](https://github.com/vitala89/Intentloom/pull/688).

### 2026-12-06, file-size baseline ratchet

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `chore/ratchet-file-size-baselines`,
  [PR #687](https://github.com/vitala89/Intentloom/pull/687).
- **Objective:** lower grandfathered file-size baselines to the measured size
  and fail when a baseline stays above that measurement.
- **Completed:** Application `index.ts` is 629 effective and 659 physical.
  Daemon `index.ts` is 1023 and 1050. Removed `command.ts` and `App.tsx`,
  both within the 400 and 700 limits. The check allows 5 lines of slack and
  runs in `pnpm verify`. P1K.13 was not changed. The oldest Duty Watch entry
  rotated unchanged. The before/after table is in the pull request.
- **Validation:** `pnpm verify` passed: 409 files, 3469 passed, 3 skipped.
  Typecheck, lint, format check, build, and `git diff --check` succeeded.
  Staged checks passed on both commits.
- **Not completed / risks:** Design documents still cite the old 6,764 / 7,151
  ceiling as the program-start record. The `exceptions` array was not edited.
- **Next first action:** review
  [PR #687](https://github.com/vitala89/Intentloom/pull/687).

### 2026-12-06, Desktop Rust CI

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `ci/desktop-rust-checks`, PR #686.
- **Objective:** run `cargo fmt`, Clippy, and `cargo test` for the Tauri crate
  in CI.
- **Completed:** formatted `daemon_launch.rs`. `Cargo.toml` forbids
  `unsafe_code` and warns on Clippy `all`. The restriction group stays off.
  No new allows. `.github/workflows/desktop-rust.yml` runs those checks on
  Ubuntu for pull requests and pushes to `main` when `apps/desktop/**` or the
  workflow changes. It installs the Tauri 2 Linux packages from the
  prerequisites page checked on 2026-12-06, and builds the debug daemon bundle
  first. The lifecycle and CONTRIBUTING name the job. P1K.13 was not changed.
- **Validation:** rustc 1.100.1. `cargo fmt --check` passed.
  `cargo clippy --all-targets -- -D warnings` passed with no findings.
  `cargo test` passed 28 tests after the daemon bundle build. `pnpm verify`
  passed: 408 files, 3460 passed, 3 skipped. Typecheck, lint, format check,
  build, and `git diff --check` succeeded. Staged checks passed.
- **Not completed / risks:** GitHub has not run this workflow yet. The SEA
  feasibility job still packages through `tauri build` and does not run these
  checks.
- **Next first action:** review
  [PR #686](https://github.com/vitala89/Intentloom/pull/686)
  and its Desktop Rust check.

### 2026-12-06, package source layout

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/package-source-layout`, PR #685.
- **Objective:** define package source layout and enforce it. No source files
  move.
- **Completed:** Source layout is in `NAMING_CONVENTIONS.md`, linked from
  `AGENT_START_HERE.md` and `ARCHITECTURE.md`. Context directories have no
  `index.ts` (the Neutron rule). New kebab-case modules keep a context-path
  prefix. The file name checker grandfathers 3 forbidden directories, 318
  loose files, 0 depth violations, and 40 test-kind suffixes. P1K.13 was not
  changed. The oldest Duty Watch entry was rotated unchanged. Main's
  plan-split handoff stays. The Duty Watch rotation entry was rotated
  unchanged so the file stays at ten entries.
- **Validation:** `pnpm verify` passed: 408 files, 3460 passed, 3 skipped.
  Typecheck, lint, format check, build, and `git diff --check` succeeded.
  Staged checks passed on the layout commit.
- **Not completed / risks:** `tests/` stays flat. The target table is guidance
  for a later move. Six context `index.ts` barrels and existing unprefixed
  modules stay. The checker does not flag them.
- **Next first action:** review
  [PR #685](https://github.com/vitala89/Intentloom/pull/685).
