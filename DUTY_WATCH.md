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

### 2026-12-25, CI-O7 remaining review findings

- **Status:** partial. Design correction only. Independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/ci-o7-design-correction`,
  [PR #771](https://github.com/vitala89/Intentloom/pull/771).
- **Objective:** Address the remaining independent review
  findings on PR #771. Documentation only.
- **Completed:** Separated shadow classification from
  active enforcement. All six Compatibility results stay
  required until two-cell execution is explicitly
  activated. Completed Verify Main with the trusted
  aggregate and both CodeQL analyses on the exact `main`
  SHA. Kept Governance as a pull-request gate. Prohibited
  actual publication until exact-SHA pre-release
  enforcement is implemented and independently verified.
  Corrected the migration reference to section 9.11 and
  split stage 3 six-cell evaluation from stage 7
  activation.
- **Validation:** `pnpm docs:build` passed. `pnpm verify`
  501 files, 3991 tests passed, 3 skipped. Current required
  checks remain the six Compatibility jobs.
- **Not completed / risks:** Independent review and Owner
  approval are still required. Do not merge or start
  P2.B20.
- **Next first action:** Independent review of
  [PR #771](https://github.com/vitala89/Intentloom/pull/771).
  Do not edit workflows, Rulesets, or `release.yml`.

### 2026-12-24, CI-O7 development fast path design correction

- **Status:** partial. Design correction only. Independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/ci-o7-design-correction`,
  [PR #771](https://github.com/vitala89/Intentloom/pull/771).
- **Objective:** Correct CI-O7 section 9 against the
  independent review findings. Do not change workflows,
  Rulesets, release configuration, or start P2.B20.
- **Completed:** Confirmed `main` is `0fecf895` after
  PR #770. Recorded the trusted platform-sensitive merge
  gate, classifier and evaluator producer provenance,
  exact-SHA pre-release binding, one Desktop reactivation
  stage, daily `03:15` UTC full CI, `tests/**` as
  platform-sensitive, event-specific Verify Main, and
  hosted trigger evidence before two-cell activation.
- **Validation:** `pnpm docs:build` passed. `pnpm verify`
  501 files, 3991 tests passed, 3 skipped. Current required
  checks remain the six Compatibility jobs.
- **Not completed / risks:** Independent review and Owner
  approval are required before any implementation. Do not
  merge or start P2.B20.
- **Next first action:** Independent review of
  [PR #771](https://github.com/vitala89/Intentloom/pull/771).
  Do not edit workflows, Rulesets, or `release.yml`.

### 2026-12-24, CI-O7 development fast path design

- **Status:** partial. Design proposal only. Independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `cursor/ci-development-fast-path-c325`,
  [PR #770](https://github.com/vitala89/Intentloom/pull/770).
- **Objective:** Update the existing CI architecture with the
  Owner-approved development fast path. Do not change
  workflows, Rulesets, or PR #769.
- **Completed:** Confirmed `main` is `6cc35131` after B19
  merged. Recorded CI-O7 in
  `docs/designs/ci-cd-optimization/SYSTEM_DESIGN.md`:
  Ubuntu Node 22 and 24 stay mandatory development checks;
  Windows and macOS move to scheduled, platform-sensitive,
  and pre-release execution after a staged Ruleset,
  classifier, and evaluator migration. Desktop reactivation,
  rollback, and acceptance criteria are in that section.
- **Validation:** `pnpm docs:build` passed.
  Documentation-boundary tests 7/7. `pnpm verify` 501
  files, 3991 tests passed, 3 skipped. Current required
  checks remain the six Compatibility jobs.
- **Not completed / risks:** Independent review and Owner
  approval are required before any implementation. Do not
  merge or start P2.B20.
- **Next first action:** Independent review of
  [PR #770](https://github.com/vitala89/Intentloom/pull/770).
  Do not edit workflows or Rulesets.

### 2026-12-24, P2.B19 daemon info precedence correction

- **Status:** partial. Correction on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-daemon-read-info`,
  [PR #769](https://github.com/vitala89/Intentloom/pull/769).
- **Objective:** Restore baseline `parseDaemonInfoResponse`
  precedence after the B19 extraction.
- **Completed:** Confirmed `main` checks the limits object,
  then compatibility object, status, and versions, then
  numeric limits in original field order. The extraction
  validated numeric limits before compatibility. Restored
  that order. Added combined-invalid fixtures. Baseline
  `d8c424ea` and the corrected parser both pass them.
  `daemon-read-info.ts` is 249/258.
- **Validation:** Precedence fixtures failed on the extracted
  parser and passed on `main`. After the correction,
  `pnpm verify` 501/3991 passed, 3 skipped; `pnpm docs:build`.
  Hosted CI belongs on the pull request.
- **Not completed / risks:** Owner merges only. Do not start
  B20.
- **Next first action:** Independent review of
  [PR #769](https://github.com/vitala89/Intentloom/pull/769).
  Do not merge or start B20.

### 2026-12-24, P2.B19 daemon-read info and quality extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-daemon-read-info`,
  [PR #769](https://github.com/vitala89/Intentloom/pull/769).
- **Objective:** Extract Revision 4 B19 Daemon Info, Project
  Diff, and Quality response parsers after main `d8c424ea`
  is green.
- **Completed:** Characterized accepted payloads, defaults,
  rejection codes, messages, and precedence. Moved factories
  and parsers to `daemon-read/daemon-read-info.ts` (243/252)
  and `daemon-read/daemon-read-quality.ts` (53/58). Split
  `parseDaemonInfoResponse` into named checks. Kept
  `parseQualityResponse` private. Barrel is 1267/1322.
  Shared dispatch and Neutron stay in the barrel.
- **Validation:** Characterization suites; `cyclesForRoot`
  both modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 500/3988 passed, 3 skipped;
  `pnpm docs:build`. Hosted CI belongs on the pull request.
- **Not completed / risks:** Owner merges only. A partial
  Compatibility rerun still fails the trusted evaluator.
  Do not start B20.
- **Next first action:** Independent review of
  [PR #769](https://github.com/vitala89/Intentloom/pull/769).
  Do not merge or start B20.

### 2026-12-24, characterization metrics scan stabilization

- **Status:** partial. Correction on branch; independent review
  pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `fix/characterization-metrics-scan`,
  [PR #768](https://github.com/vitala89/Intentloom/pull/768).
- **Objective:** Stop Ubuntu Node 22 coverage timeouts in
  protocol characterization metrics locks without raising
  timeouts or skipping tests.
- **Completed:** Confirmed main `2b91be75` Compatibility
  [run 51496484894](https://github.com/vitala89/Intentloom/actions/runs/51496484894)
  failed sixteen structure tests at 15s. The barrel scan was
  quadratic in token offsets. Replaced that lookup with a line
  index. Metrics stay 1510/1576. macOS Node 22 on the same run
  was cancelled with `runner_id` 0 and is independent.
- **Validation:** `pnpm verify` 496/3976; `pnpm test:coverage`
  passed with unchanged thresholds. Hosted CI belongs on the
  pull request.
- **Not completed / risks:** Owner merges only. Do not start
  P2.B19. A full Compatibility rerun is still required after
  merge if macOS acquisition fails again.
- **Next first action:** Independent review of
  [PR #768](https://github.com/vitala89/Intentloom/pull/768).
  Do not merge or start B19.

### 2026-12-24, merge main into P2.B18 review branch

- **Status:** complete. Conflict resolution only. The review
  pull request stays open.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/protocol-daemon-read-project`,
  [PR #765](https://github.com/vitala89/Intentloom/pull/765).
- **Objective:** Merge current `main` into the B18 branch and
  keep the extraction, the design record, and the partial-rerun
  fix.
- **Completed:** Fetched `origin/main` at `6ee247dd` and merged
  it into `refactor/protocol-daemon-read-project`. Resolved
  Duty Watch, Project State, and journal conflicts. Protocol
  extraction files remain on the branch.
- **Validation:** Conflict markers removed. Documentation
  boundary checks and the repository verify gate are recorded
  on the pull request.
- **Not completed / risks:** Independent review is still
  pending. Do not merge this pull request from this agent or
  start P2.B19.
- **Next first action:** Confirm hosted checks on
  [PR #765](https://github.com/vitala89/Intentloom/pull/765)
  after the merge commit is pushed.

### 2026-12-24, merge main into macOS stabilization design

- **Status:** complete. Conflict resolution only. The design
  pull request stays open for review.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/ci-macos-runner-stabilization`,
  [PR #766](https://github.com/vitala89/Intentloom/pull/766).
- **Objective:** Merge current `main` into the design branch
  and keep both the design record and the merged partial-rerun
  fix.
- **Completed:** Fetched `origin/main` at `c8bbdab9` and merged
  it into `docs/ci-macos-runner-stabilization`. Resolved
  `DUTY_WATCH.md` and `PROJECT_STATE.md`. The design document
  and the #767 workflow changes are both present.
- **Validation:** Conflict markers removed. Documentation
  boundary checks and the repository verify gate are recorded
  on the pull request.
- **Not completed / risks:** Design review is still open. Do
  not merge this pull request from this agent or start P2.B19.
- **Next first action:** Confirm hosted checks on
  [PR #766](https://github.com/vitala89/Intentloom/pull/766)
  after the merge commit is pushed.

### 2026-12-23, P2.B18 characterization coverage correction

- **Status:** partial. Coverage on PR #765; independent review
  pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-daemon-read-project`,
  [PR #765](https://github.com/vitala89/Intentloom/pull/765).
- **Objective:** Lock missing Doctor, Inspect, and Timeline
  characterization fixtures without changing production
  behavior.
- **Completed:** Added independent Doctor finding rejections
  for empty category, path, and message. Added independent
  Timeline event rejections for empty commitId and invalid
  source and trust. Added Timeline dispatcher positive-integer
  checks for timeoutMs and maxOutputBytes. Added Inspect and
  Timeline response coverage for a missing JSON-RPC envelope
  and invalid request IDs. Split dispatcher fixtures into
  `protocol-daemon-read-project-dispatcher-errors`.
- **Validation:** Characterization suites; `pnpm verify`
  495/3970; `pnpm docs:build`. Full hosted CI belongs in the
  pull request.
- **Not completed / risks:** Owner merges only. Production
  parsers unchanged. Do not start B19.
- **Next first action:** Independent review of
  [PR #765](https://github.com/vitala89/Intentloom/pull/765).
  Do not merge or start B19.

### 2026-12-23, P2.B18 daemon-read project extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-daemon-read-project`,
  [PR #765](https://github.com/vitala89/Intentloom/pull/765).
- **Objective:** Extract Revision 4 Timeline, Doctor, and
  Inspect daemon-read project family. Keep the shared
  dispatcher in the barrel for B22.
- **Completed:** Verified main `d21fa62e` (PR #764), including
  Compatibility attempt 2 and the trusted evaluator. Stage A
  locked factories, parsers, timeline bounds, serialization,
  exact errors, and rejection precedence. Stage B moved Doctor
  and Inspect to `daemon-read/daemon-read-project.ts` (164/173)
  and Timeline to `daemon-read/daemon-read-project-timeline.ts`
  (202/208). Named root re-exports stay. Barrel is 1510/1576.
  Neutron stays. Dispatcher stays in `index.ts`.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 494/3970; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  factory permissiveness for empty doctor and inspect roots
  remains by design. Do not start B19.
- **Next first action:** Independent review of
  [PR #765](https://github.com/vitala89/Intentloom/pull/765). Do
  not merge or start B19.
