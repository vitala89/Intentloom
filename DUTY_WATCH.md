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

### 2026-12-11, Agent token tooling guide

- **Status:** complete for documentation and local verification.
- **Agent/tool:** Claude Code.
- **Branch / PR:** `docs/land-agent-token-tooling-guide`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fland-agent-token-tooling-guide).
  [PR #715](https://github.com/vitala89/Intentloom/pull/715) merged into the
  design branch instead of `main`; this branch lands the same commits.
- **Objective:** publish setup and removal steps for the tools the Project
  Owner approved in the [design](docs/designs/agent-token-tooling/SYSTEM_DESIGN.md).
- **Completed:** added the [guide](docs/guides/AGENT_TOKEN_TOOLING.md) for
  ccusage, Graphify, RTK, and the TokenEconomizer trial, with per-agent
  support and telemetry settings. Ignored project-scoped Graphify skill
  paths. Linked the guide from `AGENTS.md` and `docs/README.md`.
- **Validation:** see the linked pull request for `pnpm verify` results.
- **Not completed / risks:** no tool was installed or measured. Commands
  follow upstream documentation read on 2026-12-11.
- **Next first action:** after merge, record a ccusage baseline before
  installing RTK or TokenEconomizer, then follow the guide one tool at a time.

### 2026-12-11, Agent token tooling design

- **Status:** complete for design preparation and local verification.
- **Agent/tool:** Claude Code.
- **Branch / PR:** `docs/agent-token-tooling-design`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fagent-token-tooling-design).
- **Objective:** propose opt-in local tools that reduce agent token use while
  working on this repository, within the telemetry, hook, and install rules.
- **Completed:** checked repository and session tool state, read upstream
  documentation for nine candidates, and proposed keeping Graphify, adding
  RTK, a measured TokenEconomizer trial, optional context-mode, and offline
  ccusage. [System design](docs/designs/agent-token-tooling/SYSTEM_DESIGN.md).
  Corrected the AFS-7 line in `PROJECT_STATE.md`: PR #713 merged.
- **Validation:** see the linked pull request for `pnpm verify` results.
- **Not completed / risks:** the Project Owner approved the design on
  2026-12-11, deferring context-mode and dropping the check script. The
  design merged in [PR #714](https://github.com/vitala89/Intentloom/pull/714).
  No tool is installed. Savings figures are vendor-reported.
- **Next first action:** see the guide entry above.

### 2026-12-11, AFS-7 CLI source layout

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/cli-source-layout`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fcli-source-layout).
- **Objective:** implement the Project Owner-approved
  [CLI layout design](https://github.com/vitala89/Intentloom/pull/712),
  merged at `be4e3c05c0272abf68f1d814302e2cd6e250888d`.
- **Completed:** moved 70 files, extracted command parsers and workspace
  presentation, added import enforcement, and removed 65 CLI naming exceptions.
  The source root contains only `bin.ts`, `cli-entry.ts`, and `index.ts`.
- **Validation:** see the implementation pull request for the baseline and
  final process and AFS-4 characterization results, staged checks, and
  `pnpm verify`. All tracked snapshots match the baseline.
- **Not completed / risks:** independent review, hosted compatibility checks,
  and merge are pending.
- **Next first action:** review the rename commit, parser extractions, and
  boundary fixtures against the approved design.

### 2026-12-11, AFS-7 CLI source layout design

- **Status:** complete for design preparation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `docs/cli-source-layout`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fcli-source-layout).
- **Objective:** prepare the AFS-7 design and address review feedback in PR #712.
- **Completed:** rechecked the 94 source paths, 12 extraction rows, and 65
  naming exceptions against main. Proposed the collection-directory prefix
  rule, corrected seven target names, and clarified ownership and the
  two-commit migration.
  [System design](docs/designs/cli-source-layout/SYSTEM_DESIGN.md).
- **Validation:** see the linked pull request for staged and full verification.
  As of this watch, AFS-5 part 2 has merged and all five hosted workflows
  passed on its [reviewed head](https://github.com/vitala89/Intentloom/pull/711/checks).
- **Not completed / risks:** design approval and merge are pending.
- **Next first action:** review the naming amendment and commit sequence
  in PR #712. Implementation requires explicit Owner approval and merge.

### 2026-12-11, AFS-5 part 2 CLI import cycles

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/remove-cli-import-cycles`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fremove-cli-import-cycles).
- **Objective:** complete the owner-approved AFS-5 behavior-preserving
  import-cycle cleanup.
- **Completed:** moved CLI dispatch declarations and the existing extension
  filesystem declaration into their owning leaf modules. Removed four CLI
  exceptions and the application extension-update exception and updated the
  topology assertions that recorded it. The two
  remaining application exceptions retain their stabilization pointers.
- **Validation:** the same 17 focused test files passed before and after
  (246 passed, one skipped), including CLI process tests and all four AFS-4
  characterization suites. See the pull request for staged and full
  verification results.
- **Not completed / risks:** independent review and hosted checks are pending.
- **Next first action:** review the retained P1 and R4A exceptions and check
  the hosted verification on the linked pull request.

### 2026-12-11, AFS-5 part 1 platform import cycles

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/remove-platform-import-cycles`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Fremove-platform-import-cycles).
- **Objective:** complete the owner-approved AFS-5 part 1 behavior-preserving
  refactor in protocol, validator, and evidence provider.
- **Completed:** extracted shared declarations to their owning contract modules,
  routed internal imports directly, moved the validator scenario re-export to
  the root, and removed eight cycle exceptions. Git also confirmed AFS-4c
  merged in PR #709, which is now recorded in Project State.
- **Validation:** 180 characterization tests passed before and after. The
  exported-name diff is empty for TypeScript declarations and runtime exports
  across all 19 entry points. The dependency checker found seven grandfathered
  cycles and zero layer violations. See the pull request for full verification.
- **Not completed / risks:** independent review and hosted checks are pending.
  The four CLI cycle exceptions remain for the rest of AFS-5.
- **Next first action:** review the imports, public export comparison, and
  hosted checks on the linked pull request.

### 2026-12-11, AFS-4c engineering quality CLI presentation

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/engineering-quality-cli-presentation`.
  [PR #709](https://github.com/vitala89/Intentloom/pull/709).
- **Objective:** implement the Project Owner-approved AFS-4c slice of the
  [application CLI presentation design](docs/designs/application-cli-presentation/SYSTEM_DESIGN.md).
- **Completed:** captured 126 output snapshots and two packed process cases
  against the baseline. Moved engineering quality and specialized-pack
  presentation into CLI, kept typed application contracts, and enabled the
  application terminal boundary check. Removed the final CLI forwarding
  filename exception. Retargeted the external apply import and narrowed the
  application root-barrel cycle from 23 to 18 modules. The residual contains
  no engineering quality module and still closes through approved apply,
  existing-project adoption, bounded execution, and harness modules.
- **Windows follow-up:** normalized the raw and JSON-escaped resolved fixture
  root in both captured channels. The engineering quality fixtures already
  emit stable paths. Both snapshot files retain their original bytes.
- **Validation:** snapshots and packed process cases passed before and after
  extraction. Staged checks and full `pnpm verify` passed (424 test files,
  3,572 passed, 3 skipped). The dependency check reported zero violations.
  New CLI source files range from 63 to 159 physical lines. Graphify was
  refreshed locally.
- **Windows follow-up validation:** both characterization files passed all 14
  tests without snapshot updates. A Windows drive-root simulation passed.
  Full `pnpm verify` passed again with 3,572 tests passed and three skipped.
  [Hosted Compatibility jobs](https://github.com/vitala89/Intentloom/pull/709/checks).
- **Not completed / risks:** independent review is pending.
- **Next first action:** review the packed output, terminal boundary fixtures,
  measured residual cycle, and Windows Compatibility results in the pull request.

### 2026-12-10, Agent team intelligence and memory roadmap

- **Status:** partial; documentation prepared, hosted validation pending.
- **Agent/tool:** ChatGPT.
- **Branch / PR:** `docs/agent-team-intelligence-memory`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Adocs%2Fagent-team-intelligence-memory).
- **Objective:** refine future controlled learning, handoffs, team review,
  and local memory/provider evaluation without changing active milestones.
- **Completed:** reviewed current memory store, Graphify reference adapter
  and roadmap; documented optional external episodic and graph providers,
  SQLite FTS5 index candidate, scope, evaluation and approval boundaries.
- **Validation:** documentation anchors and watch rotation checked during
  preparation. Local pnpm checks not run; see pull request for hosted checks.
- **Not completed / risks:** no runtime, installation, storage migration or
  implementation approval. Upstream compatibility and benchmark unverified.
- **Next first action:** review the documentation PR and hosted checks;
  retain the active stabilization sequence.

### 2026-12-10, AFS-4b workspace CLI presentation

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/workspace-cli-presentation`,
  [PR #706](https://github.com/vitala89/Intentloom/pull/706).
- **Objective:** implement the Project Owner-approved AFS-4b slice of the
  [application CLI presentation design](docs/designs/application-cli-presentation/SYSTEM_DESIGN.md).
- **Completed:** captured both output channels and exit codes before moving
  the four command adapters and text renderers. Kept typed operations and
  view model builders in application for CLI and daemon consumers. Removed
  filename exceptions and reduced the application root cycle from 25 to 23
  modules. Recorded the AFS-4a merge. The approved extraction and
  characterization commits retain their original SHAs.
- **Validation:** all 80 snapshots passed on the baseline and after the
  extraction. Staged checks, daemon and packed CLI tests, and full
  `pnpm verify` passed. The full suite ran 421 files with 3,529 passing
  tests and three skips.
- **Not completed / risks:** AFS-4b passed review. Hosted checks on the
  revised head and merge are pending.
- **Next first action:** confirm the hosted checks for PR #706.

### 2026-12-10, AFS-4a foundation and inception CLI presentation

- **Status:** complete for implementation and local verification.
- **Agent/tool:** Codex.
- **Branch / PR:** `refactor/foundation-inception-presentation`.
  [Pull request for this branch](https://github.com/vitala89/Intentloom/pulls?q=is%3Apr+head%3Arefactor%2Ffoundation-inception-presentation).
- **Objective:** implement AFS-4a of the
  [approved design](docs/designs/application-cli-presentation/SYSTEM_DESIGN.md),
  merged in PR #704 at `91980ef` and authorized by the Project Owner.
- **Completed:** committed CLI output characterization on the original code,
  then moved the foundation and inception adapters and terminal renderers.
  The CLI consumes the existing typed operations and keeps the legacy output.
  Removed the three filename exceptions. The oldest watch entry rotated unchanged.
- **Validation:** staged checks, the baseline and post-move byte comparisons,
  packed binary checks, dependency and cycle checks, and full `pnpm verify`
  passed locally. The pull request records the verification results.
- **Not completed / risks:** pull request review and hosted checks are pending.
- **Next first action:** review the characterization commit before the
  extraction commit and confirm the hosted checks on this pull request.
