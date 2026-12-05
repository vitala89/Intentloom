# Intentloom Duty Watch

`DUTY_WATCH.md` is the operational handoff log between agents, sessions, and
maintainers.

The metaphor is a ship's watch: every agent accepts responsibility for the
current state, records what happened during the watch, and leaves the repository
in a condition that the next watch can safely understand and continue.

## Current watch status

Updated 2026-12-05. Main: `5dc2bd6` (PR #664). This section holds the present
state only. Replace it; do not append to it. Detail lives in
[`PROJECT_STATE.md`](PROJECT_STATE.md) and the linked records.

- **Stage:** personal experimental project. Packages stabilization program P1
  to P6 is active, current slice P1K. See `PROJECT_STATE.md` "Project stage".
- **P1K.12:** merged (PR #655).
- **P1K.13:** design merged (PR #658, `7911573`), corrected (PR #661), now in
  `docs/designs/p1k13-workspace-composition/`.
  Section 28.18 rows 1 to 10 accepted on 2026-12-04 (PR #663). Row 11 is
  pending. Implementation is not authorized. P1K.14 to P1K.17 not started.
- **Meridian local traceability:** design merged (PR #660). Independent review
  and Owner approval pending. No implementation.
- **Desktop:** in development. Screens are first sketches. Final design system
  and design brief handoff not delivered.
- **Neutron and Undo:** N5, N6 slices 1 to 5, mutation slices 1 to 5.1, Desktop
  mutation D1 to D5 and DL, verification recovery V1, Undo U1 to U3, and R1 to
  R4D are merged. Undo U4 and Desktop Undo U5 not started. R4A topology is
  frozen.
- **Releases:** npm `latest` is `1.0.2`, `next` is `1.0.0`. The next published
  version is undecided. See `docs/releases/RELEASE_STATE.md`.
- **Governance (2026-12-04):** tool attribution lines are permitted (PR #662).
  Repository content is English only, and pull requests follow the
  `write-pull-request` skill (PR #664).
- **Documentation cleanup:** #665 is merged. #674, #675, #676, and #669 to
  #673 are open and stacked; merge them in that order. They complete the
  limits in `DOCUMENTATION_BOUNDARIES.md` and add a second boundary test.
- **Next first action:** the Project Owner merges the cleanup PRs and decides
  section 28.18 row 11 by naming a verified design-merge commit. Until then,
  do not start P1K.13.

Older status text is kept unchanged in
[`docs/journal/duty-watch/status-history-2026-12-04.md`](docs/journal/duty-watch/status-history-2026-12-04.md).

## Watch rules

- Read the latest entry and the status section before starting work.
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

- **Status section:** at most 40 non-blank lines. One bullet per active stream,
  present state only. Rewrite it; never append history to it.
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

### 2026-12-05, documentation boundaries for the docs tree

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/extend-documentation-boundaries`, stacked on the
  `ROADMAP.md` pull request.
- **Objective:** audit recommendation 5: make the cleanup permanent for the
  whole `docs/` tree, not only the root records.
- **Completed:** `DOCUMENTATION_BOUNDARIES.md` now also covers design
  documents (one folder per task, at most 1,500 lines, two non-growing dated
  exceptions), roadmap status lines and archiving, `ROADMAP.md` (650 lines),
  the stabilization plan (one status section of 40 lines, 1,500 lines total),
  and `docs/README.md` (200 lines). New
  `tests/documentation-structure-boundaries.test.ts` enforces them.
  `AGENTS.md`, `DESIGN_FIRST_POLICY.md`, and the workflow checklist carry the
  rule to start new work in a new file and rewrite status sections.
- **Validation:** the new test fails on deliberately broken copies (a grown
  exception, a missing status line, a second status section).
  `pnpm verify` PASS (406 files, 3428 passed, 3 skipped). `pnpm docs:build`
  PASS.
- **Next first action:** Project Owner review and merge of #674, #675, #676,
  and #669 to this pull request, in order.

### 2026-12-05, ROADMAP.md headings refreshed

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/roadmap-headings`, stacked on the roadmap status pull
  request.
- **Objective:** audit recommendation 4: stop `ROADMAP.md` from labelling
  finished work as active, planned, or in progress.
- **Completed:** the read-only evidence hardening gate and managed external
  extensions are now "Completed milestone", the agentic harness is
  "Implemented milestone", and safe mutation says it is partly implemented.
  Each changed section has a status line with its evidence; the original text
  below it is kept. The near-term table and the architecture paragraph match
  `PROJECT_STATE.md`. A note at the top says how headings name state.
- **Validation:** `pnpm verify` PASS (405 files, 3421 passed, 3 skipped).
  `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

### 2026-12-05, roadmap status lines and archive

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/roadmap-status-headers`, stacked on the stabilization
  plan pull request.
- **Objective:** audit recommendation 3: make the state of every roadmap file
  visible and move finished plans out of `docs/roadmap/`.
- **Completed:** every file in `docs/roadmap/` now starts with
  `Status: planned | active | complete | reference` and one sentence. Six
  finished plans (CLI decomposition, Desktop adoption, Desktop v0.6,
  Engineering Workspace, Slice 3 security review, v1.0 compatibility) moved
  unchanged to `docs/archive/roadmap/` with an index and an archive note;
  only their relative links changed. Links to them were updated across the
  repository. Completed Neutron briefs stay in place because their security
  constraints still apply.
- **Validation:** `pnpm verify` PASS (405 files, 3421 passed, 3 skipped).
  `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

### 2026-12-05, stabilization plan status table

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/stabilization-plan-status`, stacked on the
  per-slice design pull request.
- **Objective:** audit recommendation 2: replace the 302-line status opening
  and the 2,137-line slice records in the packages stabilization plan.
- **Completed:** the plan now opens with one status table (a row per slice
  group, with state, pull requests, and design link). The old opening and the
  P1B to P1K.1 records of section 11 moved unchanged to
  `docs/archive/packages-stabilization/`. Section 11 keeps its rules and the
  "not a single PR" guidance. The plan went from 3,796 to about 1,430 lines.
- **Validation:** a line comparison finds no lost lines. `pnpm verify` PASS
  (405 files, 3421 passed, 3 skipped). `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

### 2026-12-05, one design file per P1K slice

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/p1k-design-per-slice`, stacked on the documentation
  size audit pull request.
- **Objective:** audit recommendation 1: stop appending every P1K slice gate to
  one 6,285-line design file.
- **Completed:** sections 22 and 24 to 28 moved unchanged, with their Mermaid
  sources, to `docs/designs/p1k7-*`, `p1k9-*` through `p1k13-*`. Section
  numbers are kept, so "section 28.18" still points into the P1K.13 file. The
  program design keeps sections 1 to 21, the diagram index with updated paths,
  and a pointer stub per moved section. `docs/README.md` lost 90 lines of P1
  status narrative, now archived in `docs/archive/packages-stabilization/`,
  and gained a table of all designs.
- **Validation:** a line comparison shows no lost lines; only the 16
  diagram-path lines differ. `pnpm verify` PASS (405 files, 3421 passed, 3
  skipped). `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

### 2026-12-05, documentation size audit

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/documentation-size-audit`, stacked on the CHANGELOG
  pull request.
- **Objective:** review `docs/` for the same growth problem, report only, as
  the Project Owner decided.
- **Completed:** `docs/audits/DOCUMENTATION_SIZE_AUDIT.md` with five findings
  and five recommended follow-up pull requests: one design file per P1K
  slice, a short status in the stabilization plan, status headers and an
  archive for finished roadmap briefs, refreshed `ROADMAP.md` headings, and
  extended boundaries with tests. Nothing in `docs/` was moved or rewritten.
  The oldest Duty Watch entry rotated out; its original was already in
  `2026-12.md`.
- **Validation:** figures were recounted from the tree. `pnpm verify` PASS
  (405 files, 3421 passed, 3 skipped). `pnpm docs:build` PASS.
- **Next first action:** the Project Owner chooses which recommendations to
  approve.

### 2026-12-05, CHANGELOG limited to user-visible changes

- **Status:** complete. Pull request opened. Not merged.
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/changelog-user-visible`, stacked on the
  `PROJECT_STATE` snapshot pull request.
- **Objective:** remove internal notes from `CHANGELOG.md` and keep it short.
- **Completed:** `[Unreleased]` went from 444 lines and 79 items to under 100
  lines under Added, Changed, and Fixed. Removed internal refactors with no
  public change, design and governance notes, ADR and plan additions, and
  test-only fixtures, as the Project Owner decided; they stay in Git history
  and pull requests. Kept user-visible items, condensed without merge and
  branch detail. Released versions are unchanged. New 150-line limit in
  `DOCUMENTATION_BOUNDARIES.md`, the boundary test, and `CONTRIBUTING.md`.
  The oldest Duty Watch entry rotated out; its original was already in
  `2026-12.md`.
- **Validation:** the boundary test fails on the old file and passes on the
  new one. `pnpm verify` PASS (405 files, 3421 passed, 3 skipped).
  `pnpm docs:build` PASS.
- **Next first action:** Project Owner review of this pull request.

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

### 2026-12-04, tool attribution lines permitted

- **Status:** **COMPLETE, in review.** Governance and validator change. Not
  merged. No runtime package code changed. P1K.13 implementation not started.
- **Triage:** 2/10 (blast radius 1, ambiguity 0, risk 0, verification 1,
  unknowns 0). Environment: Claude Code. Stop condition: validated change with
  an open pull request.
- **Owner decision:** the Project Owner asked that agents stop forbidding tool
  attribution lines such as `Generated with`, and that anyone who wants to
  write one may. The decision permits these lines. It does not require them.
- **Change:** `scripts/commit-policy.mjs` no longer rejects `Generated with`,
  `Generated by`, or `Made with`. The Conventional Commit subject, 120
  character limit, and truthful `Co-authored-by` acceptance are unchanged.
  `tests/commit-policy.test.ts` now asserts that those lines pass and that a
  bad subject still fails next to them. `AGENTS.md`, `CONTRIBUTING.md`,
  `.cursor/rules/authorship-and-attribution.mdc`,
  `.cursor/rules/git-branch-and-pr.mdc`,
  `docs/governance/ENGINEERING_LIFECYCLE.md`, and
  `docs/governance/AI_AGENT_WORKFLOW.md` say the same thing.
- **Kept:** do not fabricate an author or contribution, do not impersonate a
  contributor, do not rewrite published history only to change attribution, and
  attribution does not transfer accountability or approval authority.
- **Not changed:** earlier records in `PROJECT_STATE.md`, `CHANGELOG.md`, and
  this file keep their original wording as history.
  `docs/handoffs/P0_RELEASE_HONESTY_AGENT_PROMPT.md` is a dated historical
  handoff and was left as written.
- **Local verification:** `git diff --check` PASS. `pnpm verify` PASS on the
  branch base `e377b29` plus this change: 404 test files, 3414 passed, 3
  skipped; typecheck, lint, format check, and build succeeded.
- **Next:** independent review and merge by the Project Owner.
