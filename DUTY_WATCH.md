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

### 2026-12-22, CI-O3B diagnostic scheduling follow-up

- **Status:** partial. Owner authorized the diagnostic scheduling fix;
  independent review and hosted validation remain pending.
- **Agent/tool:** ChatGPT.
- **Branch / PR:** `ci/compatibility-diagnostic-noise`.
- **Objective:** Stop recurring unverified PR-head status publication
  while retaining full Compatibility and trusted main-push evaluation.
- **Completed:** Confirmed PR #763 merged as `c8aa48b4`; its six
  Compatibility cells and both shadow jobs passed. The trusted evaluator
  failed on missing independent merge provenance. Added a job-level
  restriction to same-repository default-branch pushes and matching
  workflow regression assertion. Required checks, evaluator policy,
  permissions and reduced mode remain unchanged.
- **Validation:** Local YAML parse and structural diff passed. Full
  `pnpm verify` and staged gates unavailable in this environment
  because repository checkout failed. Owner authorized the Draft PR
  with hosted validation instead; CI evidence remains pending.
- **Not completed / risks:** Merge requires Owner review. The old
  default-branch evaluator can still publish failure before this PR
  merges; new PR and main-push behavior needs post-merge evidence.
  Verify Main for P2.B17 was queued at the last check.
- **Next first action:** Review the CI follow-up PR, validate its hosted
  checks, and verify default-branch and PR trigger behavior after merge.
  Do not start P2.B18.

### 2026-12-22, P2.B17 task summary and skill catalog extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-task-summary`,
  [PR #763](https://github.com/vitala89/Intentloom/pull/763).
- **Objective:** Extract Revision 4 B17 baseline range
  1510–1798: task and session summaries, skill catalog,
  execution contracts, procedures, and discovery.
- **Completed:** Verified main `9bba0a16` (PR #762), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B16 merge. Stage A locked four
  validators, trust classes, retention states, permissions,
  numeric defaults, discovery normalization, serialization,
  exact errors, and rejection precedence. Stage B moved
  summaries to `task-summary/task-summary.ts` (109/117) and
  catalog/discovery to `skill/skill-catalog.ts` (172/188) with
  named re-exports and barrel 1804/1884. Lifecycle types are
  reused. Neutron stays.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 490/3958; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  permission permissiveness, numeric defaults, and discovery
  normalization remain by design. Do not start B18.
- **Next first action:** Independent review of
  [PR #763](https://github.com/vitala89/Intentloom/pull/763). Do
  not merge or start B18.

### 2026-12-22, P2.B16 mutation plan and procedural memory extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-skill-proposal`,
  [PR #762](https://github.com/vitala89/Intentloom/pull/762).
- **Objective:** Complete Revision 4 B16 baseline range
  1799–2076, including mutation plan and procedural memory.
- **Completed:** Moved `SkillMutationPlan` and
  `validateSkillMutationPlan` to `skill/skill-proposal.ts`
  (181/195). Moved `ProceduralMemorySummary` and
  `ProceduralMemoryInspection` to `skill/skill-evaluation.ts`
  (112/123). Kept named root re-exports and public validation
  behavior. `skill-evaluation.ts` imports `SkillProposal` from
  `skill-proposal.ts`. Skill catalog and Neutron stay. Barrel
  is 2039/2143.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 486/3947; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  mutation `targetState` casts remain by design. Do not start
  B17.
- **Next first action:** Independent review of
  [PR #762](https://github.com/vitala89/Intentloom/pull/762). Do
  not merge or start B17.

### 2026-12-21, P2.B16 skill proposal and evaluation extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-skill-proposal`,
  [PR #762](https://github.com/vitala89/Intentloom/pull/762).
- **Objective:** Extract Skill Proposal and Evaluation
  contracts under Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Verified main `3bfc0c94` (PR #761), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B15 merge. Stage A locked
  proposal states, trust classes, evaluation outcomes, mutation
  plan and procedural memory contracts, security flags,
  provenance, numeric defaults, serialization, exact errors,
  precedence, and barrel 2272/2399. Stage B moved proposal to
  `skill/skill-proposal.ts` (141/150) and evaluation to
  `skill/skill-evaluation.ts` (97/106), split
  `validateSkillProposal` by named checks, kept named
  re-exports, and ratcheted the barrel to 2086/2197. Mutation
  plan, procedural memory, skill catalog, and Neutron stay.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 486/3947; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  permissive confidence and score defaults, optional-string
  omission, approved/active without protocol-layer
  `approvalEvidence`, and mutation `targetState` casts remain
  by design. Do not start B17.
- **Next first action:** Independent review of
  [PR #762](https://github.com/vitala89/Intentloom/pull/762). Do
  not merge or start B17.

### 2026-12-21, P2.B15 metadata coverage correction

- **Status:** partial. Coverage on PR #761; independent review
  pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-checkpoint-ranking`,
  [PR #761](https://github.com/vitala89/Intentloom/pull/761).
- **Objective:** Lock independent external-provider metadata
  rejections without changing production validators.
- **Completed:** Added missing and non-string fixtures for
  `model`, `networkDestination`, `dataScope`, and
  `retentionPolicy`. Confirmed explicit approval and metadata
  requirements still apply when `enabled` is `false`. Preserved
  exact `-32602` messages, rejection order, and empty-string
  acceptance with later omission.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 481/3938. Hosted CI belongs in
  the pull request.
- **Not completed / risks:** Owner merges only. Production
  validators unchanged. Empty-string metadata still passes.
  Do not start B16.
- **Next first action:** Independent review of
  [PR #761](https://github.com/vitala89/Intentloom/pull/761). Do
  not merge or start B16.

### 2026-12-21, P2.B15 checkpoint and ranking extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-checkpoint-ranking`,
  [PR #761](https://github.com/vitala89/Intentloom/pull/761).
- **Objective:** Extract Task Checkpoint and Semantic Ranking
  contracts under Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Verified main `278d19aa` (PR #760), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B14 merge. Stage A locked
  checkpoint states, redirect fields, ranking providers, numeric
  defaults, external-provider approval and required metadata,
  serialization, exact errors, precedence, permissive behavior,
  and barrel 2461/2611. Stage B moved checkpoint to
  `task-checkpoint/task-checkpoint.ts` (85/94) and ranking to
  `semantic-ranking/semantic-ranking.ts` (142/156) with named
  re-exports and barrel 2272/2399. Neutron stays.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 480/3936; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  external-provider empty-string metadata, result provider and
  type casts, score default 0, and permissive numeric values
  remain by design. Do not start B16.
- **Next first action:** Independent review of
  [PR #761](https://github.com/vitala89/Intentloom/pull/761). Do
  not merge or start B16.

### 2026-12-21, P2.B14 context retrieval extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-context-retrieval`,
  [PR #760](https://github.com/vitala89/Intentloom/pull/760).
- **Objective:** Extract Context Retrieval contracts under
  Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Verified main `eca3790f` (PR #759), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B13 merge. Stage A locked
  source-type filtering, optional fields, numeric limits and
  defaults, trust-class casts, serialization, exact errors,
  precedence, and barrel 2563/2726. Stage B moved context
  retrieval to `context-retrieval/context-retrieval.ts`
  (124/137) with named re-exports and barrel 2461/2611.
  Neutron stays.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 475/3925; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  source-type filtering, tokenCount default 0, permissive
  numeric values, and type/trust-class casts remain by design.
  Do not start B15.
- **Next first action:** Independent review of
  [PR #760](https://github.com/vitala89/Intentloom/pull/760). Do
  not merge or start B15.

### 2026-12-20, P2.B13 delegation extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-delegation`,
  [PR #759](https://github.com/vitala89/Intentloom/pull/759).
- **Objective:** Extract Delegation contracts under
  Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Verified main `75239a48` (PR #758), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B12 merge. Stage A locked
  agent roles, capability flags, allowed paths and tools,
  budget defaults, profile definitions, requests and results,
  role filtering, Boolean coercion, optional capabilities,
  exact errors, precedence, serialization, and barrel
  2703/2883. Stage B moved delegation contracts to
  `delegation/delegation-profile.ts` (168/185) with named
  re-exports and barrel 2563/2726. Neutron stays.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 472/3919; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  permissive Boolean coercion, budget defaults, role filtering,
  and granted-role casts remain by design. Do not start B14.
- **Next first action:** Independent review of
  [PR #759](https://github.com/vitala89/Intentloom/pull/759). Do
  not merge or start B14.

### 2026-12-20, P2.B12 agent session extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Composer).
- **Branch / PR:** `refactor/protocol-agent-session`,
  [PR #758](https://github.com/vitala89/Intentloom/pull/758).
- **Objective:** Extract Agent Session contracts under
  Owner-authorized Revision 4
  ([PR #727](https://github.com/vitala89/Intentloom/pull/727)).
- **Completed:** Verified main `f70b8103` (PR #757), including
  Compatibility, CodeQL, Documentation, Desktop Rust, and the
  trusted evaluator. Reconciled B11 merge. Stage A locked
  session states, required fields, string arrays, trust and
  retention values, optional closedAt and metadata, nested
  export results, identity, serialization, errors, and barrel
  2784/2971. Stage B moved session contracts to
  `agent-session/agent-session-item.ts` (100/107) with named
  re-exports and barrel 2703/2883. Neutron stays.
- **Validation:** Characterization suites; `cyclesForRoot` both
  modes empty; `collectDependencyReport` zero protocol
  cycles/layers; `pnpm verify` 468/3911; `pnpm docs:build`.
  Full hosted CI belongs in the pull request.
- **Not completed / risks:** Owner merges only. Existing
  permissive trust and retention casts remain by design. Do
  not start B13.
- **Next first action:** Independent review of
  [PR #758](https://github.com/vitala89/Intentloom/pull/758). Do
  not merge or start B13.
