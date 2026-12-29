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

### 2026-12-29, P3 gate Approved Apply planDigest residual

- **Status:** partial. Documentation update on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/p3-validator-final-audit`,
  [PR #803](https://github.com/vitala89/Intentloom/pull/803).
- **Objective:** Record the PR #802 Approved Apply `planDigest`
  residual in validator stabilization section 15.4, and distinguish
  validator-level checks from downstream digest enforcement.
- **Completed:** Rechecked current production sources that still
  match `72366ccd`. Generic Approved Apply validators require only
  a non-empty `planDigest`. Neutron proposal validation then
  requires `sha256:<64 lowercase hex>`. Neutron approval and apply
  recompute a content-bound digest. No production code changed.
  The residual is recorded as a follow-up, not a verified
  vulnerability. Evidence is
  [section 15.4](docs/designs/validator-stabilization/SYSTEM_DESIGN.md#154-security-follow-ups).
- **Validation:** focused Approved Apply and Neutron digest tests
  passed, 63 tests in 7 files. `pnpm docs:build` and
  documentation-boundaries passed. `pnpm verify` 527/4112 passed,
  3 skipped; `git diff --check`.
- **Not completed / risks:** Independent review and Owner merge
  pending. Production digest behavior is unchanged. Do not start P4.
- **Next first action:** Independent review of
  [PR #803](https://github.com/vitala89/Intentloom/pull/803).
  Do not merge or start P4.

### 2026-12-29, P3 final gate validator audit

- **Status:** partial. Audit recorded on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/p3-validator-final-audit`,
  [PR #803](https://github.com/vitala89/Intentloom/pull/803).
- **Objective:** Audit VR-01 through VR-09 on merged `main`
  `72366ccd` after PR #802, and record the P3 gate.
- **Completed:** Confirmed PR #802 merged as `72366ccd`
  and Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Remeasured barrel
  29 / 29, four section 4 root files, 229 names, 22 export
  keys, zero validator loose-file and barrel quality
  exceptions, frozen Neutron R4C, zero validator cycles
  and layer violations, and no remaining external relative
  import into a public validator module. Evidence is
  [section 15](docs/designs/validator-stabilization/SYSTEM_DESIGN.md#15-p3-gate--final-stabilization-audit).
- **Validation:** focused characterization, topology,
  parser-security, and markdown-link tests passed.
  `pnpm verify` 527/4112 passed, 3 skipped; `pnpm docs:build`
  and `git diff --check` passed. Automatic Compatibility
  did not start and is not treated as passed.
- **Not completed / risks:** Independent review and Owner
  merge pending. Residuals and the `%zz.md` follow-up stay
  in section 15. Do not start P4.
- **Next first action:** Independent review of
  [PR #803](https://github.com/vitala89/Intentloom/pull/803).
  Do not merge or start P4.

### 2026-12-29, P3.L5 singleton module layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-singleton-layout`,
  [PR #802](https://github.com/vitala89/Intentloom/pull/802).
- **Objective:** Move the six remaining singleton root
  modules and drop every validator `loose-file` row after
  Verify Main on `3b57cfb2`.
- **Completed:** Confirmed PR #801 merged as `3b57cfb2`
  and Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Stage A recorded the
  six root modules and their edges. Stage B used
  `git mv`, retargeted those edges, and removed all ten
  remaining validator `loose-file` rows. Root TypeScript
  files besides `index.ts` went from 10 to 4. Root names
  stayed 229. Export keys stayed 22. Barrel is 29 / 29.
- **Validation:** typecheck; task-routing,
  knowledge-provider, curated-catalog, graph-provider,
  nx-graph, approved-apply, Neutron mutation,
  export-surface, topology, parser-security, and
  markdown-link tests passed. `cyclesForRoot` both modes
  empty; dependency check passed. `pnpm verify` 527/4112
  passed, 3 skipped; `pnpm docs:build`,
  `pnpm verify:staged`, and `git diff --check` passed.
- **Not completed / risks:** Independent review and Owner
  merge pending. P3 is not complete. Do not start P4.
- **Next first action:** Independent review of
  [PR #802](https://github.com/vitala89/Intentloom/pull/802).
  Do not merge or start P4.

### 2026-12-29, P3.L4 extension module layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-extension-layout`,
  [PR #801](https://github.com/vitala89/Intentloom/pull/801).
- **Objective:** Move the eight extension modules into
  `extension/` after Verify Main on `487bcfa0`.
- **Completed:** Confirmed PR #800 merged as `487bcfa0`
  and Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Stage A recorded the
  eight root modules and their edges. Stage B used
  `git mv`, retargeted those edges, and removed the eight
  corresponding `loose-file` rows. Root TypeScript files
  besides `index.ts` went from 18 to 10. Root names
  stayed 229. Export keys stayed 22.
- **Validation:** typecheck; extension, sandbox, update,
  external-skill-import, export-surface, topology,
  parser-security, and markdown-link tests passed.
  `cyclesForRoot` both modes empty; `pnpm deps:check`
  passed. `pnpm verify`, `pnpm docs:build`,
  `pnpm verify:staged`, and `git diff --check` passed.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start L5.
- **Next first action:** Independent review of
  [PR #801](https://github.com/vitala89/Intentloom/pull/801).
  Do not merge or start L5.

### 2026-12-29, P3.L3 harness module layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `cursor/validator-harness-layout-8008`,
  [PR #800](https://github.com/vitala89/Intentloom/pull/800).
- **Objective:** Move the six harness modules into
  `harness/` after Verify Main on `bc614c90`.
- **Completed:** Confirmed PR #799 merged as `bc614c90`
  and Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Stage A recorded the
  six root modules and their edges. Stage B used
  `git mv`, retargeted those edges, and removed the six
  corresponding `loose-file` rows. Root TypeScript files
  besides `index.ts` went from 24 to 18. Root names
  stayed 229. Export keys stayed 22.
- **Validation:** typecheck; harness, foundation,
  export-surface, topology, parser-security, and
  markdown-link tests passed. `cyclesForRoot` both modes
  empty; `pnpm deps:check` passed. `pnpm verify`,
  `pnpm docs:build`, `pnpm verify:staged`, and
  `git diff --check` passed.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start L4.
- **Next first action:** Independent review of
  [PR #800](https://github.com/vitala89/Intentloom/pull/800).
  Do not merge or start L4.

### 2026-12-29, P3.L2 inception module layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/p3-l1-merge-handoff`,
  [PR #799](https://github.com/vitala89/Intentloom/pull/799).
- **Objective:** Move the four inception modules into
  `inception/` after Verify Main on `20f3f4bd`.
- **Completed:** Confirmed PR #798 merged as `20f3f4bd`
  and Verify Main succeeded for CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust. Stage A recorded the
  four root modules and their edges. Stage B used
  `git mv`, retargeted those edges, and removed the four
  corresponding `loose-file` rows. Root TypeScript files
  besides `index.ts` went from 28 to 24. Root names
  stayed 229. Export keys stayed 22.
- **Validation:** typecheck; inception, foundation,
  export-surface, topology, parser-security, and
  markdown-link tests passed. `cyclesForRoot` both modes
  empty; `pnpm deps:check` passed. `pnpm verify`,
  `pnpm docs:build`, `pnpm verify:staged`, and
  `git diff --check` passed.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start L3.
- **Next first action:** Independent review of
  [PR #799](https://github.com/vitala89/Intentloom/pull/799).
  Do not merge or start L3.

### 2026-12-29, P3.L1 foundation layout merged

- **Status:** complete. Owner merged
  [PR #798](https://github.com/vitala89/Intentloom/pull/798)
  as `20f3f4bd`. This agent did not merge.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/p3-l1-merge-handoff`.
- **Objective:** Record the L1 merge and Verify Main on
  `main` at `20f3f4bd`. Do not start L2.
- **Completed:** Confirmed the merge and that the twelve
  foundation and related contract modules are in their
  section 4 directories on `main`. Root TypeScript files
  besides `index.ts` remain 28. Root names stay 229.
  Export keys stay 22.
- **Validation:** Verify Main on `20f3f4bd` succeeded for
  CodeQL, Ubuntu Node 22, Documentation, and Desktop
  Rust. Automatic Compatibility did not start. Desktop
  SEA macOS on the L1 pull request cancelled with
  `runner_id` 0 and is not treated as passed.
- **Not completed / risks:** L2 is not started. Do not
  start L2 until the Owner authorizes it.
- **Next first action:** Wait for Owner authorization of
  P3.L2. Do not start L2 from this handoff.

### 2026-12-29, P3.L1 foundation module layout

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-foundation-layout`,
  [PR #798](https://github.com/vitala89/Intentloom/pull/798).
- **Objective:** Move the twelve foundation and related
  contract modules into section 4 directories after
  Verify Main on `c04b2117`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22, and
  Documentation on `main`. Governance passed on PR #797.
  Desktop Rust did not run on that SHA. After review,
  Stage A was reproduced on `c04b2117` and committed
  before the production move. It recorded 12 root
  modules, one incoming re-export from `inception.ts`,
  and the internal foundation edges. Stage B used
  `git mv`, retargeted those edges, and removed the
  twelve corresponding `loose-file` rows. Root
  TypeScript files besides `index.ts` went from 40 to 28. Root names stayed 229. Export keys stayed 22.
- **Validation:** typecheck; contract, export-surface,
  topology, and dependency tests passed. `cyclesForRoot`
  both modes empty; `pnpm deps:check` passed.
  `pnpm verify` 527/4112 passed, 3 skipped;
  `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start L2.
- **Next first action:** Independent review of
  [PR #798](https://github.com/vitala89/Intentloom/pull/798).
  Do not merge or start L2.

### 2026-12-28, P3.R2 test import retargeting

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/test-import-retargeting`,
  [PR #797](https://github.com/vitala89/Intentloom/pull/797).
- **Objective:** Retarget test relative validator imports to
  approved package subpaths after Verify Main on `b73a5fc6`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #796. Stage A inventoried 71 live relative
  sites in 49 files to 13 targets and ran `pnpm typecheck`.
  Markdown-link tests stayed executable: 14 equivalence
  cases and both ReDoS checks. Stage B retargeted 70 public
  sites. Root imports use `@intentloom/validator`.
  Checker-execution uses
  `@intentloom/validator/engineering-quality`. The private
  `markdown-links` import stays. Live relative imports went
  from 71 to 1. Root names stayed 229. Export keys stayed 22.
- **Validation:** affected tests 53/488 passed; markdown
  16 passed; export-surface, topology, and dependency tests
  passed. `cyclesForRoot` both modes empty; `pnpm deps:check`
  passed. `pnpm verify` 527/4112 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start L1.
- **Next first action:** Independent review of
  [PR #797](https://github.com/vitala89/Intentloom/pull/797).
  Do not merge or start L1.

### 2026-12-28, P3.R1 application import retargeting

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/application-import-retargeting`,
  [PR #796](https://github.com/vitala89/Intentloom/pull/796).
- **Objective:** Retarget Application relative validator
  imports and replace the four private helper imports after
  Verify Main on `8ab315cc`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #795. Stage A inventoried 73 relative sites
  in 51 files and locked invocation parse messages,
  precedence, whitespace-only strings, timeoutMs 0, and
  fail-closed router behavior. Stage B retargeted those
  imports to approved package subpaths. `isObject` now
  comes from `@intentloom/validator/engineering-assessment`.
  `nonEmpty`, `finiteInt`, and `oneOf` are private copies
  in `neutron-tool-invocation-parse.ts`. Application
  relative imports into validator `src` went from 73 to 0.
  Root names stayed 229. Export keys stayed 22. Test
  consumers stay on relative paths.
- **Validation:** characterization, router, authorization,
  topology, and export-surface tests passed.
  `cyclesForRoot` both modes empty; `pnpm deps:check`
  passed. `pnpm verify` 527/4112 passed, 3 skipped;
  `pnpm docs:build`; `pnpm verify:staged`;
  `git diff --check`.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start R2.
- **Next first action:** Independent review of
  [PR #796](https://github.com/vitala89/Intentloom/pull/796).
  Do not merge or start R2.
