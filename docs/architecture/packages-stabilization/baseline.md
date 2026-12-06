## 1. Baseline

[Packages stabilization index](README.md)

| Item                                  | Value                                                                       |
| ------------------------------------- | --------------------------------------------------------------------------- |
| Starting `main`                       | `f0b19c885d2aa95b041a4582e5218d2f3539f525`                                  |
| Commit subject                        | `refactor(repo): finalize architecture and documentation boundaries (#556)` |
| Prior program                         | Desktop R1–R3 and Backend R4A–R4D are merged. PR #556 is that commit.       |
| This increment                        | P1A documentation. No production source edits.                              |
| Application sources                   | 363 TypeScript files under `packages/application/src/`                      |
| Files directly under `src/`           | 153                                                                         |
| Application effective / physical SLOC | 47,292 / 50,555                                                             |

`DUTY_WATCH.md` and `PROJECT_STATE.md` previously described R4D as unmerged and
named Undo U4 as the next increment. Git is the source of truth: R4D is
merged. This plan is the next maintainer-authorized architecture program. U4
and U5 stay unauthorized.

### How the numbers were measured

- Effective and physical lines use `measureProductionSource` in
  `scripts/production-file-metrics.mjs`, the same counter as the production
  file budget.
- Static imports and `export … from` clauses were read with the TypeScript 7
  scanner. Relative `.js` specifiers were resolved to existing `.ts` files.
- File cycles are strongly connected components of that resolved graph
  (Tarjan). A component is reported when it has more than one file, or a
  self-import.
- `index.ts` declarations are the column-0 functions, classes, types,
  interfaces, and consts. That scan matches the 145 `function` keywords in the
  file.
- Consumer counts are static `from "…"` imports in `packages/`, `apps/`,
  `tests/`, and `scripts/`.
- This is not a type-checker call graph. Template strings inside
  `inception-workspace-scaffold-files.ts` contain example `import` text
  (`vitest`, scaffold package names). Those five tokens are scaffold text, not
  package dependencies, and are excluded from the dependency totals.

## 2. Canonical constraints

These documents govern the program. This plan links them. It does not restate
them as a second handbook.

| Concern                                       | Document                                                                               |
| --------------------------------------------- | -------------------------------------------------------------------------------------- |
| Structure and dependency direction            | [ARCHITECTURE.md](../ARCHITECTURE.md)                                                  |
| Domain language and context candidates        | [DOMAIN_MODELING.md](../../governance/DOMAIN_MODELING.md)                              |
| Boundaries and safety                         | [ENGINEERING_PRINCIPLES.md](../../governance/ENGINEERING_PRINCIPLES.md)                |
| File and function budgets                     | [CODE_QUALITY_STANDARDS.md](../../governance/CODE_QUALITY_STANDARDS.md)                |
| Agent planning and handoff                    | [AI_AGENT_WORKFLOW.md](../../governance/AI_AGENT_WORKFLOW.md)                          |
| Documentation index                           | [docs/README.md](../../README.md)                                                      |
| Private application boundary                  | [ADR-0007](../../decisions/ADR-0007-private-application-operation-boundary.md)         |
| Versioned local protocol                      | [ADR-0008](../../decisions/ADR-0008-versioned-local-protocol.md)                       |
| Daemon lifecycle                              | [ADR-0009](../../decisions/ADR-0009-local-daemon-security-and-lifecycle.md)            |
| Non-destructive adoption                      | [ADR-0003](../../decisions/ADR-0003-non-destructive-project-adoption.md)               |
| Approved Apply                                | [ADR-0053](../../decisions/ADR-0053-approved-apply-transaction-engine.md)              |
| Publishing model (no public programmatic API) | [ADR-0006](../../decisions/ADR-0006-package-publishing-model.md)                       |
| Neutron application layout and cycle rules    | [ARCHITECTURE.md](../ARCHITECTURE.md) and `tests/application-neutron-topology.test.ts` |

### Dependency direction

From [ARCHITECTURE.md](../ARCHITECTURE.md):

```text
Presentation and process adapters (CLI, TUI, MCP, daemon)
        ↓
application use cases
        ↓
core / validator / protocol / adapters / evidence packages

Desktop → protocol → authenticated daemon → application use cases
```

`@intentloom/application` depends on `@intentloom/core`,
`@intentloom/validator`, `@intentloom/protocol`, `@intentloom/adapters`,
`@intentloom/evidence-analysis`, `@intentloom/evidence-checker`,
`@intentloom/evidence-git`, and `yaml`. Protocol and core do not depend on
application. Desktop does not depend on application. Application does not
depend on CLI, daemon, MCP, or Desktop.

ADR-0007 names core, validator, and adapters as the original application
dependencies and forbids a dependency on CLI or process globals. The later
protocol and evidence dependencies are the current architecture in
[ARCHITECTURE.md](../ARCHITECTURE.md). They are existing structure, not a new
violation. ADR-0007 still owns the rule that application stays a private
use-case package and does not take over argument parsing, process exit
mapping, or a broad new I/O framework.

### Budgets that apply to later slices

From [CODE_QUALITY_STANDARDS.md](../../governance/CODE_QUALITY_STANDARDS.md):

- Prefer production files at or below 250 effective lines.
- Review above 300 effective lines.
- New files stay at or below 400 effective lines and 700 physical lines.
- Prefer functions at or below 40 lines. Hard review threshold is 80 lines.
- Do not grow an oversized file. `index.ts` is grandfathered. Its recorded
  ceiling in `docs/governance/quality-exceptions.json` is 6,764 effective and
  7,151 physical lines. Current size is under that ceiling (section 4).
- A structural slice must not mix in a behavior change.

### Bounded contexts already named

[DOMAIN_MODELING.md](../../governance/DOMAIN_MODELING.md) lists context
candidates: Project Adoption, Engineering Intent and Catalog,
Synchronization, Project Inspection and Evidence, Engineering Conformance
and Assessment, Agent Workspace, Agent Memory, Neutron Execution, Mutation
Governance, and Managed Extensions. A context is a vocabulary and invariant
boundary, not a folder. Promoting one, or changing transaction ownership or
dependency direction, needs an ADR. Moving files behind the existing barrel
does not by itself need an ADR.

Mutation invariants already fixed by that document and by
[ARCHITECTURE.md](../ARCHITECTURE.md) stay in force: a proposal is not
authorization; approval is not Apply; status is not authority to Apply or
Undo; verification is not Apply; user Undo is not internal rollback of a
failed Apply and does not rewrite Apply history.

### Decisions this plan does not make

These stay open until a maintainer confirms them. P1A does not guess.

1. Whether `*-cli.ts` modules, text renderers, and exit-code helpers that
   live in application move to the CLI. ADR-0007 assigns human rendering and
   exit codes to the CLI. The code currently keeps shared viewmodels in
   application so daemon, MCP, and CLI can share them. Moving them changes
   ownership. It is not part of the first slices.
2. Whether relative imports of `packages/protocol/src/**` and
   `packages/validator/src/**` become package subpath imports. That is P2 and
   P3. Doing it inside an application file move can create new barrels and
   cycles.
3. Whether the legacy Neutron subagent helpers at the bottom of `index.ts`
   remain public. They are a different module from `src/neutron/`. P1A does
   not delete or merge them.
4. Whether grandfathered size ceilings should be lowered to today's measured
   sizes. That is a gate change, not part of this documentation PR.
5. The folder names in section 10 are a proposed topology. They are not a
   required template.

## 3. Application inventory

363 TypeScript files. 153 sit directly in `packages/application/src/`. The
rest already live in `neutron/`, `engineering-quality/`, or
`engineering-assessment/`.

The rows below partition the 363 files. The two one-line barrels
`engineering-quality.ts` and `engineering-assessment.ts` are counted with
their directories. The other 151 direct children of `src/` are the root row.
153 files are direct children of `src/` in total.

| Area                                                       |   Files |  Effective |   Physical |
| ---------------------------------------------------------- | ------: | ---------: | ---------: |
| Other direct children of `src/`, including `index.ts`      |     151 |     22,099 |     23,641 |
| `engineering-quality/` plus `engineering-quality.ts`       |      55 |      7,093 |      7,586 |
| `engineering-assessment/` plus `engineering-assessment.ts` |      10 |        659 |        721 |
| `neutron/`                                                 |     147 |     17,441 |     18,607 |
| **Total**                                                  | **363** | **47,292** | **50,555** |

Neutron breakdown (R4A layout, unchanged by this plan):

| Neutron area             | Files | Effective | Physical |
| ------------------------ | ----: | --------: | -------: |
| root entrypoints         |     5 |       545 |      559 |
| `session/`               |    17 |     2,005 |    2,134 |
| `context/`               |     8 |       996 |    1,071 |
| `graph/`                 |     5 |       599 |      629 |
| `scheduler/`             |    21 |     2,566 |    2,742 |
| `scheduler/node/`        |     6 |       712 |      758 |
| `tools/`                 |     8 |     1,140 |    1,204 |
| `mutation/proposal/`     |     2 |       203 |      219 |
| `mutation/review/`       |     9 |       643 |      680 |
| `mutation/approval/`     |     6 |       617 |      671 |
| `mutation/apply/`        |    26 |     2,853 |    3,024 |
| `mutation/status/`       |     4 |       479 |      519 |
| `mutation/verification/` |    10 |       783 |      840 |
| `mutation/undo/`         |    20 |     3,300 |    3,557 |

Filename prefixes are a hypothesis. They are wrong often enough that slices
must follow imports, not the prefix. Corrections already visible:

- `apply-extension-update.ts` and `discover-and-apply-extension-update.ts`
  belong with extension lifecycle, not with project init/sync.
- `approved-apply-*.ts` and `project-root-mutation-lock.ts` are the shared
  mutation transaction and in-process lock. Adoption and Neutron both use
  them.
- `inception.ts` (279 effective) and `harness.ts` (11 effective) are barrels
  for those families, not leftovers.
- `cli-quality-entry.ts`, `curated-catalog-entry.ts`, `graph-provider-entry.ts`,
  `engineering-quality-entry.ts`, `quality-viewmodel-entry.ts`, and
  `nx-graph-entry.ts` are one-line engineering-quality barrels.
- `existing-project-w9.ts` and `foundation-flow.ts` are small re-export
  barrels with high fan-out. The fan-out is the barrel, not a large module.
- `generated-file-sync-declared.ts` is transaction/sync code. It participates
  in the Approved Apply cycle. It is not an isolated adoption helper.
- `project-profile-detection.ts` and `project-scan-exclusions.ts` are shared
  by inspection, adoption, and `nodeFileSystem`.

### Files above the preferred 250 effective-line target

Only `index.ts` exceeds the 400 effective / 700 physical hard ceiling.

| Effective | Physical | File                                                               |
| --------: | -------: | ------------------------------------------------------------------ |
|     6,746 |    7,131 | `index.ts`                                                         |
|       302 |      317 | `generated-file-sync-declared.ts`                                  |
|       292 |      314 | `foundation-blueprint.ts`                                          |
|       279 |      309 | `inception.ts`                                                     |
|       278 |      297 | `neutron/session/neutron-session-runtime.ts`                       |
|       270 |      302 | `neutron/mutation/undo/neutron-mutation-undo-snapshot-manifest.ts` |
|       269 |      289 | `neutron/mutation/undo/neutron-mutation-undo-preflight.ts`         |
|       269 |      276 | `inception-workspace-scaffold-files.ts`                            |
|       258 |      265 | `existing-project-adoption-apply.ts`                               |
|       257 |      268 | `neutron/tools/neutron-tool-authorization.ts`                      |
|       255 |      265 | `neutron/scheduler/neutron-scheduler-recovery.ts`                  |
|       254 |      264 | `neutron/mutation/apply/neutron-mutation-apply-validate.ts`        |
|       251 |      266 | `neutron/scheduler/neutron-scheduler-lease-store.ts`               |
|       251 |      261 | `neutron/neutron-n2-loop.ts`                                       |

Neutron files in that list stay put while R4A is frozen. The non-Neutron
files are later extraction candidates inside their own slices. Do not grow
them in passing.

The full per-file table is Appendix A.

## 4. `packages/application/src/index.ts`

| Metric             | Measured at this baseline | Grandfathered ceiling |
| ------------------ | ------------------------: | --------------------: |
| Physical lines     |                     7,131 |                 7,151 |
| Effective lines    |                     6,746 |                 6,764 |
| Blank lines        |                       384 |                       |
| Comment-only lines |                         1 |                       |

`wc -l` is 7,131, the same as the governance counter. An earlier observation
of 7,132 physical lines does not match this tree. The file is 20 physical
lines and 18 effective lines under the grandfathered ceiling. Later slices
must not raise either number. The ceiling itself stays as recorded until a
maintainer tightens the gate.

The file is the public compatibility barrel and the remaining use-case
implementation. Both jobs are in one module. That is the primary
decomposition target.

### Declarations

Column-0 scan:

| Kind       |                                            Exported |                         Internal |
| ---------- | --------------------------------------------------: | -------------------------------: |
| function   |                                                 106 |                               39 |
| class      | 2 (`ProjectRootError`, `ArtifactValidationFailure`) | 1 (`PostWriteValidationFailure`) |
| interface  |                                                  29 |                                4 |
| type alias |                                                  10 |                                2 |
| const      |                                1 (`nodeFileSystem`) |                                9 |

There are also 29 `export … from` clauses. They re-export task routing,
external skill import, harness adoption gate, Approved Apply gate and
engine, YAML `parse`/`stringify`, project scan exclusions, destination
collisions, declared-path sync, the inception family, harness, extension
inspection and adoption, knowledge provider, Graphify, engineering
assessment, and engineering quality. Those re-exports are the stable
surface. The bodies behind them already live in other files.

`packages/cli/src/index.ts` is `export * from "@intentloom/application"`.
Every root export is therefore part of the internal CLI facade used by
tests. The published `intentloom` package exports only `./package.json`
and the `intentloom` bin (ADR-0006). There is no supported external
programmatic import.

### Cohesive groups inside the file

Line ranges are column-0 declaration spans on this baseline. Public names
stay exported from `index.ts` after any move.

| Lines     | Group                                                 | Public operations                                                                                                                                                                                                                          | Implementation still in this file                                                                                               | I/O and sensitivity                                                                                                            |
| --------- | ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| 192–229   | Conformance summaries                                 | `evaluateProjectEngineeringConformance`, `summarizeProjectWorkflowVariants`, `summarizeProjectWorkflowDurations`, `summarizeProjectConformanceTrend`, `summarizeProjectWorkflowRepetitions`, `summarizeProjectWorkflowTransitionIntervals` | Thin wrappers over `@intentloom/evidence-analysis`                                                                              | No filesystem. Leaf. First slice.                                                                                              |
| 230–331   | Protocol memory, skill, security, and workspace types | Re-exported protocol types and a block of `validate*` functions                                                                                                                                                                            | No local logic                                                                                                                  | Types only.                                                                                                                    |
| 333–707   | Project operation contracts                           | `Change`, `Plan`, `DoctorPlan`, `TransactionResult`, `FileSystem`, `InitOptions`, `AdoptionProposal`, `SyncOptions`, and neighboring types; `doctorExitCode`                                                                               | Contract types plus module constants (`.aif` paths, adapter id)                                                                 | `doctorExitCode` is exit-code mapping that ADR-0007 assigns to the CLI. Leave it until a maintainer accepts an ownership move. |
| 511–557   | Root canonicalization and timeline                    | `ProjectRootError`, `assertCanonicalProjectRoot`, `timelineProject`                                                                                                                                                                        | Symlink rejection, then `@intentloom/evidence-git`                                                                              | Host filesystem through the `FileSystem` port. Security-sensitive.                                                             |
| 708–865   | Inspection and path containment                       | `inspectProject`; re-exports of destination collisions and declared-path sync                                                                                                                                                              | `secretLikePath`, `inside`, `projectRelativePaths`                                                                              | `inside` is the path-traversal check. `secretLikePath` drops secret-like paths from inspection. Do not change the checks.      |
| 866–1938  | Generated-file transaction                            | `synchronizeGeneratedFiles`, `ArtifactValidationFailure`                                                                                                                                                                                   | `collisionPlan`, `noncanonicalPathPlan`, `validateCommittedOwnershipState`, `plan`, `apply`, metadata and post-write validation | Filesystem writes, ownership, rollback inputs. Highest sensitivity.                                                            |
| 1939–2992 | Project lifecycle orchestration                       | `initProject`, `syncProject`, `diffProject`, `doctorProject`, `adoptProject`, `planFeature`                                                                                                                                                | `doctorProject` is 589 lines (2020–2608). `adoptProject` is 304 lines (2622–2925).                                              | Orchestration over the transaction group.                                                                                      |
| 2993–3109 | Host filesystem port                                  | `createMemoryFileSystem`, `nodeFileSystem`                                                                                                                                                                                                 | In-memory map and Node implementation: symlink skip, binary skip, depth 32, 10,000 file cap, scan exclusions                    | Direct `node:fs/promises`. Legitimate port. Second slice.                                                                      |
| 3111–3440 | Governance adoption apply                             | `planProjectAdoption`, `applyProjectAdoption`                                                                                                                                                                                              | Options types                                                                                                                   | Filesystem plus catalog adoption. Sensitive.                                                                                   |
| 3448–5101 | Skills, checkpoints, delegation, bounded context      | Skill proposal, evaluation, procedural memory, profiles, `delegateTaskRole`, `getBoundedProjectContext`, task pause/resume                                                                                                                 | Large parsers, including `parseSkillProgressive` (136 lines)                                                                    | Durable project files through `FileSystem`.                                                                                    |
| 5102–5452 | Persistent memory                                     | propose, accept, supersede, forget, import, export, search, render                                                                                                                                                                         | Path helpers and redaction                                                                                                      | Durable memory files.                                                                                                          |
| 5453–5625 | Agent session                                         | start, get, list, close, delete, export                                                                                                                                                                                                    | Session file layout                                                                                                             | Durable session files.                                                                                                         |
| 5626–6663 | Security operations                                   | SARIF import, coverage, local adapters, policy, baseline, sandbox evaluation, `runContinuousSecurityAudit`                                                                                                                                 | `runLocalSecurityAdapters` is 200 lines. `runContinuousSecurityAudit` is 215 lines.                                             | Security invariants. Strong tests before any move.                                                                             |
| 6664–6987 | Interactive workspace                                 | `getInteractiveWorkspaceState`, conversation and proposal review, `applyWorkspaceProposal`                                                                                                                                                 | Read model plus a mutating apply                                                                                                | `applyWorkspaceProposal` is a mutation path. Split the read model from apply only in a dedicated slice.                        |
| 6988–7131 | Legacy Neutron subagent and local sync                | `spawnNeutronSubagentTask`, `getNeutronSubagentTask`, `listNeutronSubagentTasks`, `syncLocalWorkspaceState`                                                                                                                                | Task records stored through `FileSystem`                                                                                        | Not the `src/neutron/` runtime. Do not merge the two.                                                                          |

### Functions whose span exceeds 80 lines

These spans are declaration-to-next-declaration, so they include the body.
They are the functions that most need a later cohesive split. P1A does not
split them.

| Span | Lines     | Name                                                                                                                                                   |
| ---: | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
|  589 | 2020–2608 | `doctorProject`                                                                                                                                        |
|  304 | 2622–2925 | `adoptProject`                                                                                                                                         |
|  258 | 1135–1392 | `validateCommittedOwnershipState`                                                                                                                      |
|  215 | 6449–6663 | `runContinuousSecurityAudit`                                                                                                                           |
|  200 | 5922–6121 | `runLocalSecurityAdapters`                                                                                                                             |
|  186 | 1393–1578 | `synchronizeGeneratedFiles`                                                                                                                            |
|  166 | 3120–3285 | `planProjectAdoption`                                                                                                                                  |
|  163 | 3796–3958 | `discoverSkills`                                                                                                                                       |
|  139 | 3302–3440 | `applyProjectAdoption`                                                                                                                                 |
|  136 | 3660–3795 | `parseSkillProgressive`                                                                                                                                |
|  134 | 1646–1779 | `desired`                                                                                                                                              |
|  120 | 719–838   | `inspectProject`                                                                                                                                       |
|  118 | 5738–5855 | `importSarifSecurityReport`                                                                                                                            |
|  117 | 4985–5101 | `getBoundedProjectContext`                                                                                                                             |
|  109 | 225–333   | `summarizeProjectWorkflowTransitionIntervals` (body is 225–229; the span includes the following export-type block until the next column-0 declaration) |
|   88 | 4757–4844 | `rankProceduralMemory`                                                                                                                                 |
|   86 | 6345–6430 | `evaluateProposalAgainstSandbox`                                                                                                                       |
|   84 | 1828–1911 | `plan`                                                                                                                                                 |
|   84 | 6212–6295 | `checkSecurityPolicyAndBaseline`                                                                                                                       |

### Public API versus implementation ownership

- **Public API ownership** is the root barrel `src/index.ts` plus the
  `exports` map in `packages/application/package.json`. Callers must be able
  to keep importing those names.
- **Implementation ownership** is the module that holds the body. Today the
  body of the groups above is the barrel itself. That is the debt.
- Internal helpers (`inside`, `plan`, `apply`, `desired`,
  `validateCommittedOwnershipState`, and the other 39 functions) have no
  callers outside this file. They move with the group that calls them.
- Shared utilities with real cross-feature callers are not those private
  helpers. They are `FileSystem`, `nodeFileSystem`, `createMemoryFileSystem`,
  `project-root-mutation-lock.ts`, `project-scan-exclusions.ts`,
  `canonical-json.ts`, `skill-markdown.ts`, and
  `neutron/neutron-session-fingerprint.ts`.
