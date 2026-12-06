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

### 2026-12-06, Windows durable file contention

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `fix/windows-durable-fs-contention`, PR #683.
- **Objective:** keep one concurrent durable apply on Windows without
  treating gate removal as a held lock.
- **Completed:** exclusive create, parent mkdir, directory gates, and
  atomic replace use a bounded backoff (5 ms doubling to a 200 ms cap,
  2 s budget). `EPERM` or `EBUSY` while a gate directory still exists is
  a retry, not a held gate. `EEXIST` still means another caller holds it.
  P1K.13 was not changed.
- **Validation:** durable contention tests and the D4 approve-and-apply
  suite passed. `pnpm verify` passed: 408 files, 3453 passed, 3 skipped.
  Typecheck, lint, format check, and build succeeded.
- **Not completed / risks:** Linux did not reproduce the original Windows
  assertion. The Windows Node 24 job is the confirmation.
- **Next first action:** review
  [PR #683](https://github.com/vitala89/Intentloom/pull/683).

### 2026-12-06, packages stabilization plan split by phase

- **Status:** complete for the documentation change. Pull request opened.
  Not merged.
- **Agent/tool:** Cursor Grok 4.7, for the Project Owner.
- **Branch / PR:** `docs/split-packages-stabilization-plan`
- **Objective:** split the packages stabilization plan so an agent can read
  one phase, and record proposed audit follow-up slices.
- **Completed:** plan text moved unchanged into
  `docs/architecture/packages-stabilization/`. Largest phase file is 573
  lines. The old path is a pointer. Indexes and design citations point at
  the phase files. Proposed slices for fixtures, milestone names, CLI
  presentation, and import cycles await the Project Owner's number and
  approval. P1K.13 stage text was left unchanged. One canonical-constraint
  path in the remaining-barrel design now points at the index.
- **Validation:** `pnpm verify` passed on `9e81639`: 407 test files, 3447
  passed, 3 skipped. Typecheck, lint, format check, build, and
  `git diff --check` succeeded. Staged checks passed. The paragraph check
  is in the pull request.
- **Not completed / risks:** slice files keep their original wording,
  including earlier "not merged" sentences. Current status is the index.
  The proposed slices are not approved.
- **Next first action:** review the pull request. The Project Owner assigns
  numbers and approval. P1K.13 section 28.18 row 11 stays pending.

### 2026-12-05, repository document hygiene

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/repository-hygiene`, PR #682.
- **Objective:** remove tracked IDE files, archive tracked plans and
  historical v0 readiness audits, and index unimplemented directions.
- **Completed:** removed tracked `.idea/` and ignored it. Moved eight
  `docs/plans/` files to `docs/archive/plans/` with `git mv`; `docs/plans/`
  stays ignored. Moved `docs/audits/V0_*_RELEASE_READINESS.md` to
  `docs/archive/audits/`. Moved `docs/inloom/` and Project Sable to
  `docs/vision/` because those documents describe no merged behavior.
  Engineering Academy, Project Lantern, Architecture Live Sync, and the
  unified Marketplace stay in documents that also describe existing
  behavior; `docs/vision/README.md` links them. `PROJECT_STATE.md` points
  at that index. Recorded main as `da41f72` (PR #680). P1K.13 was not
  changed. The oldest Duty Watch entry was rotated unchanged.
- **Validation:** `pnpm verify` passed (407 files, 3446 passed, 3 skipped).
  Typecheck, lint, format check, build, and `git diff --check` succeeded.
  `pnpm docs:build` passed in 5.55s. Staged checks passed on each commit.
- **Not completed / risks:** Duty Watch journal prose still names the old
  paths. Those sentences are chronological records. VitePress
  `ignoreDeadLinks` remains true. Other audits stay in `docs/audits/`.
- **Next first action:** review
  [PR #682](https://github.com/vitala89/Intentloom/pull/682).

### 2026-12-05, separate index, state, and handoff records

- **Status:** complete for the documentation change. Pull request opened.
  Not merged.
- **Agent/tool:** Cursor Grok 4.7, for the Project Owner.
- **Branch:** `docs/separate-index-state-handoff`.
- **Objective:** keep the documentation index, current state, and handoff
  log in separate records.
- **Owner decision:** `PROJECT_STATE.md` holds current state.
  `DUTY_WATCH.md` holds handoff entries only.
- **Completed:** the index status narrative moved unchanged to
  `docs/journal/docs-index-status.md` and is linked once from
  `docs/README.md`. The state header is `Last verified: 2026-12-05`, with
  no commit or pull request. Governance facts that were only in the removed
  status block are in project state, including the merged ADR decider
  correction. The reading list, workflow, boundaries, and boundary test no
  longer tell agents to write status into Duty Watch. The oldest entry
  rotated unchanged into `docs/journal/duty-watch/2026-12.md`. P1K.13 was
  not changed.
- **Validation:** `pnpm verify` passed (407 files, 3447 passed, 3 skipped).
  Typecheck, lint, format check, build, and `git diff --check` succeeded.
  Staged checks passed. `pnpm docs:build` completed in 5.20s.
- **Not completed / risks:** the archived index narrative still describes
  P1K.13 design as proposed. Current state is `PROJECT_STATE.md`. Section
  28.18 row 11 stays pending.
- **Next first action:** review the pull request for
  `docs/separate-index-state-handoff`. The Project Owner decides section
  28.18 row 11 by naming a verified design-merge commit. Until then, do not
  start P1K.13.
