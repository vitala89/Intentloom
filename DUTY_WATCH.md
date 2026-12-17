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

### 2026-12-18, CI-O1 deduplicate Compatibility static checks

- **Status:** partial. Implementation PR open; independent review and
  Owner merge pending.
- **Agent/tool:** Cursor Cloud Agent (Grok Build).
- **Branch / PR:** `ci/deduplicate-static-checks`,
  [PR #739](https://github.com/vitala89/Intentloom/pull/739).
- **Objective:** Run Compatibility lint, format, and no-base
  `deps:check` only on Ubuntu Node 22 (CI-O1).
- **Completed:** Confirmed main `e544696` (PR #738) with Compatibility,
  CodeQL, and Documentation success. Owner authorized CI-O1 after
  missing GitHub review record on #738. Updated
  `.github/workflows/compatibility.yml`, lifecycle verification text,
  design status, `PROJECT_STATE.md`, and this handoff. Preserved six
  job names, typecheck, build, frozen install, coverage artifact, and
  macOS sequencing.
- **Validation:** Workflow YAML parse; before/after step inventory;
  `pnpm verify` (445/3670); `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`. Baseline main Compatibility timings in PR #739;
  candidate hosted timings after CI completes.
- **Not completed / risks:** Do not merge without independent review.
  Do not start CI-O2 or P2.B8. Unmeasured savings not claimed.
- **Next first action:** Independent review of PR #739, then Owner
  merge and Verify Main.

### 2026-12-16, CI/CD optimization design

- **Status:** partial. Design prepared; independent review and CI pending.
- **Agent/tool:** ChatGPT.
- **Branch / PR:** `docs/ci-cd-optimization`.
- **Objective:** Reduce CI duplication and delays before P2.B8.
- **Completed:** Verified B7 merged on main as `34a8595` (PR #737),
  with Compatibility, CodeQL and Documentation successful. Reviewed
  workflow definitions, Ruleset and baseline job timings. Proposed
  [CI/CD optimization](docs/designs/ci-cd-optimization/SYSTEM_DESIGN.md)
  in separate implementation slices. No workflows or settings changed.
- **Validation:** Baseline hosted CI confirmed; source and documentation
  checks reviewed. Local pnpm gates unavailable in this environment;
  design PR CI must pass before merge.
- **Not completed / risks:** Required-check migration and reduced mode
  are not approved or implemented. macOS cancellation cause unconfirmed.
- **Next first action:** Independently review and Owner merge the design,
  verify main, then implement CI-O1 within the accepted scope. Keep B8
  paused until optimization closure or explicit Owner deferral.

### 2026-12-16, P2.B7 security finding extraction

- **Status:** complete for B7 delivery. Owner merge is pending.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-security-finding`,
  [PR #737](https://github.com/vitala89/Intentloom/pull/737).
- **Objective:** Extract security finding, coverage, and SARIF
  contracts under Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B6 as merged
  ([PR #736](https://github.com/vitala89/Intentloom/pull/736) /
  `528216c9`). Stage A locked severity/state, evidence, accepted risk,
  trust class, defaults, nested SARIF order, exports, and barrel
  3474/3733. Stage B moved ten declarations to
  `security/security-finding.ts` (215/234) with private helpers and
  lowered `index.ts` to 3301/3541 with explicit re-exports only; no
  subpath; Adapter/Policy/Baseline/audit untouched. Public API
  preserved. AIA roadmap from
  [PR #732](https://github.com/vitala89/Intentloom/pull/732) preserved.
- **Validation:** Characterization suites; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (445 files, 3670 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Security
  review: behavior-preserving; permissive defaults locked. Evidence
  in the pull request.
- **Not completed / risks:** Owner merges only. B8–B22 not started.
- **Next first action:** Owner reviews and merges the B7 PR. Do not
  start B8, AIA-0, P3–P6, Undo U4, Desktop Undo U5, or AFS-6.

### 2026-12-15, P2.B6 workspace conversation extraction

- **Status:** complete for B6 delivery. Merged on main as `528216c9`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workspace-conversation`,
  [PR #736](https://github.com/vitala89/Intentloom/pull/736).
- **Objective:** Extract workspace conversation contracts under
  Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B5 correction as merged
  ([PR #735](https://github.com/vitala89/Intentloom/pull/735) /
  `87771a63`). Stage A locked modes, roles, messages, errors,
  precedence, permissive whitespace/timestamps, exports, and barrel
  3534/3801. Stage B moved four declarations to
  `workspace-conversation/workspace-conversation-record.ts` (74/82)
  and lowered `index.ts` to 3474/3733 with explicit re-exports only;
  no subpath; Neutron Subagent block untouched. Public API and Neutron
  topology preserved. AI Infrastructure Assurance roadmap from
  [PR #732](https://github.com/vitala89/Intentloom/pull/732) preserved.
- **Validation:** Characterization suites; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (444 files, 3665 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Post-merge
  Compatibility, Documentation, and CodeQL succeeded on `528216c9`.
- **Not completed / risks:** None for B6. B7 follows separately.
- **Next first action:** Continue from the B7 watch entry.

### 2026-12-15, P2.B5 independent review correction

- **Status:** complete for the precedence correction. Merged on main as
  `87771a63`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `fix/protocol-engineering-condition-precedence`,
  [PR #735](https://github.com/vitala89/Intentloom/pull/735).
- **Objective:** Restore baseline rejection precedence after B5
  extraction ([PR #734](https://github.com/vitala89/Intentloom/pull/734)
  merged as `2b5ea351`).
- **Completed:** Separated condition-type validation from optional
  condition-field parsing so `condition.sequence` runs at the original
  condition property position after severity, remediation, ruleId,
  caseType, and title. Added five precedence regression tests. Audited
  timeline and report helpers: no equivalent precedence change. Module
  size 369/381; helpers remain private and under the 80-line limit.
- **Validation:** Focused engineering tests; `pnpm deps:check`; graph
  checks via characterization; full gate evidence in the correction PR.
  Post-merge Compatibility, Documentation, and CodeQL succeeded on
  `87771a63`.
- **Not completed / risks:** None for the correction. B6 follows
  separately.
- **Next first action:** Continue from the B6 watch entry.

### 2026-12-15, P2.B5 engineering conformance extraction

- **Status:** complete. Merged on main as `2b5ea351`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-engineering-conformance`,
  [PR #734](https://github.com/vitala89/Intentloom/pull/734).
- **Objective:** Extract remaining engineering conformance contracts
  under Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B4 as merged
  ([PR #733](https://github.com/vitala89/Intentloom/pull/733) /
  `981d902d`). Stage A locked policy, timeline, and report validators
  through the public API, barrel 3827/4100, zero protocol SCCs. Stage B
  moved thirteen contracts and three validators to
  `engineering-conformance/engineering-conformance-report.ts` (358/369),
  decomposed the two oversized validators under the 80-line limit, and
  lowered `index.ts` to 3534/3801 with explicit re-exports only; no
  subpath; helpers stay private. Public API and Neutron topology
  preserved. Merged AI Infrastructure Assurance roadmap from
  [PR #732](https://github.com/vitala89/Intentloom/pull/732) preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (442 files, 3657 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** Independent review requested a precedence
  correction after merge; see the newer correction entry.
- **Next first action:** Continue from the correction watch entry.

### 2026-12-14, P2.B4 workflow reports extraction

- **Status:** complete for B4 delivery. Merged on main as `981d902d`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workflow-reports`,
  [PR #733](https://github.com/vitala89/Intentloom/pull/733).
- **Objective:** Extract the remaining workflow report validators under
  Owner-authorized Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B3 as merged
  ([PR #731](https://github.com/vitala89/Intentloom/pull/731) /
  `88951ba`). Stage A locked all four validators through the public API,
  barrel 4109/4394, zero protocol SCCs. Stage B moved eight interfaces
  and four validators to
  `workflow-summary/workflow-summary-reports.ts` (324/336) and lowered
  `index.ts` to 3827/4100 with explicit re-exports only; no subpath; B3
  transition module untouched; no premature shared abstractions. Public
  API and Neutron topology preserved. Parallel PR #732 left out of scope.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (438 files, 3652 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** None for B4. Continue from the B5 entry.
- **Next first action:** Continue from the B5 watch entry.

### 2026-12-14, P2.B3 workflow transition report extraction

- **Status:** complete for B3 delivery. Merged on main as `88951ba`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workflow-transition`,
  [PR #731](https://github.com/vitala89/Intentloom/pull/731).
- **Objective:** Extract the workflow transition intervals report under
  Owner-authorized Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B2 as merged
  ([PR #730](https://github.com/vitala89/Intentloom/pull/730) /
  `9e007d6`). Stage A locked
  `validateWorkflowTransitionIntervalsReport` through the public API,
  barrel 4229/4517, zero protocol SCCs. Stage B moved three declarations
  to `workflow-summary/workflow-summary-transition.ts` (173/181), split
  the validator under the 80-line hard limit, and lowered `index.ts` to
  4109/4394 with explicit re-exports only; no subpath; helpers stay
  private. Public API and Neutron topology preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (435 files, 3646 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** None for B3. B4 follows separately.
- **Next first action:** Continue from the B4 watch entry.

### 2026-12-14, AI infrastructure assurance proposal

- **Status:** partial; planning documentation prepared, validation pending.
- **Agent/tool:** ChatGPT.
- **Branch / PR:** `docs/ai-infrastructure-assurance`.
- **Objective:** Record the Owner-requested AI security, retrieval, orchestration
  and evaluation planning direction without changing active sequencing.
- **Completed:** Added the
  [AI Infrastructure Assurance plan](docs/roadmap/AI_INFRASTRUCTURE_ASSURANCE_PLAN.md)
  and roadmap/index links. Reused existing milestone and authority boundaries.
- **Validation:** Targeted source/document inspection and documentation
  boundary checks; local pnpm checks unavailable in this session.
- **Not completed / risks:** Independent review, CI and AIA-0 reconciliation
  pending. No new dependencies, runtime changes or implementation approval.
  Security details require private reporting under SECURITY.md.
- **Next first action:** Verify documentation and CI, review the proposal,
  then obtain Owner authorization for AIA-0. Keep active P2 work unchanged.

### 2026-12-14, P2.B2 workflow contracts extraction

- **Status:** complete for B2 delivery. Merged on main as `9e007d6`.
- **Agent/tool:** Cursor (Composer / Grok Build).
- **Branch / PR:** `refactor/protocol-workflow-contracts`,
  [PR #730](https://github.com/vitala89/Intentloom/pull/730).
- **Objective:** Extract shared workflow contracts under Owner-authorized
  Revision 4 ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Reconciled B1 as merged
  ([PR #729](https://github.com/vitala89/Intentloom/pull/729) /
  `a6e65b6`). Stage A locked three public types and
  `engineeringCaseType` via public validators, barrel 4242/4533, zero
  protocol SCCs. Stage B moved five declarations to
  `workflow-summary/workflow-summary-contracts.ts` (26/31); `index.ts`
  is 4229/4517 with explicit type re-exports; `engineeringCaseTypes`
  stays module-private; `engineeringCaseType` is not root-exported;
  quality baseline lowered; no subpath. Public API and Neutron topology
  preserved.
- **Validation:** Stage A contracts re-run; `cyclesForRoot` both modes
  empty; `collectDependencyReport` zero protocol cycles/layers;
  `pnpm deps:check`; `pnpm verify` (434 files, 3643 passed);
  `pnpm docs:build`; staged checks; `git diff --check`. Evidence in the
  pull request.
- **Not completed / risks:** None for B2. B3 follows separately.
- **Next first action:** Continue from the B3 watch entry.
