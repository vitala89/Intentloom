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

### 2026-12-28, P3.S1 validator public package subpaths

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `feat/validator-public-package-subpaths`,
  [PR #795](https://github.com/vitala89/Intentloom/pull/795).
- **Objective:** Publish the approved 22-key validator export
  map after Verify Main on `8ecb24f3`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #794. Kept the original ten export keys and
  targets. Added only the twelve approved Neutron mutation
  subpaths. Root export names stayed 229. Private helpers
  and extracted artifact-validation modules stay unpublished.
- **Validation:** characterization, topology, and workspace
  alias tests passed. All 22 subpaths resolved to their
  public symbols. Unpublished helpers were rejected.
  `cyclesForRoot` both modes empty; `pnpm deps:check`
  passed. `pnpm verify` 526/4103 passed, 3 skipped;
  `pnpm docs:build`; `git diff --check`. Export keys
  went from 10 to 22. Root names stayed 229.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start R1 or R2. Consumer imports
  stay on relative paths until those slices.
- **Next first action:** Independent review of
  [PR #795](https://github.com/vitala89/Intentloom/pull/795).
  Do not merge or start R1 or R2.

### 2026-12-28, P3.B3 validator diagnostics extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-artifact-diagnostics`,
  [PR #794](https://github.com/vitala89/Intentloom/pull/794).
- **Objective:** Extract remaining barrel diagnostics and the
  capability-grant check after Verify Main on `cfa0cfaa`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #793. Stage A locked diagnostic codes,
  messages, paths, result shapes, and order. Stage B moved
  those functions into `artifact-validation-diagnostics.ts`
  and turned `index.ts` into a re-export barrel at 29/29.
  The 229-name root export set stays. `validateSkillSet`
  still takes the injected validator.
- **Validation:** focused characterization, capability-grant,
  security, and topology tests passed; `cyclesForRoot` both
  modes empty; `pnpm verify` 526/4102 passed, 3 skipped;
  `pnpm verify:staged`; `pnpm docs:build`; `git diff --check`.
  Diagnostics leaf is 218/231. Largest function is
  `validateExtensionCapabilityGrant` at 52 physical lines.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start S1. Malformed percent-encoding
  such as `references/%zz.md` stays accepted and is a
  separate security follow-up.
- **Next first action:** Independent review of
  [PR #794](https://github.com/vitala89/Intentloom/pull/794).
  Do not merge or start S1.

### 2026-12-28, P3.B2 validator factory and semantic extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-factory-semantic-extraction`,
  [PR #793](https://github.com/vitala89/Intentloom/pull/793).
- **Objective:** Extract `createArtifactValidator` and the
  nine named semantic checks after Verify Main on `c0732f0f`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #792. Stage A locked accepted documents,
  semantic codes, messages, field paths, order, policy,
  lifecycle, and fail-closed skill references. Stage B
  extracted the factory and semantic modules and kept the
  229-name root re-export. Barrel went from 613/629 to
  235/250. The barrel quality exception is removed.
- **Validation:** focused characterization, semantic,
  parser, skill, topology, and quality-baseline tests
  passed; `cyclesForRoot` both modes empty; `pnpm verify`
  523/4088 passed, 3 skipped; `pnpm verify:staged`;
  `pnpm docs:build`; `git diff --check`. Factory 117/120.
  Semantic leaf 345/355. `validateArtifact` is 76 lines.
- **Not completed / risks:** Independent review and Owner
  merge pending. Do not start B3. Diagnostics remain on
  the barrel until B3.
- **Next first action:** Independent review of
  [PR #793](https://github.com/vitala89/Intentloom/pull/793).
  Do not merge or start B3.

### 2026-12-28, P3.B1 validator schema-catalog extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-schema-catalog-extraction`,
  [PR #792](https://github.com/vitala89/Intentloom/pull/792).
- **Objective:** Extract schema-catalog load, `SchemaCatalogError`,
  and structural mapping after Verify Main on `beb0ff56`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and Desktop Rust on `main`. Governance
  passed on PR #791. Stage A locked catalog codes, messages,
  filenames, precedence, Ajv mapping, pointer escaping, and
  unused `schema-catalog-missing`. Stage B extracted
  `artifact-validation-schema-catalog.ts` and kept the root
  re-export. Barrel went from 711/730 to 613/629. The
  characterization test now reads the quality baseline.
- **Validation:** focused characterization, schema, parser,
  topology, and quality-baseline tests passed;
  `cyclesForRoot` both modes empty; `pnpm verify` 520/4081
  passed, 3 skipped; `pnpm verify:staged`; `pnpm docs:build`;
  `git diff --check`. Catalog leaf is 117/122.
- **Not completed / risks:** Independent review and Owner merge
  pending. Do not start B2. Barrel remains over 400/700.
  `createArtifactValidator` remains over 80 lines until B2.
- **Next first action:** Independent review of
  [PR #792](https://github.com/vitala89/Intentloom/pull/792).
  Do not merge or start B2.

### 2026-12-28, P3.B0 validator barrel extraction

- **Status:** partial. Implementation on branch; independent
  review pending. No merge from this agent.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `refactor/validator-barrel-extraction`,
  [PR #791](https://github.com/vitala89/Intentloom/pull/791).
- **Objective:** Extract parse helpers, issue helpers, and
  `markdown-links.ts` from the validator barrel after Verify
  Main on `65b65216`.
- **Completed:** Confirmed CodeQL, Ubuntu Node 22,
  Documentation, and local `pnpm verify` on `main`. Desktop
  Rust did not start on the docs-only design merge. Stage A
  locked the 229-name barrel, parser codes, messages, and
  precedence. Stage B extracted the three modules, passed
  `schemaId` into `invalidResult`, and retargeted the markdown
  test import. Barrel went from 787/815 to 711/730.
- **Validation:** focused characterization, parser, markdown,
  and topology tests passed; `cyclesForRoot` both modes empty;
  `pnpm verify` 518/4074 passed, 3 skipped; `pnpm verify:staged`;
  `pnpm docs:build`; `git diff --check`.
- **Not completed / risks:** Independent review and Owner merge
  pending. Do not start B1. Barrel remains over 400/700.
- **Next first action:** Independent review of
  [PR #791](https://github.com/vitala89/Intentloom/pull/791).
  Do not merge or start B1.

### 2026-12-28, P3A validator design revision

- **Status:** partial. Design revision on branch; independent
  review pending. No merge from this agent. No P3
  implementation.
- **Agent/tool:** Cursor (Grok Build).
- **Branch / PR:** `docs/p3-validator-stabilization-design`,
  [PR #790](https://github.com/vitala89/Intentloom/pull/790).
- **Objective:** Revise the P3 design for the four private
  helper imports, markdown-link tests, and B0–B3 ownership.
- **Completed:** Live imports show `isObject` on the root and
  `./engineering-assessment`, and show `nonEmpty`,
  `finiteInt`, and `oneOf` unpublished. R1 copies those three
  bodies into `neutron-tool-invocation-parse.ts`. B0 keeps
  the fourteen markdown-link cases and both ReDoS checks.
  B0–B3 name files, symbols, edges, forecasts, and fixtures.
  No extracted leaf imports the barrel. P2 evidence still
  records the cancelled macOS SEA job as not passed.
- **Validation:** helper identity and rejection messages
  checked; missing schema throws `schema-catalog-invalid`;
  `pnpm docs:build`; `pnpm verify` 516/4068 passed, 3 skipped
  after two timeout flakes passed on isolated rerun.
- **Not completed / risks:** Independent review and Owner
  approval pending. Do not implement P3.
- **Next first action:** Independent architectural review
  of [PR #790](https://github.com/vitala89/Intentloom/pull/790).
  Do not merge or start B0.
