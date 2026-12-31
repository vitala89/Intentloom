#### P1H.3 — skill catalog and proposals

[Packages stabilization index](README.md)

Design is merged as PR #601
(`6b387a34c221f967a15ef670d53bea9b76e40828`). The approved contract is
[`docs/designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md`](../../designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md).
P1H.3a catalog read is merged as PR #602
(`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b proposal store
and evaluation is merged as PR #603
(`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c skill mutation
and procedural memory is merged as PR #604
(`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully
implemented. A later proposed design for the checksum and
`targetState` residuals is
[Skill Mutation Plan Integrity](../../designs/skill-mutation-plan-integrity/SYSTEM_DESIGN.md).
P1H.4 design is merged as PR #605
(`6a9d0d26015caa857c19d0d22415904d832ad818`). P1H.4a finding store
and coverage is merged as PR #606
(`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b SARIF import is
merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented. P1I,
P1J, Undo U4, and Desktop Undo U5 have not started.

On `efce5db2b40d1f350df43d38b4b97d1ccd5c2736`, `index.ts` measures
6,093 effective lines and 6,448 physical lines. The family is lines
3464–4317 (777 effective, 854 physical): `parseSkillProgressive`,
`discoverSkills`, `getSkillAtLevel`, `createSkillProposal`,
`listSkillProposals`, `getSkillProposal`, `updateSkillProposalState`,
`rollbackSkill`, `evaluateSkillProposal`, `listSkillEvaluations`,
`getSkillEvaluation`, `validateSkillExtensionLock`,
`listProceduralMemorySummary`, `inspectProceduralMemory`,
`prepareSkillMutationPlan`, and `applySkillMutationPlan`. None of
those functions calls another `index.ts` function.
`rankProceduralMemory` stays in the barrel because it also calls
`getSemanticRankingConfig`.

The proposed modules, all under `packages/application/src/skills/`
and all estimated under 250 effective lines, are
`skill-progressive-parse.ts`, `skill-discovery.ts`,
`skill-proposal-store.ts`, `skill-evaluation.ts`,
`skill-mutation.ts`, and `skill-procedural-memory.ts`. There is no
`skills/index.ts` and no new package export-map key. No new module
imports `index.ts`. A simulated splice of the move, before Prettier,
measures `index.ts` at 5,342 effective lines and 5,621 physical
lines.

Import-only components stay two of size 3. Re-export components stay
sizes 4, 29, and 3, with the membership locked by
`tests/application-inception-cycle.test.ts`. The new files must stay
outside every component, together with `host-file-system.ts`, the
P1H.1 memory modules, and `agent-session/agent-session.ts`.

Skill proposal approval stays the `approvalEvidence` string on
`updateSkillProposalState`. It is not Approved Apply and it is not
sandbox evaluation. The design records the current trust fallback,
unused `catalogRoot`, checksum, and rollback behavior as shortcomings
to preserve. The approved implementation order is catalog read, then
proposal store and evaluation, then mutation and the procedural-memory
read model.

##### P1H.3a — catalog read

Implemented from the merged design, section 19 step 1, and merged as
PR #602 (`460b81efd1e81f5b24a22e11d3af4680c8f28aad`).
`parseSkillProgressive` moved to
`packages/application/src/skills/skill-progressive-parse.ts`.
`discoverSkills` and `getSkillAtLevel` moved to
`packages/application/src/skills/skill-discovery.ts`. Discovery
imports the parser directly. `index.ts` re-exports the three names
and no longer imports `skill-markdown.ts`. Neutron
`neutron-context-collectors.ts` imports `discoverSkills` from the
discovery module and still imports `getBoundedProjectContext` and
`FileSystem` from the barrel. No `skills/index.ts` was added. The
package export map is unchanged. `rankProceduralMemory` and the other
thirteen family operations stay in `index.ts`.

On this change, `index.ts` measures 5,795 effective lines and 6,119
physical lines, down 298 effective and 329 physical from 6,093 and
6,448. The design estimate was 5,798 and 6,122. The parser module
measures 132 effective and 144 physical lines, matching its estimate.
The discovery module measures 187 effective and 208 physical lines,
one line above the 186 and 207 estimate. Both new files stay under
the 250-line preference and the 400 / 700 hard limits.
`quality-exceptions.json` is unchanged, and the grandfathered
`index.ts` ceiling is not raised.

`parseSkillProgressive` remains 124 effective lines and
`discoverSkills` remains 145. Both exceed the 80-line function hard
limit. `scripts/production-file-metrics.mjs` checks file size only, so
the move passes that check. The merged design, sections 2, 8, and 22,
keeps both functions intact and records the debt here instead of
adding a `quality-exceptions.json` entry. Owner: Application
maintainers. Review trigger: the next behavior change to either
function.

Import-only components stay two, each size 3: Approved Apply and the
recorded Neutron mutation component. Re-export components stay sizes
4, 29, and 3, with the same membership. The new modules,
`host-file-system.ts`, `project-path.ts`, `skill-markdown.ts`, the
P1H.1 memory modules, and `agent-session/agent-session.ts` stay
outside every component. The locked cycle tests were not edited.

Public signatures, defaults, discovery filters, ignored `catalogRoot`,
`getSkillAtLevel` path precedence, and Neutron read-only assembly stay
as they were. Focused coverage is
`tests/skill-catalog-read-p1h3a.test.ts` plus the existing parser,
discovery, CLI skill, Neutron context, and cycle suites: 8 files, 61
tests passed. Existing assertions were not rewritten. Local
`pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 355 files /
3088 passed / 3 skipped, build, and `git diff --check`. The
implementation pull request is #602 and is merged as
`460b81efd1e81f5b24a22e11d3af4680c8f28aad`.

##### P1H.3b — proposal store and evaluation

Implemented from the merged design, section 19 step 2, on baseline
`460b81efd1e81f5b24a22e11d3af4680c8f28aad` (PR #602). This slice is
merged as `f116d199a0783870806e8c8660d90385c106f8e1`.

`createSkillProposal`, `listSkillProposals`, and `getSkillProposal`
moved to `packages/application/src/skills/skill-proposal-store.ts`.
`evaluateSkillProposal`, `listSkillEvaluations`, and
`getSkillEvaluation` moved to
`packages/application/src/skills/skill-evaluation.ts`. Evaluation
imports `getSkillProposal` from the store. The store does not import
evaluation or `index.ts`. `index.ts` re-exports all six names and
imports `getSkillProposal`, `listSkillProposals`, and
`listSkillEvaluations` as local values because
`updateSkillProposalState`, `rollbackSkill`, the procedural-memory
reads, mutation planning, and `rankProceduralMemory` still call them.
No `skills/index.ts` was added. The package export map is unchanged.
`updateSkillProposalState`, `rollbackSkill`,
`validateSkillExtensionLock`, `listProceduralMemorySummary`,
`inspectProceduralMemory`, `prepareSkillMutationPlan`,
`applySkillMutationPlan`, and `rankProceduralMemory` stay in
`index.ts` at the end of this slice. P1H.3c moves those operations.

On this change, `index.ts` measures 5,575 effective lines and 5,881
physical lines, down 220 effective and 238 physical from 5,795 and
6,119. The store module measures 115 effective and 123 physical
lines. The design estimate was 111 and 119. The evaluation module
measures 135 effective and 147 physical lines. The design estimate
was 132 and 144. Both new files stay under the 250-line preference
and the 400 / 700 hard limits. `quality-exceptions.json` is unchanged.

Import-only components stay two, each size 3: Approved Apply and the
recorded Neutron mutation component. Re-export components stay sizes
4, 29, and 3, with the same membership. The new modules,
`host-file-system.ts`, the P1H.3a parser and discovery modules, the
P1H.1 memory modules, and `agent-session/agent-session.ts` stay
outside every component. The locked cycle tests were not edited.

Proposal paths stay `.aif/memory/proposals/<id>.json`. Evaluation
paths stay `.aif/memory/evaluations/<id>.json`. Creation defaults,
caller-supplied initial state, overwrite, corrupt-record skipping,
list filters and ordering, the ignored `caseId`, the existing
security-pattern heuristics, provenance, and pretty JSON with a
trailing newline are unchanged. Approval still requires non-empty
`approvalEvidence` and an eligible evaluation unless
`bypassEvaluationGate` is set. Rollback behavior is unchanged.

Focused coverage is `tests/skill-proposal-evaluation-p1h3b.test.ts`
plus the existing proposal, evaluation, memory, rank, and cycle
suites: 11 files, 139 tests passed. Existing assertions were not
rewritten. Local `pnpm verify` passed: typecheck, oxlint, Prettier,
Vitest 356 files / 3096 passed / 3 skipped, build, and
`git diff --check`. The implementation pull request is #603
(https://github.com/vitala89/Intentloom/pull/603) and is merged as
`f116d199a0783870806e8c8660d90385c106f8e1`.

##### P1H.3c — mutation and procedural memory

Implemented from the merged design, section 19 step 3, on baseline
`f116d199a0783870806e8c8660d90385c106f8e1` (PR #603). This slice is
merged as PR #604
(`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.4 design is
merged as PR #605
(`6a9d0d26015caa857c19d0d22415904d832ad818`). P1H.4a is merged
as PR #606 (`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b is
merged as PR #607
(`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented.

`updateSkillProposalState`, `rollbackSkill`, `prepareSkillMutationPlan`,
and `applySkillMutationPlan` moved to
`packages/application/src/skills/skill-mutation.ts`.
`validateSkillExtensionLock`, `listProceduralMemorySummary`, and
`inspectProceduralMemory` moved to
`packages/application/src/skills/skill-procedural-memory.ts`. Mutation
imports the proposal store and the evaluation module. Procedural memory
imports those same two modules and does not import mutation. The store
does not import evaluation or mutation. Evaluation does not import
mutation. No file under `skills/` imports `index.ts`. `index.ts`
re-exports all sixteen skill names. It keeps value imports of
`listSkillProposals` and `listSkillEvaluations` because
`rankProceduralMemory` still calls them beside
`getSemanticRankingConfig`. No `skills/index.ts` was added. The package
export map is unchanged. `quality-exceptions.json` is unchanged.

On this change, `index.ts` measures 5,339 effective lines and 5,620
physical lines, down 236 effective and 261 physical from 5,575 and
5,881. The design's full-move estimate was 5,342 and 5,621. The
mutation module measures 181 effective and 197 physical lines. The
design estimate was 176 and 192. The procedural-memory module measures
87 effective and 96 physical lines. The design estimate was 84 and 93.
Both new files stay under the 250-line preference and the 400 / 700
hard limits.

Import-only components stay two, each size 3: Approved Apply and the
recorded Neutron mutation component. Re-export components stay sizes
4, 29, and 3, with the same membership. The six skill modules,
`host-file-system.ts`, the P1H.1 memory modules, and
`agent-session/agent-session.ts` stay outside every component. The
locked cycle tests were not edited.

Approval and activation still require non-empty `approvalEvidence` and
an eligible latest evaluation unless `bypassEvaluationGate` is set.
Rollback still sets `rolled-back` and does not restore a `SKILL.md`
file. `prepareSkillMutationPlan` stays read-only and still hashes
`planId:action:proposalId:targetState:evidence`. `applySkillMutationPlan`
still validates the plan, then changes proposal state, then writes
`.aif/memory/mutations/<planId>.json`. It still does not recompute the
checksum or require the target state to match the action. A mutation-log
write failure still leaves the updated proposal in place. The extension
lock probe, summary counts, default pass rate of 100, and inspection
issue messages are unchanged. `rankProceduralMemory` is unchanged.

Focused coverage is `tests/skill-mutation-p1h3c.test.ts` and
`tests/skill-procedural-memory-p1h3c.test.ts` plus the existing
proposal, evaluation, memory, rank, and cycle suites: 13 files, 150
tests passed. Existing assertions were not rewritten. Local
`pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 358 files /
3107 passed / 3 skipped, build, and `git diff --check`. The
implementation pull request is #604
(https://github.com/vitala89/Intentloom/pull/604) and is merged as
`911b229af00fcde54d8861af83a56e7e61df0902`.
