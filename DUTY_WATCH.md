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

### 2026-12-09, AFS-3 test naming

- **Status:** complete for implementation and local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/rename-milestone-tests`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Frename-milestone-tests).
- **Objective:** replace milestone-coded test names and titles with
  responsibility names and apply dotted test-kind suffixes.
- **Completed:** renamed 106 test files and five associated test resources.
  Updated imports, the fixture lookup, the snapshot key, and the four
  expected process test paths. Cleared the corresponding naming exceptions.
  The review follow-up replaced 139 remaining milestone-coded titles and
  corrected the harness corpus references in separate commits.
- **Validation:** the title audit found zero remaining milestone-coded
  literal titles. All 78 focused harness tests passed. See the pull request
  for staged and full verification results.
- **Not completed / risks:** review of the follow-up, hosted checks, and merge are pending.
- **Next first action:** review the title and harness reference commits and
  the verification results on the AFS-3 pull request.

### 2026-12-09, AFS-2 production naming

- **Status:** complete for implementation and local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/rename-milestone-production-paths`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Frename-milestone-production-paths).
- **Objective:** replace milestone codes in production paths and Neutron
  export subpaths under the approved AFS-2 scope.
- **Completed:** renamed eight modules, replaced eight re-export wrappers with
  direct re-exports, and renamed four package subpaths. Updated path assertions
  and removed obsolete naming and dependency grandfather entries.
- **Validation:** see the linked pull request for staged checks and full
  `pnpm verify` results.
- **Not completed / risks:** independent review, hosted checks, and merge are pending.
- **Next first action:** review the rename table and staged and full verification
  evidence on the AFS-2 pull request. Begin AFS-3 once AFS-2 merges.

### 2026-12-09, Audit follow-up decisions

- **Status:** complete for documentation and local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `docs/audit-follow-up-decisions`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Faudit-follow-up-decisions).
- **Objective:** record the Project Owner's audit follow-up decisions and P1K deferral.
- **Completed:** recorded AFS-1 as complete, approved AFS-2 through AFS-5,
  and documented the design gates for AFS-4 and proposed AFS-7. The
  remaining audit work precedes P1K.13 and later P1K stages.
- **Validation:** see the linked pull request for staged checks and full
  `pnpm verify` results.
- **Not completed / risks:** pull request review and hosted checks are pending.
  AFS-6 remains blocked on stable TypeScript 7.1.
- **Next first action:** after this pull request merges, start AFS-2 by
  mapping its production paths and export subpaths to responsibility names.

### 2026-12-09, AFS-1 application test fixtures

- **Status:** implementation ready for review after local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/application-test-fixtures`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fapplication-test-fixtures).
- **Objective:** implement the approved AFS-1 fixture extraction.
- **Completed:** moved six test-only loaders and their test imports. Kept the
  versioned CLI benchmark drill in application code with an explicit synthetic
  project root. Removed ten naming exception entries for the seven old paths.
- **Validation:** see the linked pull request for staged checks, full
  `pnpm verify`, and the CLI benchmark output comparison.
- **Not completed / risks:** independent review and hosted checks are pending.
- **Next first action:** review the benchmark output comparison and track
  the hosted checks on the linked pull request.

### 2026-12-09, Desktop and workspace READMEs

- **Status:** complete for documentation and local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `docs/desktop-and-package-readmes`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fdesktop-and-package-readmes).
- **Objective:** document how to develop Desktop and navigate the workspace.
- **Completed:** added the Desktop development guide and workspace package
  entry points, dependency notes, and test locations. Updated the root
  architecture diagram and logo path. The repository has no screenshot assets.
- **Validation:** see the linked pull request for staged checks and full
  `pnpm verify` results.
- **Not completed / risks:** pull request review and hosted checks are pending.
- **Next first action:** review the architecture diagram and verify hosted
  checks on the linked pull request.

### 2026-12-09, Desktop source layout migration

- **Status:** complete for implementation and local validation.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/desktop-source-layout`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fdesktop-source-layout).
- **Objective:** implement both steps of the
  [Desktop source layout design](docs/designs/desktop-source-layout/SYSTEM_DESIGN.md)
  from [PR #697](https://github.com/vitala89/Intentloom/pull/697) in order.
- **Completed:** moved the shell, shared UI and IPC, and workspace views.
  Removed the Desktop cycle and narrowed the import boundaries. Each step
  has its own commit. The theme from PR #696 and the Neutron cross-subfeature
  allowlist are preserved. P1K.13 is outside this change.
- **Validation:** staged checks and `pnpm verify` passed (419 files,
  3507 tests passed, 3 skipped). Desktop builds preserved the compiled
  CSS rules. Chromium matched representative computed styles in both
  themes at 1024px and 1250px. Tauri commands and protocol imports
  matched the base. Topology tests detected deliberately invalid imports.
- **Not completed / risks:** pull request review and CI are pending.
- **Next first action:** review the two migration commits and check CI
  on the pull request linked above.

### 2026-12-08, Desktop source layout directory name

- **Status:** complete for the design. Pull request updated. Not merged.
  Implementation is not started.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/desktop-source-layout`,
  [PR #697](https://github.com/vitala89/Intentloom/pull/697).
- **Objective:** rename `app/providers` to `app/workspace` in the design.
- **Completed:** every directory reference in
  `docs/designs/desktop-source-layout/SYSTEM_DESIGN.md` now says
  `app/workspace`. The move table, diagrams, and migration wording use
  that name. No other design text changed. P1K.13 was not changed. The
  oldest Duty Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on this docs-only change. Counts
  are in the pull request.
- **Not completed / risks:** Project Owner approval is still required.
  The baseline remains `bbe1110`.
- **Next first action:** Project Owner approves
  `docs/designs/desktop-source-layout/SYSTEM_DESIGN.md` by name. Do not
  implement until that approval.

### 2026-12-08, Desktop source layout merge

- **Status:** partial. Simple handoff conflicts are resolved. The design
  baseline was not rewritten.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/desktop-source-layout`,
  [PR #697](https://github.com/vitala89/Intentloom/pull/697).
- **Objective:** merge `origin/main` at `4a43889` and classify the conflicts.
- **Completed:** kept the layout-design entry and the theme-switch entry.
  The journal conflict was a line wrap in the archived file-size entry.
  The wrap from the original entry was kept. Two older entries rotated
  unchanged so this file stays at ten. P1K.13 was not changed.
- **Validation:** `pnpm verify` passed on this merge before commit: 419
  files, 3505 passed, 3 skipped. Typecheck, oxlint, `pnpm deps:check`,
  Prettier, build, and `git diff --check` succeeded.
- **Not completed / risks:** `SYSTEM_DESIGN.md` still describes `bbe1110`.
  Main removed `.theme-light`, shortened `styles.css` to 1972 lines, and
  moved the CSS section banners. That baseline was left unchanged.
- **Next first action:** Project Owner decides whether the design baseline
  should be updated to `4a43889` before approval.

### 2026-12-07, Desktop source layout design

- **Status:** complete for the design. Pull request opened. Not merged.
  Implementation is not started.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/desktop-source-layout`,
  [PR #697](https://github.com/vitala89/Intentloom/pull/697).
- **Objective:** record the Desktop source layout and stop before
  implementation.
- **Completed:** verified `main` at `bbe1110`. The source root has 41
  files, 16 `desktop-client*` modules, and 7 `use-*` hooks.
  `styles.css` is 1992 lines. `shell/` already exists from PR #694.
  Added `docs/designs/desktop-source-layout/SYSTEM_DESIGN.md`. P1K.13
  was not changed. `PROJECT_STATE.md` was not changed. The oldest Duty
  Watch entry rotated unchanged.
- **Validation:** `pnpm verify` passed on this tree before commit: 417
  files, 3501 passed, 3 skipped. Typecheck, oxlint, `pnpm deps:check`,
  Prettier, build, and `git diff --check` succeeded. Staged checks run
  on commit.
- **Not completed / risks:** Project Owner approval is pending. No
  source file moved. `shared/lib` is not created. Neutron stays at
  `src/neutron/` so the depth limit holds.
- **Next first action:** Project Owner reviews the design. Do not
  implement until that approval names this document.

### 2026-12-07, Desktop theme switch

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `fix/unify-desktop-theme`,
  [PR #696](https://github.com/vitala89/Intentloom/pull/696).
- **Objective:** use one `data-theme` switch for the Desktop shell and the
  design system.
- **Completed:** `document.documentElement` is the only theme switch.
  `useShellTheme` sets it in an effect and writes storage there. `main.tsx`
  applies `readShellTheme()` before the first render. Shell color names
  follow existing tokens. No shell variable lacked a light token.
  `.theme-light` is gone. The window theme-color matches the dark token
  canvas. Tests cover storage, the three controls, the dark default, and
  the source ban. P1K.13 was not changed. The oldest Duty Watch entry
  rotated unchanged. `PROJECT_STATE.md` was not changed.
- **Validation:** `pnpm verify` passed: 419 files, 3505 passed, 3 skipped.
  Typecheck, oxlint, `pnpm deps:check`, Prettier, build, and
  `git diff --check` succeeded. Staged checks run on commit.
- **Not completed / risks:** no browser check of the shell, buttons, inputs,
  the command palette, or a modal in either theme. jsdom does not measure
  contrast. Dark shell surfaces now use the design-token colors. A missing
  storage value is written back as dark on load.
- **Next first action:** Project Owner confirms both themes by eye with
  `pnpm --filter @intentloom/desktop dev`.
