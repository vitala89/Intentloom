# Intentloom Duty Watch

`DUTY_WATCH.md` is the operational handoff log between agents, sessions, and
maintainers.

The metaphor is a ship's watch: every agent accepts responsibility for the
current state, records what happened during the watch, and leaves the repository
in a condition that the next watch can safely understand and continue.

## Current watch status

Updated 2026-12-05. Main: `4d06d9f` (PR #677). This section holds the present
state only. Replace it; do not append to it. Detail lives in
[`PROJECT_STATE.md`](PROJECT_STATE.md) and the linked records.

- **Stage:** personal experimental project. Packages stabilization program P1
  to P6 is active, current slice P1K. See `PROJECT_STATE.md` "Project stage".
- **P1K.12:** merged (PR #655).
- **P1K.13:** design merged (PR #658, `7911573`), corrected (PR #661).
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
- **Governance:** tool attribution lines are permitted (PR #662).
  Repository content is English only, and pull requests follow the
  `write-pull-request` skill (PR #664). Naming conventions are enforced
  on main (PR #677). One agent reading list is in review
  (PR #678).
- **Next first action:** the Project Owner decides section 28.18 row 11 by
  naming a verified design-merge commit. Until then, do not start P1K.13.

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

### 2026-12-04, concise English pull request descriptions

- **Status:** documentation follow-up for PR #664.
- **Triage:** 4/10 (blast radius 2, verification 2), mid/medium.
- **Completed:** added the repository-local `write-pull-request` skill and
  routed PR work to it through `AGENTS.md` and the closing checklist. The PR
  template prompts for the purpose, changes and observed validation. It leaves
  plan, design, approval and handoff detail in linked source records.
- **Validation:** see PR #664 for staged checks, documentation build and
  full verification evidence on the follow-up revision.
- **Next first action:** independently review the English rule, skill and
  template on PR #664.

### 2026-12-04, English-only repository content

- **Status:** complete for the documentation change. Pull request opened. Not
  merged.
- **Agent/tool:** Claude Code (Claude Sonnet 5.5), for the Project Owner.
- **Branch:** `docs/english-only-repository`
- **Triage:** 1/10, documentation only. Stop condition: validated change with
  an open pull request.
- **Owner decision:** repository content is English only.
- **Completed:** a scan of every tracked text file found Cyrillic text in two
  places, `DUTY_WATCH.md` (P1K.10 post-merge record) and section 25 of the
  P1K design (P1K.10 implementation record). Both held the same Owner
  statement. Both now carry only the English wording. The date, time, and
  meaning of the statement are unchanged. `AGENTS.md` now says that all
  repository content is written in English.
- **Verification:** the scan finds no Cyrillic text in tracked files after the
  change. `git diff --check` PASS. `pnpm verify` PASS: 404 test files, 3413
  passed, 3 skipped; typecheck, lint, format check, and build succeeded.
- **Next:** review and merge by the Project Owner.

### 2026-12-04, P1K.13 section 28.18 rows 1-10 accepted

- **Status:** complete for the documentation change. Pull request opened. Not
  merged. Stacked on the pull request for `docs/p1k13-design-review-fixes`
  (#661) so the diff shows only this record.
- **Agent/tool:** Claude Code (Claude Sonnet 5.5), for the Project Owner.
- **Branch:** `docs/p1k13-owner-acceptance-rows-1-10`
- **Triage:** 1/10, documentation only. Stop condition: validated record of the
  owner decision with an open pull request.
- **Owner decision:** at 2026-12-04 22:11 Europe/Berlin, in the supervising
  conversation, the Project Owner accepted rows 1 through 10 of section 28.18
  in an explicit statement. The rows were accepted as written. There is no GitHub review identifier for it.
- **Completed:** `SYSTEM_DESIGN.md` section 28 status line, section 28.1 note,
  section 28.18 intro, acceptance record and rows 1 through 10 now read
  **ACCEPTED**. Section 28.21 keeps its review wording and points to the
  acceptance. `PROJECT_STATE.md` and the stabilization plan carry the same
  state.
- **Local verification:** `git diff --check` PASS. `pnpm verify` PASS: 404 test
  files, 3413 passed, 3 skipped; typecheck, lint, format check, and build
  succeeded.
- **Not completed, by design:** row 11 stays **PENDING**. No statement
  authorizes implementation. The Project Owner must name a verified commit
  (`7911573` or `e377b29`) in a separate statement. P1K.13 implementation, and
  P1K.14 through P1K.17, have not started.
- **Next:** review and merge #661 and this pull request. Then the Project Owner
  decides row 11.

### 2026-12-04, P1K.13 design review corrections

- **Status:** complete for the documentation change (recorded before PR #661
  merged).
- **Agent/tool:** Claude Code, for the Project Owner.
- **Branch / PR:** `docs/p1k13-design-review-fixes`, PR #661.
- **Completed:** section 28 corrections from the independent review: seventeen
  barrel-size locks, a test file budget, the exact `LocalWorkspaceSyncState`
  edit, and new sections 28.21 (review and main CI) and 28.22 (reserved
  implementation record). `PROJECT_STATE.md` and the stabilization plan
  record the design merge `7911573`.
- **Validation:** `pnpm verify` and `pnpm docs:build` passed; details in PR
  #661.
- **Next first action:** at the time, Owner decision on section 28.18.
- **Full original entry:** [`docs/journal/duty-watch/2026-12.md`](docs/journal/duty-watch/2026-12.md).

### 2026-12-04, Meridian local traceability design

- **Status:** design prepared for independent review and Project Owner approval.
- **Agent/tool:** Codex, for the Project Owner.
- **Branch:** `docs/meridian-local-traceability`.
- **Commits / Pull request:** see the documentation change that adds this entry.
- **Objective:** prepare the local C1 pilot and phase handoff for collaborative delivery.
- **Completed:** a System Design with ownership, revision-bound evidence,
  failure flows, test strategy, accessibility criteria and delivery exit gates.
  The existing enterprise plan links to the design.
- **Not completed:** independent review, final design approval and implementation.
- **Files or packages changed:** System Design, enterprise plan and this handoff.
- **Validation:** see the design PR for checks on the proposed documentation.
- **Decisions and assumptions:** the Project Owner authorized planning and
  deferred cloud data and execution. CLI is the suggested first client.
  The requirements fixture and implementation contract await approval.
- **Risks or compatibility impact:** documentation-only. The pilot design
  identifies stale evidence, ownership and legacy artifact compatibility risks.
- **Open issues or blockers:** confirm the current stabilization and enterprise
  prerequisites, the independent reviewer and the explicit approval reference.
  At the baseline SHA, Windows Node 24 timed out in the setup hook of
  `tests/adapter-packed-process.test.ts`. One macOS job was cancelled and the
  other was skipped. See [Compatibility run 47391527373](https://github.com/vitala89/Intentloom/actions/runs/47391527373).
- **Next first action:** independently review the design against current main.
  Once approved, verify the prerequisites and record the Owner-authorized slice
  before starting its implementation.
- **Evidence:** baseline `26bb7862` and the
  [Meridian System Design](docs/designs/meridian-local-traceability/SYSTEM_DESIGN.md).
