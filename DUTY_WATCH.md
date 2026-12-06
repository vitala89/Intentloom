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
  changed. The oldest Duty Watch entry was rotated unchanged.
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

### 2026-12-05, architecture package list matches the workspace

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor Grok 4.7.
- **Branch / PR:** `docs/architecture-repository-structure`, PR #680.
- **Objective:** make the architecture structure and README layout match the
  workspace and the Desktop host.
- **Completed:** the architecture structure lists all 12 workspace packages
  and states each package.json dependency. README layout adds
  `evidence-checker` and names `applye-adoption-report`. Desktop is read
  surfaces plus host-mediated Approve and Apply
  (`approve_and_apply_neutron_mutation`). The new structure test fails when
  a direct child of `packages/` or `apps/` is missing from that section.
  P1K.13 was not changed.
- **Validation:** `pnpm verify` passed on `1ba6593` (407 files, 3446 passed,
  3 skipped). Typecheck, lint, format check, build, and `git diff --check`
  succeeded. Staged checks passed on that commit.
- **Not completed / risks:** the guard covers directory names in the
  structure section. The Tauri host also registers other daemon methods;
  this record names Neutron D4 Approve and Apply. Architecture text did not
  previously call Desktop read-only; the README layout did.
- **Next first action:** review
  [PR #680](https://github.com/vitala89/Intentloom/pull/680).

### 2026-12-05, ADR deciders are the Project Owner

- **Status:** complete for the documentation change. Pull request opened. Not
  merged.
- **Agent/tool:** Cursor Grok 4.7, for the Project Owner.
- **Branch / PR:** `docs/adr-deciders-project-owner`.
- **Objective:** remove invented decision makers from ADRs without changing the
  decisions.
- **Completed:** ADR-0045 through ADR-0050 now name the Project Owner
  (@vitala89) as decider. Consulted lines that named invented bodies were
  removed. A search of `docs/`, `README.md`, `ROADMAP.md`, and `CHANGELOG.md`
  found no other Architecture Board, Security Board, Desktop Team, Layout
  Architect, or Steering attribution. `docs/decisions/README.md` records the
  Status, Date, and Deciders header for new ADRs.
- **Validation:** `pnpm verify` passed: 406 test files, 3445 passed, 3
  skipped. Typecheck, lint, format check, build, and `git diff --check`
  succeeded. `pnpm docs:build` passed.
- **Not completed / risks:** decision text is unchanged. Author lines that name
  Intentloom Maintainers or a named person were left in place. P1K.13 was not
  touched.
- **Next first action:** Project Owner review of the pull request for
  `docs/adr-deciders-project-owner`.

### 2026-12-05, one agent reading list

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Cursor cloud agent.
- **Branch / PR:** `docs/consolidate-agent-entry-points`, PR #678.
- **Objective:** replace the three startup reading lists with one tiered list.
- **Completed:** `AGENT_START_HERE.md` is the only list. `AGENTS.md` is
  obligations and links (79 lines). Cursor rules point at that list. Design
  First gains a Proposed behavior-preserving refactor track. Always-tier byte
  sizes are in the pull request. The condensed 2026-12-04 project-stage entry
  left this file; its full original was already in
  `docs/journal/duty-watch/2026-12.md`.
- **Validation:** `pnpm verify` passed on `0d40db1` (406 files, 3445 passed,
  3 skipped). After this handoff, `tests/documentation-boundaries.test.ts`
  passed.
- **Not completed / risks:** the refactor track stays Proposed until the
  Project Owner sets its status to Accepted. P1K.13 was not changed.
- **Next first action:** review
  [PR #678](https://github.com/vitala89/Intentloom/pull/678). If that track
  should be in force, change its status line from Proposed to Accepted.

### 2026-12-05, naming conventions and enforcement

- **Status:** complete locally and ready for Project Owner review.
- **Agent/tool:** Codex Cloud.
- **Branch:** `chore/enforce-naming-conventions`.
- **Completed:** documented naming rules and added a tracked-path check to
  staged verification and Governance CI. The initial list records 119
  milestone-code paths, 5 dumping-ground basenames, and 14 layer-suffix
  violations. The checker enforces shrink-only exceptions. The full
  original of the rotated entry is already in the December archive.
- **Validation:** `pnpm verify` passed (406 files, 3,434 tests passed, 3
  skipped). Staged checks, the docs build, and the temporary-index checks
  passed. The full run used pinned pnpm 10.12.4 directly after the Corepack
  shim failed to resolve pnpm outside the checkout.
- **Review follow-up:** allowlisted technical path segments and removed the
  obsolete exception for `tests/memory-security-s3.test.ts`. The current list
  has 118 milestone-code paths, 5 dumping-ground basenames, and 14 layer-suffix
  violations. The updated `pnpm verify` passed (406 files, 3,445 tests passed,
  3 skipped). Staged checks and the docs build also passed.
- **Next first action:** review [PR #677](https://github.com/vitala89/Intentloom/pull/677)
  and its Governance check.

### 2026-12-04, PROJECT_STATE snapshot

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/project-state-snapshot`, stacked on the Duty Watch
  rotation pull request.
- **Objective:** turn `PROJECT_STATE.md` (1,551 lines of history) back into a
  snapshot of the present state.
- **Completed:** the old file moved unchanged to
  `docs/journal/project-state/2026-12-04.md`. The new file (under 170 lines)
  covers identity, repository model, stage, releases, what is implemented,
  active focus, invariants, and open blockers. New limit: at most 250 lines,
  in `DOCUMENTATION_BOUNDARIES.md` and the boundary test. The oldest Duty
  Watch entry rotated out; its full original was already in `2026-12.md`.
- **Validation:** facts in the snapshot were checked against the old file and
  the harness plan. `pnpm verify` PASS (405 files, 3420 passed, 3 skipped).
  `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

### 2026-12-04, Duty Watch rotation and size boundaries

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch:** `docs/duty-watch-rotation`
- **Objective:** shrink `DUTY_WATCH.md` (16,667 lines, 572 entries) and stop it
  from growing again, at the Project Owner's request.
- **Completed:** 563 older entries moved unchanged to
  `docs/journal/duty-watch/YYYY-MM.md`; the old status text moved unchanged to
  `status-history-2026-12-04.md`. The status section is rewritten as a short
  present-state summary. Four kept entries over 40 lines are condensed here and
  their originals are in `2026-12.md`. New canonical limits in
  `docs/governance/DOCUMENTATION_BOUNDARIES.md`, a shorter entry template, and
  `tests/documentation-boundaries.test.ts` to enforce them.
- **Validation:** a script compared all 15,075 non-blank lines of the old
  status and entries with the new file and archive: none lost. The new test
  fails all five checks on the old file. `pnpm verify` PASS (405 files, 3419
  passed, 3 skipped). `pnpm docs:build` PASS; the archive is excluded from the
  site because old entries contain HTML-like text.
- **Not completed:** `PROJECT_STATE.md`, `CHANGELOG.md`, and the `docs/` audit
  follow in separate pull requests.
- **Next first action:** Project Owner review of this pull request.
