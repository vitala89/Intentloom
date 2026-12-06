## 5. Dependency graph

[Packages stabilization index](README.md)

### Package dependencies

Incoming workspace dependencies, from package manifests:

| Package                                                             | Depends on `@intentloom/application` |
| ------------------------------------------------------------------- | ------------------------------------ |
| `intentloom` (CLI)                                                  | yes                                  |
| `@intentloom/daemon`                                                | yes                                  |
| `@intentloom/mcp-server`                                            | yes                                  |
| `@intentloom/desktop`                                               | no                                   |
| `@intentloom/protocol`, `@intentloom/core`, `@intentloom/validator` | no                                   |

Outgoing application dependencies are the manifest in section 2. Static
package-specifier imports inside application, excluding the five scaffold
template tokens:

| Specifier                       | Import sites |
| ------------------------------- | -----------: |
| `@intentloom/protocol`          |          181 |
| `@intentloom/validator`         |           84 |
| `@intentloom/core`              |           40 |
| `yaml`                          |            8 |
| `@intentloom/adapters`          |            2 |
| `@intentloom/evidence-git`      |            2 |
| `@intentloom/evidence-checker`  |            1 |
| `@intentloom/evidence-analysis` |            1 |

Evidence-analysis is also reached through the conformance wrappers, which
call the package's functions. The single `from "@intentloom/evidence-analysis"`
count is the import clause in `index.ts`.

### Relative imports that leave the package

126 application files import implementation files by relative path instead
of a package specifier:

| Target                                           | Import sites |                                                Distinct files |
| ------------------------------------------------ | -----------: | ------------------------------------------------------------: |
| `packages/protocol/src/**`                       |          259 |                      48 targets across protocol and validator |
| `packages/validator/src/**`                      |           73 |                                            included in the 48 |
| `catalog/packs/specialized-engineering/index.js` |            1 | `engineering-quality/first-party-specialized-pack-runtime.ts` |

The hottest relative targets are Neutron protocol and validator modules, led
by `packages/protocol/src/neutron/runtime/neutron-runtime.ts` (69 sites).
Protocol's public subpaths (`neutron-runtime`, `neutron-mutation`,
`neutron-session`, `neutron-graph`) do not cover every file those imports
reach. This is existing R4 coupling, not a new cycle inside application.
P1 file moves must keep these relative paths valid or update them in the
same slice. P2/P3 decide whether a subpath can replace them. Do not add a
new `neutron/index.ts` barrel. Architecture already forbids that barrel.

No application file imports `@intentloom/cli`, `@intentloom/daemon`,
`@intentloom/mcp-server`, `apps/desktop`, React, or Tauri. Matches on
`react` and `@tauri-apps/` in this package are profile detection and
inception scaffold text, not dependencies.

### Area edges

With Neutron mutation stages kept as one area, and scheduler node kept
inside scheduler:

- `application-root` imports `engineering-quality` and
  `engineering-assessment` (the root barrels).
- `engineering-quality` imports `application-root` (`index.ts` for
  `FileSystem` / `nodeFileSystem`). That pair is a cycle.
- `engineering-assessment` does not import the root. The edge is one-way.
- Neutron areas import `application-root` for the filesystem port and a few
  shared helpers. The root does not import `neutron/`. Neutron's dependency
  on the god barrel is one-way.
- Among the six Neutron subfeatures (session, context, graph, scheduler,
  tools, mutation), session is a source, context and tools do not import
  other subfeatures, and the cross edges match the allowlist in
  `tests/application-neutron-topology.test.ts`. Collapsing mutation stages
  does not create a new subfeature cycle.
- Treating each mutation stage as its own area produces one large component
  because stages are allowed to import each other
  ([ARCHITECTURE.md](../ARCHITECTURE.md)). That component is the existing
  mutation subfeature, not a new violation.

### Measured file cycles

Five components. These are measured. The Neutron one is the cycle the
topology test already allowlists. The other four are existing debt outside
that test.

1. **Approved Apply / sync / barrel.** `approved-apply-baseline.ts` →
   `index.ts` ← `approved-apply-engine.ts` → `generated-file-sync-declared.ts`
   → `approved-apply-baseline.ts`, and `index.ts` re-exports the engine and
   imports declared-path sync. Any slice that touches this set must keep the
   component from growing and must not change Apply behavior.
2. **Foundation workshop.** `foundation-discovery.ts`,
   `foundation-viewmodel.ts`, and `foundation-workshop.ts` import each other.
3. **Foundation scaffold viewmodels.**
   `foundation-scaffold-client-viewmodel.ts` and
   `foundation-scaffold-workspace-viewmodel.ts` import each other.
4. **Inception barrel.** `inception.ts` and `inception-viewmodel.ts` import
   each other.
5. **Recorded Neutron mutation cycle.**
   `neutron/mutation/apply/neutron-mutation-apply-durable-record.ts`,
   `neutron/mutation/apply/neutron-mutation-apply-store.ts`, and
   `neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts`.
   `tests/application-neutron-topology.test.ts` expects exactly this
   component. Leave it frozen.

No self-imports were found. Do not describe the graph as acyclic.

### Fan-in and fan-out

Internal importers (fan-in), top of the graph:

| Importers | Module                                                    |
| --------: | --------------------------------------------------------- |
|        70 | `index.ts`                                                |
|        19 | `neutron/mutation/apply/neutron-mutation-apply-store.ts`  |
|        15 | `neutron/scheduler/neutron-scheduler-stale.ts`            |
|        12 | `neutron/mutation/review/neutron-graph-mutation-store.ts` |
|        12 | `neutron/scheduler/neutron-scheduler-errors.ts`           |
|        12 | `neutron/scheduler/neutron-scheduler-sort.ts`             |
|        12 | `neutron/session/neutron-session-turn.ts`                 |
|        11 | `engineering-quality/cli-quality-standards.ts`            |
|        11 | `neutron/mutation/apply/neutron-mutation-containment.ts`  |
|        10 | `propose-and-apply-extension-adoption.ts`                 |

Internal imports (fan-out):

| Imports | Module                                                   |
| ------: | -------------------------------------------------------- |
|      39 | `engineering-quality/index.ts` (barrel)                  |
|      22 | `neutron/neutron-scheduler.ts` (composition barrel)      |
|      17 | `existing-project-w9.ts` (barrel)                        |
|      14 | `index.ts`                                               |
|      14 | `neutron/session/neutron-session-runtime.ts`             |
|      12 | `neutron/neutron-graph-mutation.ts` (composition barrel) |
|      12 | `neutron/session/neutron-session-graph.ts`               |

`index.ts` is the module with unrelated reasons to change: conformance,
filesystem, transactions, doctor, adoption, skills, memory, sessions,
security, workspace, and legacy Neutron tasks. Secondary hotspots:

- `engineering-quality/index.ts` re-exports every quality engine, CLI
  helper, and viewmodel. It changes when any quality slice changes.
- `foundation-workshop.ts` combines workshop flow, discovery, and viewmodels
  (cycle 2).
- `inception.ts` combines flow and viewmodels (cycle 4).
- `generated-file-sync-declared.ts` combines declared-path sync with the
  Apply cycle.

High fan-out on `existing-project-w9.ts`, `foundation-flow.ts`, and
`harness.ts` is barrel re-export, not a second god module.

## 6. Candidate ownership

These are ownership proposals grounded in the files that exist. They are not
a folder checklist. Shared contracts (`FileSystem`, `Plan`, protocol types)
stay shared. No new repository interfaces are required for the moves below.

### Project lifecycle and project operations

1. Responsibility: explicit-root init, diff, sync, doctor, inspect, and the
   generated-file transaction those operations share.
2. Public operations: `initProject`, `diffProject`, `syncProject`,
   `doctorProject`, `inspectProject`, `timelineProject`,
   `synchronizeGeneratedFiles`, `assertCanonicalProjectRoot`.
3. Internal implementation: the transaction helpers in `index.ts` lines
   866–1938, plus `resolve-project-doctor-init.ts`.
4. Shared contracts: `Plan`, `DoctorPlan`, `TransactionResult`, `FileSystem`,
   `ProjectRootError`.
5. Dependencies: core, adapters, validator, yaml, scan exclusions,
   destination collisions, declared-path sync, profile detection.
6. I/O: `FileSystem` port, with `nodeFileSystem` as the host adapter.
7. Transaction and security: path containment (`inside`), symlink rejection,
   collision and noncanonical-path plans, post-write validation,
   `validateCommittedOwnershipState`.
8. Tests: `tests/doctor*.test.ts`, `tests/project-inspection.test.ts`,
   CLI sync/init/doctor tests, daemon doctor paths.
9. Migration risk: high. This is the last application-index slice, after
   leaves exist, so the new module does not import `index.ts`.

### Foundation

1. Responsibility: foundation workshop, blueprint, discovery, readiness, and
   scaffold planning.
2. Public operations: the `foundation*` exports already re-exported through
   the root barrel (CLI and daemon import them from `@intentloom/application`).
3. Internal implementation: 33 `foundation*.ts` files. `foundation-flow.ts`
   and the `foundation-w*.ts` files are small barrels.
4. Shared contracts: protocol foundation types. The family does not
   import `FileSystem`.
5. Dependencies: protocol and validator. P1E.2 measured zero imports of
   `FileSystem`, `nodeFileSystem`, and `createMemoryFileSystem` in the
   33 `foundation*.ts` files.
6. I/O: `foundation-fixtures.ts` reads JSON with `node:fs`. Scaffold apply
   calls the inception scaffold applier. No host filesystem port import.
7. Transaction and security: scaffold apply revalidation
   (`foundation-scaffold-apply-revalidation.ts`). Not Neutron Apply.
8. Tests: 14 `tests/foundation*` files plus daemon foundation tests.
9. Migration risk: medium. Two file cycles (workshop trio, scaffold
   viewmodel pair) must be broken by import direction, not by a new
   interface. `foundation-cli.ts` and viewmodel renderers stay until the
   rendering ownership decision.

### Inception

1. Responsibility: blueprint, approval, scaffold plan/apply, templates, and
   workspace scaffold generation.
2. Public operations: inception exports re-exported from `index.ts` via
   `inception*.ts`.
3. Internal implementation: `inception.ts` (279 effective) plus 17 sibling
   files.
4. Shared contracts: protocol inception types.
5. Dependencies: protocol, validator, filesystem port.
6. I/O: scaffold writers through `FileSystem`; `inception-fixtures.ts` reads
   fixture files.
7. Transaction and security: scaffold apply is a reviewed write path.
   Preserve it.
8. Tests: 14 `tests/inception*` files.
9. Migration risk: medium. `inception.ts` cycles with
   `inception-viewmodel.ts`. `inception-workspace-scaffold-files.ts` embeds
   example source in templates; do not treat those strings as imports.

### Existing-project adoption

1. Responsibility: preview, approval, prepared-plan digest and revalidation,
   and apply for an existing tree.
2. Public operations: `adoptProject` still in `index.ts`; the
   `existing-project-adoption-*` modules; `planProjectAdoption` and
   `applyProjectAdoption`.
3. Internal implementation: 25 files plus the adopt/apply functions in
   `index.ts`. `existing-project-w9.ts` is the barrel.
4. Shared contracts: `AdoptionProposal`, core adoption types, `FileSystem`,
   the project-root lock.
5. Dependencies: generated-file sync, Approved Apply modules, profile
   detection, instruction taxonomy.
6. I/O: filesystem port. Apply writes only through the existing transaction.
7. Transaction and security: approval gates, fingerprint, stale-plan
   rejection, health checks. ADR-0003 and ADR-0053 apply.
8. Tests: `tests/existing-project*` and adoption tests (filename search
   shows 16 existing-project tests and additional adoption tests).
9. Migration risk: high where it touches `synchronizeGeneratedFiles` or
   Approved Apply. Moving the already-split `existing-project-*` files into
   a directory is lower risk than moving `adoptProject`.

### Feature intent

1. Responsibility: feature scope, impact, plan, and workspace around an
   intent. `planFeature` in `index.ts` is the older entry.
2. Public operations: `planFeature`, plus `feature-intent-*` exports.
3. Internal implementation: 11 `feature-intent*` / `task-routing.ts` /
   `skill-markdown.ts` files. `skill-markdown.ts` is shared with
   `parseSkillProgressive`.
4. Shared contracts: protocol feature-intent types, `FileSystem`.
5. Dependencies: task routing, skill markdown, filesystem.
6. I/O: filesystem port; fixtures use `node:fs`.
7. Transaction and security: planning is read-only until a separate apply
   path is invoked. Do not fold it into Apply.
8. Tests: `tests/feature-intent*` (3) plus daemon feature-intent tests.
9. Migration risk: low for the existing directory-ready files. `planFeature`
   stays in the index until the lifecycle slice.

### Bounded execution

1. Responsibility: capability-bounded workspace preparation, task, verify,
   and apply gate. `mutationAllowed` stays an explicit result, not an
   implied grant.
2. Public operations: `bounded-execution-*` exports consumed by daemon and
   CLI from the root barrel.
3. Internal implementation: 9 files. `bounded-execution-w11.ts` is a barrel.
4. Shared contracts: protocol bounded-execution types, `FileSystem`,
   Approved Apply types where apply is requested.
5. Dependencies: Approved Apply gate, filesystem.
6. I/O: filesystem port; fixtures use `node:fs`.
7. Transaction and security: capability checks and approval tokens. Preserve
   fail-closed behavior.
8. Tests: `tests/bounded*` and `tests/daemon-bounded-execution.test.ts`.
9. Migration risk: medium because apply sits next to Approved Apply. A
   directory move of the nine files is safer than editing the gate.

### Continuous loop

1. Responsibility: compare and apply a continuous-loop workspace.
2. Public operations: `continuous-loop-*` exports.
3. Internal implementation: 7 files. `continuous-loop-w12.ts` is a barrel.
4. Shared contracts: protocol types, `FileSystem`.
5. Dependencies: filesystem, shared plan types.
6. I/O: filesystem port; fixtures use `node:fs`.
7. Transaction and security: `continuous-loop-apply.ts` is a write path.
8. Tests: `tests/continuous*` and daemon continuous-loop tests.
9. Migration risk: medium on the apply file, low on the read/compare files.

### Harness

1. Responsibility: scenario run, comparison, sandbox negotiation, state,
   benchmark, and adoption gate. Real provider adapters stay deferred.
2. Public operations: harness exports re-exported from `index.ts` and
   `harness.ts`.
3. Internal implementation: 15 `harness*.ts` files plus
   `external-skill-import.ts`.
4. Shared contracts: protocol harness types, `FileSystem`.
5. Dependencies: protocol, validator, adoption gate.
6. I/O: sandbox adapters are in-process fakes and local read-only
   descriptions. No `node:child_process` import was found in application.
7. Transaction and security: `harness-adoption-gate.ts` is fail-closed
   adoption enforcement.
8. Tests: 13 `tests/harness*` files plus MCP harness tests.
9. Migration risk: low for a directory grouping. Do not enable effectful
   mutation while moving files.

### Extension lifecycle

1. Responsibility: manifest inspection, adoption proposal/apply, update,
   removal preview, health, sandbox, and lock path.
2. Public operations: `inspectExtensionManifest`,
   `propose-and-apply-extension-adoption`, removal and update exports.
3. Internal implementation: 11 extension files plus
   `apply-extension-update.ts` and `discover-and-apply-extension-update.ts`.
4. Shared contracts: protocol extension types, `FileSystem`.
5. Dependencies: validator extension inspection, filesystem, project lock.
6. I/O: filesystem port. Update apply writes files.
7. Transaction and security: removal preview versus apply, lock path,
   sandbox limits.
8. Tests: 9 `tests/extension*` files.
9. Migration risk: medium on apply/update/remove. Inspection-only modules
   can move earlier.

### Engineering assessment

1. Responsibility: evidence-backed assessment operations already isolated
   under `engineering-assessment/`.
2. Public operations: `assessProject` and the assessment barrel. Package
   subpath `./engineering-assessment` points at
   `src/engineering-assessment.ts`, which re-exports the directory.
3. Internal implementation: 9 files in the directory plus the one-line root
   barrel.
4. Shared contracts: protocol assessment types.
5. Dependencies: protocol, validator. It does not import `index.ts`.
6. I/O: caller-supplied evidence. The application operation is not a second
   filesystem walker.
7. Transaction and security: read-only assessment. No Apply.
8. Tests: 12 `tests/engineering-assessment*` files.
9. Migration risk: low. The boundary already exists. Later work should only
   stop the root `index.ts` from being the only re-export path if a consumer
   needs the subpath. No consumer currently imports the subpath specifier
   (section 9).

### Engineering quality

1. Responsibility: quality packs, baselines, ratchets, checker ingestion,
   graph providers, remediation plans, and specialized packs.
2. Public operations: the quality barrel, already re-exported from
   `index.ts` through `engineering-quality-entry.ts`. Package subpath
   `./engineering-quality`.
3. Internal implementation: 54 files in `engineering-quality/` plus four
   one-line root barrels.
4. Shared contracts: protocol quality types, `FileSystem` from `index.ts`.
5. Dependencies: protocol, validator, core, and the application root.
6. I/O: mostly pure functions over caller-supplied documents.
   `cli-specialized-packs-external.ts` also calls `node:fs/promises`
   `readFile` for a manifest path. One runtime file reads
   `catalog/packs/specialized-engineering`.
7. Transaction and security: external pack activation and apply are
   separate reviewed decisions. Human approval tokens stay required.
8. Tests: 32 `tests/engineering-quality*` files.
9. Migration risk: medium. The directory is a real boundary. The cycle is
   the root barrel plus `FileSystem` imports. Break it by importing the
   filesystem leaf after P1C, not by a new quality interface. CLI text
   renderers and exit helpers inside this directory wait for the rendering
   ownership decision.

### Neutron

1. Responsibility: session runtime, context assembly, graph, scheduler and
   node execution, read-only tools, and mutation stages. Already laid out
   in [ARCHITECTURE.md](../ARCHITECTURE.md).
2. Public operations: package subpaths `neutron-runtime`, `neutron-n2`,
   `neutron-context-assembly`, `neutron-n4`, `neutron-scheduler`,
   `neutron-graph-mutation`, `neutron-session`.
3. Internal implementation: 147 files under `src/neutron/`.
4. Shared contracts: protocol Neutron types, often imported by relative
   path; `FileSystem`; session fingerprint.
5. Dependencies: protocol, validator, and the application root. No CLI,
   daemon, Desktop, React, or Tauri imports (enforced by the topology test).
6. I/O: durable host files in apply, status, and undo modules via
   `node:fs/promises` (section 7). Session code receives the host directory;
   it does not invent a second store.
7. Transaction and security: Approved Apply, durable records, verification,
   and Undo U1–U3. See section 8.
8. Tests: 71 `tests/neutron*` files plus mutation durable tests.
9. Migration risk: do not move. R4A is the accepted topology. A defect
   inside it needs its own maintainer decision and its own PR.

### Modules that do not fit one candidate

- `model-adapter.ts` and `ollama-model-adapter.ts`: provider adapter used by
  Neutron. Daemon imports the Ollama adapter by source path. Leave the
  paths stable until a daemon import update is the point of the PR.
- `knowledge-provider.ts` and `graphify-adapter.ts`: extension/knowledge
  boundary, re-exported from the root.
- `canonical-json.ts`: shared deterministic JSON helper.
- Legacy Neutron task helpers in `index.ts`: Agent Workspace era storage,
  not `src/neutron/`.

## 7. Clean Architecture checks

Application does not import CLI, Desktop, Tauri, daemon transport, or MCP
transport. Desktop has no import of `@intentloom/application`. Daemon and
MCP call application; they are not dependencies of it.

Presentation-shaped code still lives inside application. That is existing
debt against ADR-0007's assignment of rendering and exit codes to the CLI:

- `foundation-cli.ts`, `foundation-scaffold-cli.ts`, `inception-cli.ts`
- `bounded-execution-workspace-cli.ts`, `continuous-loop-workspace-cli.ts`
- `existing-project-workspace-cli.ts`, `feature-intent-workspace-cli.ts`
- engineering-quality `cli-*.ts`, `viewmodel.ts`, `viewmodel-renderers.ts`,
  and specialized-pack viewmodel/text/exit helpers
- `doctorExitCode` in `index.ts`

They exist so CLI, daemon, and MCP can share one structured result. Moving
them is the open decision in section 2. P1 structural slices leave them in
application.

### Node.js imports

No `node:child_process`, `node:net`, `node:http`, or `node:https` imports
were found under `packages/application/src`.

| Module                                                                                                        | Import                                         | Classification                                                                                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `index.ts`                                                                                                    | `node:fs/promises`, `node:path`, `node:crypto` | Host filesystem port (`nodeFileSystem`) plus hashing. Legitimate orchestration behind the existing `FileSystem` type. Direct `fs` use outside that object should move with the port in P1C and not spread. |
| `neutron/mutation/apply/neutron-mutation-apply-durable-fs.ts`                                                 | `node:fs/promises`                             | Crash-safe exclusive create, sync, and atomic rename for durable Apply state. Infrastructural host I/O. Already a focused module. Frozen with Neutron.                                                     |
| `neutron/mutation/undo/neutron-mutation-undo-snapshot-store.ts`                                               | `node:fs/promises`                             | Undo snapshot directory. Same classification. Frozen.                                                                                                                                                      |
| `neutron/mutation/status/neutron-mutation-status-index.ts`                                                    | `node:fs/promises` `mkdir`                     | Status index directory creation. Frozen.                                                                                                                                                                   |
| `engineering-quality/cli-specialized-packs-external.ts`                                                       | `node:fs/promises` `readFile`                  | Reads a manifest path in addition to the `FileSystem` port. Tightly coupled I/O. Extract only in a quality slice that preserves the read.                                                                  |
| `*-fixtures.ts` (bounded execution, continuous loop, existing project, feature intent, foundation, inception) | `node:fs` or `node:fs/promises`                | Load shipped fixture JSON, then project it onto `FileSystem`. Acceptable technical detail.                                                                                                                 |
| `project-root-mutation-lock.ts`                                                                               | `node:async_hooks`, `node:path`                | In-process lock (`AsyncLocalStorage` plus a promise tail). Legitimate host orchestration. ADR-0007 warns against a new I/O abstraction with one implementation. Leave the lock concrete.                   |
| 32 files                                                                                                      | `node:crypto`                                  | Hashes and ids. Acceptable technical detail.                                                                                                                                                               |
| 47 files                                                                                                      | `node:path`                                    | Path joins and containment. Acceptable when the safety rule stays explicit, as in `inside` and `neutron-mutation-containment.ts`.                                                                          |

Pure rules that are coupled to I/O today:

- Conformance summaries are already pure. They are the first extraction.
- `secretLikePath` and `inside` are pure functions of strings sitting inside
  the filesystem module. They can move as pure helpers without taking
  `node:fs` with them.
- `doctorProject`, `adoptProject`, and `synchronizeGeneratedFiles` mix
  policy, planning, and writes. Split only by cohesive behavior, and only
  after tests cover the current results. Do not invent ports for each call.

## 8. Safety and behavior preservation

Structural PRs do not change behavior. The tests below are the preservation
net. If a move would require editing an assertion, stop and split the change.

| Sensitive area                  | Where it lives                                                                                        | Preservation rule                                                                                                |
| ------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Approved Apply                  | `approved-apply-gate.ts`, `approved-apply-engine.ts`, `approved-apply-baseline.ts`, ADR-0053          | Do not retarget the engine until it can import leaves instead of `index.ts`. Keep the 4-file cycle from growing. |
| Host approval and authorization | Neutron `mutation/approval/`, `mutation/proposal/`, tool authorization                                | Frozen with Neutron. Approval is not Apply.                                                                      |
| Atomic transaction              | `synchronizeGeneratedFiles`, `validateCommittedOwnershipState`, `plan`, `apply` in `index.ts`         | Move as one unit, late. Keep step order visible.                                                                 |
| Project locks                   | `project-root-mutation-lock.ts`, Neutron durable lock                                                 | Do not replace `AsyncLocalStorage` with a new interface in a move PR.                                            |
| Durable state                   | Neutron apply durable record/store/fs, status index                                                   | Frozen.                                                                                                          |
| Path containment and symlinks   | `inside`, `assertCanonicalProjectRoot`, `neutron-mutation-containment.ts`, inspection symlink finding | Preserve the current checks, including symlink rejection at the root.                                            |
| Snapshots and rollback          | Neutron undo snapshot store, verification rollback evidence                                           | User Undo is not Apply-failure rollback. Frozen.                                                                 |
| Undo U1–U3                      | `neutron/mutation/undo/` (20 files)                                                                   | Merged behavior stays. U4 and U5 do not start.                                                                   |
| Neutron runtime and scheduler   | `neutron/session`, `neutron/scheduler`, `neutron/neutron-n2-loop.ts`                                  | Frozen.                                                                                                          |
| Security audit and sandbox      | `index.ts` lines 5626–6663                                                                            | Own slice, after filesystem leaf exists, with security tests unchanged.                                          |
| Workspace apply                 | `applyWorkspaceProposal`                                                                              | Do not move it with the read-only workspace view.                                                                |

`mutationAllowed` remains a literal result of the bounded and Neutron
contracts. A refactor must not turn it into a derived true.

## 9. Public API compatibility

### Package subpaths

From `packages/application/package.json`. No TypeScript file in this
repository imports `@intentloom/application/<subpath>`. Consumers use the
root barrel or a relative source/dist path. The subpath names are still the
R4A contract. A move may change the target file path and must keep the
subpath key and the symbol the topology test checks.

| Subpath                      | Current target                                    | Symbol the topology test requires       |
| ---------------------------- | ------------------------------------------------- | --------------------------------------- |
| `.`                          | `src/index.ts`                                    | root barrel                             |
| `./model-adapter`            | `src/model-adapter.ts`                            |                                         |
| `./ollama-model-adapter`     | `src/ollama-model-adapter.ts`                     |                                         |
| `./neutron-runtime`          | `src/neutron/neutron-runtime-contracts.ts`        | `prepareNeutronRuntimeContractSnapshot` |
| `./neutron-n2`               | `src/neutron/neutron-n2-loop.ts`                  | `runNeutronN2ReadOnlyLoop`              |
| `./neutron-context-assembly` | `src/neutron/context/neutron-context-assembly.ts` | `assembleNeutronContext`                |
| `./neutron-n4`               | `src/neutron/tools/neutron-tool-router.ts`        | `routeNeutronToolInvocation`            |
| `./neutron-scheduler`        | `src/neutron/neutron-scheduler.ts`                | `approveAndApplyNeutronGraphMutation`   |
| `./neutron-graph-mutation`   | `src/neutron/neutron-graph-mutation.ts`           | `applyApprovedNeutronGraphMutation`     |
| `./neutron-session`          | `src/neutron/session/neutron-session-runtime.ts`  | `createNeutronSessionRuntime`           |
| `./engineering-assessment`   | `src/engineering-assessment.ts`                   |                                         |
| `./engineering-quality`      | `src/engineering-quality.ts`                      |                                         |

### Who imports the root barrel

Named imports of `@intentloom/application` (distinct symbols):

| Consumer   | Files importing the root | Distinct symbols |
| ---------- | -----------------------: | ---------------: |
| CLI        |                       39 |              121 |
| Daemon     |                       20 |               74 |
| MCP server |                        6 |               32 |
| Tests      |                      156 |              356 |
| Desktop    |                        0 |                0 |

415 distinct symbols appear in those named imports. CLI
`src/index.ts` also star-re-exports the barrel for internal tests. Daemon
additionally imports built output and source paths:

- `packages/daemon/src/bin.ts` imports `../../application/dist/index.js`,
  `../../application/src/neutron/session/neutron-session-runtime.js`, and
  `../../application/src/ollama-model-adapter.js`
- `packages/daemon/src/project-health-handlers.ts` imports
  `../../application/dist/resolve-project-doctor-init.js`
- Neutron daemon handlers type-import `NeutronSessionRuntime` from
  `application/src/neutron/session/neutron-session-runtime.ts`

Tests deep-import application source (307 import sites, 69 specifiers).
The most common is `packages/application/src/index.js` (81 sites), then
`neutron/neutron-scheduler.js` (28) and
`neutron/neutron-session-fingerprint.js` (23).

### How moves keep the API

- New modules are imported by `index.ts` and re-exported. Existing
  `from "@intentloom/application"` sites stay valid.
- Do not add a second barrel that imports `index.ts`.
- Do not change package subpath keys.
- Deep source imports and the two `application/dist/*` imports are
  compatibility edges. A slice that changes one of those paths updates the
  daemon or test import in the same commit and says so.
- Neutron paths named above stay stable for the whole P1 program unless a
  separate maintainer decision unfreezes R4A.
- Star re-exports that already exist stay. New cycles of barrels are not
  introduced. `engineering-quality/index.ts` is already a wide barrel; do
  not add another one beside it.

## 10. Proposed target topology

A thin root barrel, feature directories for code that is already a family,
and shared leaves that more than one family calls. Create a directory only
in the slice that moves files into it.

```text
packages/application/src/
  index.ts                      compatibility barrel, re-exports only
  host-file-system.ts           FileSystem, nodeFileSystem, createMemoryFileSystem
  project-path.ts               inside, secretLikePath, and other pure path checks
  project-operations/           init, diff, sync, doctor, inspect, transaction
  adoption/                     existing-project adoption and governance adopt/apply
  foundation/
  inception/
  feature-intent/
  bounded-execution/
  continuous-loop/
  harness/
  extension/
  engineering-assessment/       already present
  engineering-quality/          already present
  neutron/                      frozen R4A layout
```

`model-adapter.ts` and `ollama-model-adapter.ts` stay at the paths the
package exports and the daemon imports, until a daemon-focused PR.

This picture is a proposal. A slice may keep a file at the `src/` root when
that is the smaller move. Empty directories are not part of P1A.
