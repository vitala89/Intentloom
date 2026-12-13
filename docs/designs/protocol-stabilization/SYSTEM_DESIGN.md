# Protocol package stabilization

**Status.** Proposed for Project Owner review. **Revision 2**
(2026-12-13) resolves the independent review findings on PR #727:
B0 placement, the B0–B18 dependency DAG, NeutronSubagentTaskRecord
topology, quality-parser slice assignment, measured forecasts, the
exact final export map, and exact public-API / parser-rejection locks.
The Owner authorized P2 discovery and Design First on 2026-12-13.
Implementation requires this design to be merged and explicitly
approved. This pull request does not approve itself.

**Baseline.** `main` at `fd16dbd360bf403c15911c7deaf9677450781831`
(2026-12-13, Europe/Berlin), the squash of
[PR #726](https://github.com/vitala89/Intentloom/pull/726).
Documentation run
[49131410781](https://github.com/vitala89/Intentloom/actions/runs/49131410781),
CodeQL run
[49131410753](https://github.com/vitala89/Intentloom/actions/runs/49131410753),
and Compatibility run
[49131410697](https://github.com/vitala89/Intentloom/actions/runs/49131410697)
all completed with success on that commit. `packages/protocol` at that
commit matches the tree measured below. Graphify is installed and
`graphify-out/graph.json` is present. A query for the protocol package
resolved the `package.json` export map. Strongly connected components
and line counts below come from `scripts/check-dependencies.mjs` and
`scripts/production-file-metrics.mjs`, which are the repository checkers.

## Classification

This is a behavior-preserving package stabilization, not a new feature.
[Design First](../../governance/DESIGN_FIRST_POLICY.md) still requires a
separate design pull request because the work changes the public module
layout and the package export map. The wire format does not change.
[ADR-0008](../../decisions/ADR-0008-versioned-local-protocol.md) keeps
`@intentloom/protocol` private and transport-independent. The Neutron
tree stays the R4B layout in
[Architecture](../../architecture/ARCHITECTURE.md#protocol-neutron-layout).
Names follow [Naming conventions](../../governance/NAMING_CONVENTIONS.md)
and [Domain modeling](../../governance/DOMAIN_MODELING.md). Budgets are
[Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md)
sections 3 to 5. The program row is
[P2](../../architecture/packages-stabilization/ratchets-and-completion.md#13-other-packages-not-modified-in-p1a).

## 1. Problem, scope, and acceptance

`packages/protocol/src/index.ts` is still a god module. It re-exports
sixteen modules and then defines the read-only daemon RPC surface plus
the skill, memory, security, workspace, and conformance validators.
Application code also reaches twenty-nine protocol files by relative
path into `src/`, past the eight public subpaths.

P2 makes the root barrel a re-export surface within the hard file
budget, gives each cross-package relative target a stable subpath, and
moves loose root files into domain directories. Neutron's directory
shape, its allowlists, and its four subpath targets stay as they are.
AFS-5 already removed the protocol cycles. This design does not repeat
that work.

| ID    | Acceptance criterion                                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PR-01 | `packages/protocol/src/index.ts` is at or below 400 effective lines and 700 physical lines. The set of root export names equals the baseline set exactly: no name added, no name removed, no rename.                                                                                                                                                                                                   |
| PR-02 | At most eight tracked files sit directly under `src/` besides `index.ts`. The files that remain are exactly the ones named in section 4. No slice adds a new root file while the loose-file count is above eight, and no new file-name or quality exception is added.                                                                                                                                  |
| PR-03 | `tests/protocol-neutron.topology.test.ts` still passes without editing frozen Neutron invariants. Directory lists, cross-subfeature edges, mutation-stage edges, schema URNs, the four Neutron subpath targets, the workspace re-export assertions, and the requirement that `index.ts` contains `export interface NeutronSubagentTaskRecord` stay. The export-map assertion equals section 6 exactly. |
| PR-04 | There is no `packages/protocol/src/neutron/index.ts`. No new `index.ts` appears under any context. The two existing context barrels, `engineering-assessment/index.ts` and `engineering-quality/index.ts`, stay.                                                                                                                                                                                       |
| PR-05 | `pnpm deps:check` reports no cycle and no layer violation in `packages/protocol/src`. `docs/governance/dependency-exceptions.json` gains no protocol entry. No extracted module imports `index.ts`.                                                                                                                                                                                                    |
| PR-06 | Versioned method strings, schema URNs, JSON-RPC error codes, rejection precedence (check order), `ProtocolValidationError` messages, and `serializeRequest` / `JSON.stringify` output stay byte-for-byte with the baseline for every Stage A fixture.                                                                                                                                                  |
| PR-07 | Every file outside the package that imports `packages/protocol/src/**` by a relative path imports a package subpath from section 6 instead.                                                                                                                                                                                                                                                            |
| PR-08 | `pnpm verify` passes on each implementation pull request. Undo U4, Desktop Undo U5, P3 through P6, and AFS-6 stay unstarted. No new dependency is added.                                                                                                                                                                                                                                               |
| PR-09 | `packages/protocol/package.json` `exports` equals the exact map in section 6. Existing keys and targets stay until a layout slice updates a non-Neutron target path in the same commit as the move.                                                                                                                                                                                                    |

### Non-goals

- No production edit in this design pull request.
- No new runtime dependency, no publish, and no change to the private
  package boundary in ADR-0008.
- No second Neutron topology, no `neutron/index.ts`, and no move of a
  file that already lives under `packages/protocol/src/neutron/`.
- No replay of AFS-5. The five contract files added after the P1A audit
  stay where they are.
- No split of `foundation-daemon-rpc.ts`, `parseWorkspaceDaemonRequest`,
  or the adoption parsers, except the residual note in section 12.
  Those functions are outside the root barrel.
- No P3 through P6, Undo U4, Desktop Undo U5, or AFS-6.

## 2. Revalidated measurements

P1A recorded `@intentloom/protocol` as 128 files, 17,101 effective
lines, and 18,763 physical lines, with `src/index.ts` at 4,280 / 4,578.
The same checkers, run on this baseline, give:

| Measure                             |    P1A record | This baseline |
| ----------------------------------- | ------------: | ------------: |
| Files under `packages/protocol/src` |           128 |           133 |
| Effective lines                     |        17,101 |        17,123 |
| Physical lines                      |        18,763 |        18,787 |
| `src/index.ts` effective / physical | 4,280 / 4,578 | 4,280 / 4,578 |

The barrel matches the grandfathered baseline in
`docs/governance/quality-exceptions.json` exactly. The five files added
since P1A commit `ded6e0a` (128 files) are the AFS-5 contract modules:

- `extension-lifecycle/extension-lifecycle-contracts.ts`
- `harness/harness-contracts.ts`
- `neutron/mutation/neutron-mutation-contracts.ts`
- `neutron/mutation/status/neutron-mutation-status-contracts.ts`
- `neutron/mutation/undo/neutron-mutation-undo-contracts.ts`

Do not extract those again.

### Relative imports

P1A recorded 259 application import sites into `packages/protocol/src/**`
and 73 into `packages/validator/src/**`, and called the distinct targets
"48 targets across protocol and validator." The plan did not name the
48 paths.

On this baseline the site counts match: 259 protocol sites and 73
validator sites from `packages/application`. The distinct union is 47:
29 protocol files and 18 validator files. No application relative
specifier into those trees failed to resolve. The hottest target is
still `packages/protocol/src/neutron/runtime/neutron-runtime.ts` at 69
application sites, the same count P1A recorded. The unnamed 48th target
is not in the plan. P2 uses the 47-file union as the application
inventory and the 30-file protocol set below as the subpath inventory.
Validator's 18 files belong to P3. This design does not add validator
subpaths.

Cross-package relative imports that resolve into `packages/protocol/src`
(406 sites, 30 files):

| From                   | Sites |
| ---------------------- | ----: |
| `packages/application` |   259 |
| `tests`                |   103 |
| `packages/validator`   |    41 |
| `packages/cli`         |     2 |
| `packages/daemon`      |     1 |

Desktop, MCP, and the evidence packages do not use relative protocol
paths. They import `@intentloom/protocol` or, for Desktop session RPC,
`@intentloom/protocol/neutron-session`.

Package-specifier import sites on this baseline:

| Consumer          | Specifier                              | Sites |
| ----------------- | -------------------------------------- | ----: |
| application       | `@intentloom/protocol`                 |   212 |
| tests             | `@intentloom/protocol`                 |   173 |
| desktop           | `@intentloom/protocol`                 |   130 |
| validator         | `@intentloom/protocol`                 |    80 |
| daemon            | `@intentloom/protocol`                 |    50 |
| cli               | `@intentloom/protocol`                 |    15 |
| desktop           | `@intentloom/protocol/neutron-session` |     5 |
| evidence-analysis | `@intentloom/protocol`                 |     2 |
| evidence-checker  | `@intentloom/protocol`                 |     2 |

### Cycles and layers

`cyclesForRoot` on `packages/protocol/src`, for import edges and for
import plus re-export edges, returns no component. Exact SCC membership
is empty. No protocol file imports another workspace package.
`docs/governance/dependency-exceptions.json` lists one cycle, and it is
the application Neutron mutation cycle, not a protocol cycle. AFS-5
removed the protocol cycles. Later slices must not recreate an edge
from a context module back to `index.ts`.

### File budgets

Files over the 250-line preference:

| File                                                                | Effective | Physical |
| ------------------------------------------------------------------- | --------: | -------: |
| `src/index.ts`                                                      |     4,280 |    4,578 |
| `src/foundation-daemon-rpc.ts`                                      |       473 |      525 |
| `src/workspace-daemon-request.ts`                                   |       373 |      377 |
| `src/foundation-scaffold-daemon-rpc.ts`                             |       337 |      371 |
| `src/neutron/session/neutron-session-rpc.ts`                        |       271 |      292 |
| `src/adoption-prepared-plan-parse.ts`                               |       265 |      274 |
| `src/engineering-quality/specialized-pack-external-daemon-parse.ts` |       254 |      263 |
| `src/inception-daemon-rpc.ts`                                       |       254 |      285 |

Only `index.ts` and `foundation-daemon-rpc.ts` are over the 400 / 700
hard ceiling. Both are grandfathered. P2 removes the `index.ts` entry
by shrinking the file. `foundation-daemon-rpc.ts` stays grandfathered.
Neutron session RPC is inside the frozen tree, so P2 does not split it.

The root holds 63 tracked files besides `index.ts`. The source-layout
limit is eight. All 63 are on the `loose-file` exception list.
`engineering-assessment/common.ts` and `engineering-quality/common.ts`
are `dumping-ground` exceptions. No protocol path is over the
three-level depth limit. No milestone-code segment appears.

### Function budgets

Top-level `function` declarations and single-line arrow assignments were
measured by brace balance. Nested callbacks count inside the outer
function. Eleven functions exceed the 80-line hard limit:

| File                              | Function                                     | Start | Lines |
| --------------------------------- | -------------------------------------------- | ----: | ----: |
| `index.ts`                        | `parseDaemonRequest`                         |   737 |   203 |
| `workspace-daemon-request.ts`     | `parseWorkspaceDaemonRequest`                |   183 |   195 |
| `adoption-apply-parse.ts`         | `parseExistingProjectAdoptionApplyViewModel` |    80 |   121 |
| `index.ts`                        | `validateWorkflowTransitionIntervalsReport`  |  4467 |   112 |
| `index.ts`                        | `validateSecurityFinding`                    |  2955 |   100 |
| `adoption-approval-parse.ts`      | `parseExistingProjectAdoptionApproval`       |    68 |    94 |
| `index.ts`                        | `parseDaemonInfoResponse`                    |  1236 |    93 |
| `index.ts`                        | `validateEngineeringConformanceReport`       |  4025 |    93 |
| `adoption-prepared-plan-parse.ts` | `parseExistingProjectAdoptionPreparedPlan`   |   102 |    88 |
| `index.ts`                        | `validateEngineeringWorkflowPolicy`          |  3902 |    83 |
| `index.ts`                        | `validateSkillProposal`                      |  1833 |    82 |

Thirty-seven more top-level functions measure 41 to 80 lines. They meet
the hard limit and miss the 40-line preference. A slice splits a
function only when that function is one of the seven `index.ts` rows
above, because the new file would otherwise ship a function over the
hard limit. The four functions outside `index.ts` stay as residuals
(section 12).

## 3. What the root barrel owns today

`index.ts` has no local exported class. Its surface is:

- one named re-export from `engineering-quality/common.js` (the quality
  schema URN constants and the detection types on line 66);
- sixteen `export *` lines, from `jsonrpc.ts`, `daemon.ts`,
  `desktop-extension.ts`, `diff.ts`, `inception.ts`,
  `workspace-daemon-request.ts`, `harness.ts`, `task-routing.ts`,
  `external-skill-import.ts`, `harness-adoption-gate.ts`,
  `extension-lifecycle.ts`, `knowledge-provider.ts`, `approved-apply.ts`,
  `model-adapter.ts`, `engineering-assessment.ts`, and
  `engineering-quality-entry.ts`;
- local declarations from line 85 through the end of the file: 6
  timeline constants, 103 interfaces, the `export type` aliases in that
  range, and 86 functions.

`engineering-quality.ts` is the package subpath target and re-exports
`engineering-quality/index.js` plus `engineering-quality/daemon-rpc.js`.
The root barrel re-exports `engineering-quality-entry.ts` instead. Both
entry files stay. P2 does not merge them.

Private helpers at lines 380 to 429 (`isObject`, `requestId`,
`stringValue`, `stringArray`, `positiveInteger`,
`nonNegativeIntegerField`) are unexported and are used by the validators
and the dispatcher. `validateTimelineBounds` is timeline-specific.

The local barrel, by source order:

| Lines     | Family                                                                                                                                |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| 85–162    | Timeline, doctor, and inspect contracts                                                                                               |
| 164–327   | Security audit, memory search, memory evaluation list, conformance, workflow summaries, session get, and approved-apply RPC contracts |
| 330–378   | `DaemonRequest` and `DaemonResponse` unions                                                                                           |
| 380–459   | Private parse helpers and timeline bounds                                                                                             |
| 461–735   | `create*Request` factories for those methods                                                                                          |
| 737–939   | `parseDaemonRequest`                                                                                                                  |
| 941–953   | `serializeRequest` and `parseSerializedRequest`                                                                                       |
| 955–1501  | `create*Response` and `parse*Response`                                                                                                |
| 1503–1617 | Task and session summaries                                                                                                            |
| 1618–2076 | Skill catalog, discovery, proposal, evaluation, and mutation plan                                                                     |
| 2077–2318 | Task checkpoint and semantic ranking                                                                                                  |
| 2319–2627 | Delegation, profile, and context retrieval                                                                                            |
| 2628–2898 | Persistent memory and agent session                                                                                                   |
| 2899–3602 | Security finding, adapter, policy, sandbox, and continuous audit                                                                      |
| 3603–3763 | Workspace conversation and Neutron subagent task record                                                                               |
| 3764–4118 | Engineering workflow policy, generic timeline, and conformance report                                                                 |
| 4119–4578 | Workflow variant, duration, trend, repetition, and transition reports                                                                 |

Schema literals matching `urn:intentloom:schema:` number 108 across the
package. The Neutron subset is the `SCHEMA_URNS` list in
`tests/protocol-neutron.topology.test.ts`. Versioned method strings
matching `intentloom.*.v1` number 79. Both sets are compatibility
fixtures: implementation slices must not add, remove, or rewrite a
literal. The 79 methods are:

```text
intentloom.bounded-execution.workspace.execute.v1
intentloom.bounded-execution.workspace.prepare.v1
intentloom.conformance.trend.summary.v1
intentloom.continuous-loop.workspace.execute.v1
intentloom.continuous-loop.workspace.prepare.v1
intentloom.daemon.info.v1
intentloom.engineering.conformance.v1
intentloom.existing-project.adoption.apply.v1
intentloom.existing-project.adoption.approve.v1
intentloom.existing-project.adoption.decisions.v1
intentloom.existing-project.adoption.plan.v1
intentloom.existing-project.adoption.prepare.v1
intentloom.existing-project.adoption.revalidate.v1
intentloom.existing-project.workspace.prepare.v1
intentloom.feature-intent.workspace.analyze.v1
intentloom.feature-intent.workspace.prepare.v1
intentloom.foundation.answer.record.v1
intentloom.foundation.blueprint.approve.v1
intentloom.foundation.blueprint.compare.v1
intentloom.foundation.blueprint.propose.v1
intentloom.foundation.blueprint.revoke.v1
intentloom.foundation.conflicts.identify.v1
intentloom.foundation.discovery.questions.v1
intentloom.foundation.discovery.turn.v1
intentloom.foundation.questions.list.v1
intentloom.foundation.readiness.evaluate.v1
intentloom.foundation.scaffold.apply.v1
intentloom.foundation.scaffold.compare.v1
intentloom.foundation.scaffold.get.v1
intentloom.foundation.scaffold.prepare.v1
intentloom.foundation.scaffold.rollback.v1
intentloom.foundation.scaffold.validate.v1
intentloom.foundation.understanding.summarize.v1
intentloom.foundation.workshop.create.v1
intentloom.foundation.workshop.delete.v1
intentloom.foundation.workshop.export.v1
intentloom.foundation.workshop.get.v1
intentloom.inception.answer.record.v1
intentloom.inception.conflicts.identify.v1
intentloom.inception.questions.list.v1
intentloom.inception.session.create.v1
intentloom.inception.session.delete.v1
intentloom.inception.session.export.v1
intentloom.inception.session.get.v1
intentloom.inception.state.summarize.v1
intentloom.memory.evaluations.list.v1
intentloom.memory.search.v1
intentloom.neutron.graph.cancel.v1
intentloom.neutron.graph.execute.v1
intentloom.neutron.graph.get.v1
intentloom.neutron.mutation.approveAndApply.v1
intentloom.neutron.mutation.review.get.v1
intentloom.neutron.mutation.review.list.v1
intentloom.neutron.mutation.status.get.v1
intentloom.neutron.mutation.verification.retry.v1
intentloom.neutron.session.cancel.v1
intentloom.neutron.session.create.v1
intentloom.neutron.session.get.v1
intentloom.neutron.turn.execute.v1
intentloom.project.approvedApply.v1
intentloom.project.diff.v1
intentloom.project.doctor.v1
intentloom.project.inspect.v1
intentloom.project.timeline.v1
intentloom.quality.catalog.v1
intentloom.quality.checkers.v1
intentloom.quality.graph.v1
intentloom.quality.standards.v1
intentloom.security.audit.v1
intentloom.session.get.v1
intentloom.specialized-packs.catalog.v1
intentloom.specialized-packs.checks.v1
intentloom.specialized-packs.detect.v1
intentloom.specialized-packs.external.activate.v1
intentloom.specialized-packs.external.preview.v1
intentloom.workflow.durations.summary.v1
intentloom.workflow.repetitions.summary.v1
intentloom.workflow.transitions.intervals.v1
intentloom.workflow.variants.summary.v1
```

RPC factories (`create*Request`, `create*Response`), parsers
(`parse*`, `validate*`), and `serializeRequest` stay pure. They throw
`ProtocolValidationError` with code `-32600` or `-32602`. They do not
touch the filesystem, the network, or application code. Validation of
domain invariants beyond the wire shape stays in `@intentloom/validator`
and `@intentloom/application`.

## 4. Domain ownership and source layout

Protocol owns versioned messages, schema identifiers, RPC factories,
parsers, and client-visible shapes. Application owns use cases.
Validator owns deterministic validation of those shapes. The package
imports no workspace package.

Neutron execution messages stay under `src/neutron/` exactly as R4B
specifies: `runtime/`, `session/`, `graph/`, and `mutation/` with the
current stage directories. Do not move a file that already lives under
`neutron/`.

### NeutronSubagentTaskRecord (frozen)

`tests/protocol-neutron.topology.test.ts` requires all of the following
on every P2 commit:

- `index.ts` contains the exact text `export interface NeutronSubagentTaskRecord`;
- `index.ts` still has `export * from "./workspace-daemon-request.js"`;
- `index.ts` does not import from `"./neutron/`;
- `workspace-daemon-request.ts` still re-exports the Neutron session and
  graph RPC modules.

A `export type { NeutronSubagentTaskRecord } from "..."` re-export does
**not** satisfy the interface assertion. Revision 2 therefore keeps the
entire subagent block (baseline lines 3683–3763: role and status types,
`NeutronSubagentTaskRecord`, and `validateNeutronSubagentTaskRecord`)
inside `index.ts` for the P2 gate. No `subagent/` directory is created.
Moving that block later needs an Owner-approved topology-test change and
is outside this design.

### Final root (six files besides `index.ts`)

```text
packages/protocol/src/
  index.ts                          re-export barrel plus frozen subagent block
  jsonrpc.ts                        package-wide JSON-RPC envelope
  protocol-validation-error.ts      package-wide error contract
  model-adapter.ts                  existing subpath target
  engineering-assessment.ts         existing subpath target
  engineering-quality.ts            existing subpath target
  workspace-daemon-request.ts       package-wide request union
```

`protocol-value` is **not** a root file. B0 places helpers at
`protocol-value/protocol-value.ts` so the slice never adds a seventh
loose root file and never needs a new `loose-file` exception while the
root still has 63 grandfathered loose files.

`workspace-daemon-request.ts` stays at the root because it is the
package-wide union and the topology test pins its Neutron re-exports.

Every other current root file moves into a context directory. Existing
basenames stay. New files take the context prefix from
[Source layout](../../governance/NAMING_CONVENTIONS.md#source-layout).
Directories stay at most three levels under `src/`. No new `index.ts`.

| Directory              | Files                                                                                                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `protocol-value/`      | `protocol-value.ts` (private helpers; not a package export)                                                                                                                                        |
| `adoption/`            | The thirteen `adoption-*` root files                                                                                                                                                               |
| `foundation/`          | The eight `foundation-*` root files, including the grandfathered RPC module                                                                                                                        |
| `inception/`           | `inception.ts`, `inception-common.ts`, `inception-daemon-rpc.ts`                                                                                                                                   |
| `harness/`             | Root `harness*.ts` files, beside the existing `harness-contracts.ts`                                                                                                                               |
| `extension-lifecycle/` | `extension-lifecycle.ts`, next to its contracts file                                                                                                                                               |
| `extension/`           | `extension-sandbox.ts`, `extension-update.ts`, `desktop-extension.ts`, `external-skill-import.ts`                                                                                                  |
| `workspace/`           | Existing-project, feature-intent, bounded-execution, and continuous-loop modules, plus `workspace-daemon-methods.ts`, `workspace-daemon-request-helpers.ts`, and `workspace-slice-daemon-parse.ts` |
| `approved-apply/`      | `approved-apply.ts`                                                                                                                                                                                |
| `daemon/`              | `daemon.ts`                                                                                                                                                                                        |
| `diff/`                | `diff.ts`                                                                                                                                                                                          |
| `task-routing/`        | `task-routing.ts`                                                                                                                                                                                  |
| `knowledge-provider/`  | `knowledge-provider.ts`                                                                                                                                                                            |
| `curated-catalog/`     | `curated-catalog-entry.ts`                                                                                                                                                                         |
| `graph-provider/`      | `graph-provider-entry.ts`                                                                                                                                                                          |
| `nx-graph/`            | `nx-graph-entry.ts`                                                                                                                                                                                |
| `project-health/`      | `project-health-params.ts`                                                                                                                                                                         |
| `engineering-quality/` | `engineering-quality-entry.ts`, beside the existing context                                                                                                                                        |

New directories for code that leaves `index.ts` (except the frozen
subagent block):

| Directory                  | Owns                                                                           |
| -------------------------- | ------------------------------------------------------------------------------ |
| `protocol-value/`          | Private object and scalar parsers                                              |
| `skill/`                   | Catalog, discovery, proposal, evaluation, mutation plan                        |
| `task-summary/`            | Task and session summaries                                                     |
| `task-checkpoint/`         | Checkpoint, redirect, and resume shapes                                        |
| `semantic-ranking/`        | Ranking config and result                                                      |
| `delegation/`              | Profile and delegation                                                         |
| `context-retrieval/`       | Context source and retrieval                                                   |
| `persistent-memory/`       | Memory item, export, and search result                                         |
| `agent-session/`           | Agent session item and export                                                  |
| `security/`                | Finding, adapter, policy, baseline, sandbox, continuous audit                  |
| `workspace-conversation/`  | Workspace conversation record                                                  |
| `engineering-conformance/` | Workflow policy, generic timeline, conformance report (after shared contracts) |
| `workflow-summary/`        | Shared workflow contracts, then variant/duration/trend/repetition/transition   |
| `daemon-read/`             | Read-only daemon RPC contracts, factories, parsers, quality parsers, dispatch  |

`engineering-assessment/` and `engineering-quality/` already exist and
keep their barrels. `neutron/` is not a move target. There is no
`subagent/` directory in this design.

## 5. Current and proposed dependencies

Observed direction on this baseline. Protocol is a sink. Nothing in the
package imports application, validator, CLI, daemon, Desktop, or a
provider SDK.

```mermaid
flowchart BT
  desktop["desktop"] --> protocol["@intentloom/protocol"]
  cli["cli"] --> protocol
  daemonPkg["daemon"] --> protocol
  application["application"] --> protocol
  validator["validator"] --> protocol
  evidence["evidence-analysis and evidence-checker"] --> protocol
```

Inside the package, `index.ts` re-exports sixteen modules and does not
sit in a cycle with them. Neutron imports among `runtime`, `session`,
`graph`, and `mutation` are the allowlist in the topology test. Runtime
imports none of the other three.

```mermaid
flowchart BT
  index["index.ts"] --> extracted["sixteen star-exported modules"]
  index --> local["local validators and daemon RPC"]
  session["neutron/session"] --> runtime["neutron/runtime"]
  graph["neutron/graph"] --> runtime
  mutation["neutron/mutation"] --> runtime
  session --> graph
  session --> mutation
```

Proposed direction after P2. Context modules import
`protocol-value/protocol-value.ts`, `protocol-validation-error.ts`, and
`jsonrpc.ts`. They do not import `index.ts`. The barrel only re-exports,
except for the frozen subagent block. Neutron's arrows stay the
allowlist.

```mermaid
flowchart BT
  index["index.ts barrel + frozen subagent"] --> contexts["context modules"]
  index --> neutron["neutron/ unchanged"]
  contexts --> value["protocol-value/protocol-value.ts"]
  contexts --> error["protocol-validation-error.ts"]
  contexts --> jsonrpc["jsonrpc.ts"]
  transition["workflow-summary-transition"] --> contracts["workflow-summary-contracts"]
  reports["workflow-summary-reports"] --> contracts
  conformance["engineering-conformance-report"] --> contracts
  transition --> value
  reports --> value
  conformance --> value
  session["neutron/session"] --> runtime["neutron/runtime"]
  graph["neutron/graph"] --> runtime
  mutation["neutron/mutation"] --> runtime
  session --> graph
  session --> mutation
```

### B0–B18 dependency DAG

Edges mean “Stage B of the target may start only after Stage B of the
source has merged.” No reverse edge toward `index.ts` is allowed.

```mermaid
flowchart LR
  B0["B0 protocol-value"] --> B1["B1 shared contracts"]
  B0 --> B5
  B0 --> B6
  B0 --> B7
  B0 --> B8
  B0 --> B9
  B0 --> B10
  B0 --> B11
  B0 --> B12
  B0 --> B13
  B0 --> B14
  B0 --> B15
  B0 --> B16
  B0 --> B17
  B0 --> B18
  B1 --> B2["B2 transition"]
  B1 --> B3["B3 reports"]
  B1 --> B4["B4 conformance"]
  B14 --> B18
  B15 --> B18
  B16 --> B18
  B17 --> B18
```

Exact prerequisites:

| Slice   | Depends on  | Why                                                                                                                                         |
| ------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| B0      | —           | Foundation helpers.                                                                                                                         |
| B1      | B0          | `engineeringCaseType` calls `stringValue`.                                                                                                  |
| B2      | B0, B1      | Transition validator needs `WorkflowElapsedMinutes`, `WorkflowTimestampCoverage`, `EngineeringWorkflowCaseType`, and `engineeringCaseType`. |
| B3      | B0, B1      | Reports import the same shared contracts; they do not define them.                                                                          |
| B4      | B0, B1      | Conformance report keeps policy types and validators; it imports `EngineeringWorkflowCaseType` and `engineeringCaseType` from B1.           |
| B5–B13  | B0          | Validators use the private helpers.                                                                                                         |
| B14–B17 | B0          | Daemon-read parsers use the helpers.                                                                                                        |
| B18     | B0, B14–B17 | Dispatch remains after method arms and quality parsers have moved.                                                                          |
| S1      | B0–B18      | Export map names only files that already exist.                                                                                             |
| R1–R4   | S1          | Callers need the keys.                                                                                                                      |
| L1–L7   | R1–R4       | Layout rewrites subpath targets, not hundreds of relative imports.                                                                          |

B2 must not run before B1. The Revision 1 order (transition before
reports/conformance) is rejected because it required reverse imports of
types that still lived in later slices.

A failed parse still throws `ProtocolValidationError` and does not
return a partial object. There is no retry, timeout, or persistence in
this package. Rollback of a slice is reverting that pull request.
Consumers on `@intentloom/protocol` keep compiling while the root
re-exports the moved names.

## 6. Public subpaths

### Exact final `exports` map

This is the complete `package.json` `exports` object after S1 and after
layout path updates for non-Neutron keys. Existing keys stay. New keys
exist only for cross-package relative-import targets that are not
already covered. Extracted barrel modules are **not** given subpaths;
the root barrel re-exports their public names.

```json
{
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity": "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation": "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply": "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval": "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent": "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result": "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc": "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate": "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact": "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view": "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result": "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc": "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo": "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution": "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request": "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result": "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot": "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification": "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result": "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc": "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts"
}
```

S1 may land the new keys while `./approved-apply` still points at
`./src/approved-apply.ts`. L7 updates that target to
`./src/approved-apply/approved-apply.ts` in the same commit as the move.
Neutron targets never change path.

### Justification for each new key

| New key                                                       | Relative target covered          | Why public                                                         |
| ------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------ |
| `./neutron-graph-snapshot`                                    | `neutron/graph/neutron-graph.ts` | `./neutron-graph` is already the RPC module.                       |
| `./neutron-session-activity`                                  | session activity module          | Application and validator relative imports.                        |
| `./neutron-graph-mutation`                                    | graph-mutation evidence module   | Application relative imports.                                      |
| `./neutron-mutation-*` (apply through verification-retry-rpc) | The listed mutation stage files  | Application, validator, and/or tests import them relatively today. |
| `./approved-apply`                                            | `approved-apply.ts`              | Application and tests; not the root barrel.                        |
| `./jsonrpc`                                                   | `jsonrpc.ts`                     | Application, validator, and tests.                                 |
| `./protocol-validation-error`                                 | `protocol-validation-error.ts`   | Application relative imports.                                      |

No subpath for `protocol-value/`, `daemon-read/*`, `workflow-summary/*`,
`security/*`, or other barrel extractions. Those names stay available
only through `@intentloom/protocol`. No subpath for the frozen subagent
block.

Keys follow the existing Neutron style. No milestone code. No key points
at a directory or a new barrel. The topology test's expected
`PACKAGE_EXPORTS` object is updated once to this exact map (with the
pre-layout `./approved-apply` target during S1 if L7 has not landed).

## 7. Compatibility

- **Public API.** The root export **name set** equals the baseline set
  exactly. Star re-exports may become named re-exports only when the
  emitted names are identical. No aliasing rename.
- **Wire format.** The 79 method strings and 108 schema URNs stay
  literals. Field names and `protocolVersion: 1` stay.
- **Errors and rejection precedence.** For every moved or split parser,
  Stage A records the ordered sequence of thrown
  `ProtocolValidationError` code+message pairs on the baseline fixtures.
  Stage B must throw the same codes and messages in the same order for
  those fixtures. A split function may not reorder checks.
- **Serialization.** `serializeRequest` remains `JSON.stringify` of the
  same request object. `parseSerializedRequest` round-trips the same
  bytes. No new envelope and no version bump.
- **Consumers.** CLI, daemon, Desktop, application, validator, tests,
  and the two evidence packages typecheck against the root barrel after
  every slice.

## 8. Slices

Each slice is its own pull request after this design is approved.
Stage A lands characterization in that pull request before the
production move, in an earlier commit on the same branch. Stage B is
the move. A slice that fails its Stage A check does not proceed to the
move.

Shared Stage A for a barrel slice: tests call the moved factories and
parsers with the accepted fixture and with one rejected payload per
baseline rejection (code, message, and precedence). Existing tests count
when they already lock that message. Stage B: move the family into the
named files, leave `export ... from` on the root, import helpers from
`protocol-value/protocol-value.ts`, and lower the `index.ts` quality
baseline in the same commit. The new file stays within 400 effective and
700 physical lines. Forecasts below are measured from the baseline
`index.ts` with `measureProductionSource`. Functions listed in the split
column are divided by named checks so each resulting function is at most
80 lines. The thrown code, message, and check order stay.

Shared Stage A for a layout slice: record the relative import edges into
the files being moved. Stage B: `git mv`, update those edges and the
subpath target paths, and delete the `loose-file` exception rows for the
moved paths. Do not edit function bodies. Do not add a new root file.

Shared Stage A for a retarget slice: `pnpm typecheck` on the baseline.
Stage B: replace relative `packages/protocol/src` imports with the
subpath specifier. No other edit.

### Measured per-slice forecasts

| Slice | Destination file(s)                                                                  | Baseline lines moved                                                                                                                                                                                                                |                                             Forecast new-file effective / physical | Split in that slice                                                                 |
| ----- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------: | ----------------------------------------------------------------------------------- |
| B0    | `protocol-value/protocol-value.ts`                                                   | 380–429                                                                                                                                                                                                                             |                                                                            45 / 50 | None.                                                                               |
| B1    | `workflow-summary/workflow-summary-contracts.ts`                                     | `EngineeringWorkflowCaseType`, `WorkflowTimestampCoverage`, `WorkflowElapsedMinutes`, `engineeringCaseTypes`, `engineeringCaseType`                                                                                                 |                                                                            43 / 45 | None.                                                                               |
| B2    | `workflow-summary/workflow-summary-transition.ts`                                    | 4450–4578                                                                                                                                                                                                                           |                                    127 / 129 before split; each function ≤80 after | `validateWorkflowTransitionIntervalsReport` (112 → ≤80)                             |
| B3    | `workflow-summary/workflow-summary-reports.ts`                                       | 4119–4449 minus B1 types                                                                                                                                                                                                            |                                                                         ≤317 / 331 | None over 80.                                                                       |
| B4    | `engineering-conformance/engineering-conformance-report.ts`                          | 3764–4118 minus B1 symbols                                                                                                                                                                                                          |                                                                         ≤348 / 355 | `validateEngineeringConformanceReport`, `validateEngineeringWorkflowPolicy`         |
| B5    | `workspace-conversation/workspace-conversation-record.ts`                            | 3603–3682                                                                                                                                                                                                                           |                                                                            72 / 80 | None. Subagent block stays in `index.ts`.                                           |
| B6    | `security/security-sandbox.ts`, `security/security-continuous-audit.ts`              | 3386–3602                                                                                                                                                                                                                           |                                     195 / 217 combined, split across the two files | None over 80.                                                                       |
| B7    | `security/security-policy.ts`                                                        | 3214–3385                                                                                                                                                                                                                           |                                                                          157 / 172 | None over 80.                                                                       |
| B8    | `security/security-finding.ts`, `security/security-adapter.ts`                       | 2899–3213                                                                                                                                                                                                                           |                                                                 287 / 315 combined | `validateSecurityFinding`                                                           |
| B9    | `persistent-memory/persistent-memory-item.ts`, `agent-session/agent-session-item.ts` | 2628–2898                                                                                                                                                                                                                           |                                                                 257 / 271 combined | None over 80.                                                                       |
| B10   | `delegation/delegation-profile.ts`, `context-retrieval/context-retrieval.ts`         | 2319–2627                                                                                                                                                                                                                           |                                                                 279 / 309 combined | None over 80.                                                                       |
| B11   | `task-checkpoint/task-checkpoint.ts`, `semantic-ranking/semantic-ranking.ts`         | 2077–2318                                                                                                                                                                                                                           |                                                                 219 / 242 combined | None over 80.                                                                       |
| B12   | `skill/skill-proposal.ts`, `skill/skill-evaluation.ts`                               | 1799–2076                                                                                                                                                                                                                           |                                                                 255 / 278 combined | `validateSkillProposal`                                                             |
| B13   | `task-summary/task-summary.ts`, `skill/skill-catalog.ts`                             | 1503–1798                                                                                                                                                                                                                           |                                                                 270 / 296 combined | None over 80.                                                                       |
| B14   | `daemon-read/daemon-read-project.ts`                                                 | Timeline/doctor/inspect contracts, factories, response parsers, `validateTimelineBounds`, those arms of `parseDaemonRequest`                                                                                                        |    ≤536 / 560 combined source before file split; keep each new file ≤400 effective | Dispatcher arms leave B18.                                                          |
| B15   | `daemon-read/daemon-read-info.ts`, `daemon-read/daemon-read-quality.ts`              | Daemon info and project-diff parsers/factories; **and** private `parseQualityResponse` plus `parseQualityStandardsResponse`, `parseQualityCatalogResponse`, `parseQualityCheckersResponse`, `parseQualityGraphResponse` (1330–1375) |             info/diff portion from 955–1328 and related contracts; quality 42 / 46 | `parseDaemonInfoResponse`; quality helper stays private in `daemon-read-quality.ts` |
| B16   | `daemon-read/daemon-read-memory.ts`                                                  | Security audit, memory search, memory evaluation list                                                                                                                                                                               |                             from remaining daemon-read contracts/factories/parsers | None over 80 beyond the dispatcher arm.                                             |
| B17   | `daemon-read/daemon-read-conformance.ts`, `daemon-read/daemon-read-session.ts`       | Conformance/workflow-summary request types and factories; session get and approved-apply RPC                                                                                                                                        |                                                 from remaining daemon-read surface | None over 80 beyond the dispatcher arm.                                             |
| B18   | `daemon-read/daemon-read-dispatch.ts`                                                | `DaemonRequest`, `DaemonResponse`, `serializeRequest`, `parseSerializedRequest`, remaining `parseDaemonRequest`                                                                                                                     | residual dispatcher after B14–B17; must be ≤400 / 700 and `parseDaemonRequest` ≤80 | Split `parseDaemonRequest` by method group if still >80                             |

When a row says “combined,” the slice may use one or two files as named.
If a single file would exceed 400 effective lines, the slice must use the
two named files. B14 must not leave a file above 400 effective lines.

### Final barrel forecast

Constructed from the baseline by retaining the existing star/named
re-exports, adding one `export *` line per extracted module listed in
section 4, importing helpers for the frozen subagent block, and keeping
lines 3683–3763 in place:

| Metric          |                     Forecast |
| --------------- | ---------------------------: |
| Effective lines |                      **120** |
| Physical lines  |                      **129** |
| Hard budgets    |                    400 / 700 |
| Margin          | 280 effective / 571 physical |

The forecast includes the frozen subagent block (74 effective / 81
physical). Remeasure with `measureProductionSource` after B18; if the
barrel is above 400 / 700, stop and split a re-export group before any
layout slice.

### Slice table (Stage B)

| Slice | Stage B move                                                                                                                   | Notes                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| B0    | Private helpers from lines 380–429 into `protocol-value/protocol-value.ts`. Not exported from the root or `package.json`.      | Avoids a new root loose file and a new exception. |
| B1    | Shared contracts into `workflow-summary/workflow-summary-contracts.ts`.                                                        | Unblocks B2–B4.                                   |
| B2    | Lines 4450–4578 into `workflow-summary/workflow-summary-transition.ts`.                                                        | Imports B1; no reverse barrel import.             |
| B3    | Remaining lines 4119–4449 into `workflow-summary/workflow-summary-reports.ts`.                                                 | Imports B1.                                       |
| B4    | Remaining lines 3764–4118 into `engineering-conformance/engineering-conformance-report.ts`.                                    | Imports B1.                                       |
| B5    | Lines 3603–3682 into `workspace-conversation/workspace-conversation-record.ts`.                                                | Does **not** move lines 3683–3763.                |
| B6    | Lines 3386–3602 into the two security files above.                                                                             |                                                   |
| B7    | Lines 3214–3385 into `security/security-policy.ts`.                                                                            |                                                   |
| B8    | Lines 2899–3213 into the two security files above.                                                                             |                                                   |
| B9    | Lines 2628–2898 into persistent-memory and agent-session files.                                                                |                                                   |
| B10   | Lines 2319–2627 into delegation and context-retrieval files.                                                                   |                                                   |
| B11   | Lines 2077–2318 into task-checkpoint and semantic-ranking files.                                                               |                                                   |
| B12   | Lines 1799–2076 into skill proposal and evaluation files.                                                                      |                                                   |
| B13   | Lines 1503–1798 into task-summary and skill-catalog files.                                                                     |                                                   |
| B14   | Timeline, doctor, and inspect family into `daemon-read-project.ts`.                                                            |                                                   |
| B15   | Daemon info, project diff, and **all quality response parsers** into `daemon-read-info.ts` and `daemon-read-quality.ts`.       | Quality assignment is explicit.                   |
| B16   | Security audit and memory methods into `daemon-read-memory.ts`.                                                                |                                                   |
| B17   | Conformance/workflow request factories and session/approved-apply RPC into the two files above.                                |                                                   |
| B18   | Unions, serialize helpers, and remaining `parseDaemonRequest` into `daemon-read-dispatch.ts`.                                  |                                                   |
| S1    | Set `exports` to the section 6 map (pre-layout `./approved-apply` path allowed). Update the topology expected object to match. | No caller retarget yet.                           |
| R1    | Retarget application relative protocol imports.                                                                                |                                                   |
| R2    | Retarget validator relative protocol imports.                                                                                  |                                                   |
| R3    | Retarget test relative protocol imports.                                                                                       |                                                   |
| R4    | Retarget the two CLI and one daemon relative imports.                                                                          |                                                   |
| L1–L7 | Layout moves as in Revision 1, leaving `workspace-daemon-request.ts` and the six final root files.                             | L7 updates `./approved-apply` target.             |

Order: B0→B18 (respecting the DAG), then S1, then R1–R4, then L1–L7.
A slice may merge with the next one only when every new file stays at or
below 300 effective lines and no function exceeds 80. The default is the
table.

## 9. Alternatives

| Option                                                        | Result                                                                                                                                                                         |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Add subpaths and leave `index.ts` in place                    | Relative imports can move, and the barrel stays at 4,280 lines. Rejected. PR-01 fails.                                                                                         |
| Thin the barrel and leave the 63 loose root files             | Meets the line budget and misses the source layout. Rejected. PR-02 fails.                                                                                                     |
| Place B0 helpers as a new root `protocol-value.ts`            | Adds a loose root file while 63 grandfathered loose files remain, which forces a new exception or a PR-02 failure mid-program. Rejected.                                       |
| Extract shared workflow types inside B2/B3 after transition   | Creates reverse imports or duplicate types. Rejected. B1 extracts contracts first.                                                                                             |
| Move `NeutronSubagentTaskRecord` to `subagent/` and re-export | Fails the topology assertion that `index.ts` contain `export interface NeutronSubagentTaskRecord`. Rejected for P2.                                                            |
| Give every extracted module a package subpath                 | Unnecessary public surface. Rejected. Only relative-import targets get keys.                                                                                                   |
| Move Neutron files into new directories                       | Breaks the R4B allowlists. Rejected.                                                                                                                                           |
| Drop root names once a subpath exists                         | Breaks root barrel consumers. Rejected. Exact name set stays.                                                                                                                  |
| Publish `@intentloom/protocol`                                | Contradicts ADR-0008. Rejected.                                                                                                                                                |
| This Revision 2 sequence                                      | B0 in a context dir, shared contracts before transition, frozen subagent in the barrel, quality parsers in B15, exact export map, then retarget and layout. Accepted proposal. |

## 10. Security, privacy, and accessibility

The trust boundary does not move. Callers still pass untrusted JSON.
Parsers stay fail-closed. The risk in a move is a branch that used to
throw and then accepts the payload. Stage A locks the rejection message
before the move. No slice reads the filesystem, opens a socket, or
stores a credential. Privacy impact is none: no new field is serialized
and no telemetry is added. Accessibility impact is none: this package
has no interactive surface, so [Accessibility](../../governance/ACCESSIBILITY.md)
has no UI criterion to apply.

`ProtocolValidationError` codes stay `-32600` (invalid request),
`-32601` (method not found), and `-32602` (invalid params), matching
ADR-0008.

## 11. SWOT, RACI, RAID, and Owner decision

**Strengths.** The barrel line count matches the grandfathered baseline.
Protocol cycles are already gone. Sixteen modules are already
star-exported. Neutron's topology test is an executable allowlist. The
final-barrel forecast is 120 / 129.

**Weaknesses.** The root still contains the read-only dispatcher and the
frozen subagent block. Sixty-three loose files sit beside it.
Twenty-four relative targets have no subpath until S1.

**Opportunities.** The same export-only barrel pattern that closed P1
applies here, with a smaller public surface and no UI.

**Threats.** A layout pull request that forgets a relative import fails
typecheck. A parser split that edits a message or reorders checks fails
characterization. Widening the Neutron allowlist to move the subagent
block would undo R4B.

**Decision.** Proceed with Revision 2 sections 4–8. Deferring P2 leaves
the 4,280-line barrel as the package entry for every consumer.

### Owner decision matrix

| Decision           | When to choose it                                                                            | Effect                                                                                  |
| ------------------ | -------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Approve Revision 2 | PR-01–PR-09, the B0–B18 DAG, the exact export map, and the frozen subagent rule are accepted | Authorizes separate implementation PRs starting at B0; this PR still does not implement |
| Request changes    | A slice forecast, export key, or topology rule is wrong or incomplete                        | Design PR stays open; no implementation                                                 |
| Reject             | Prefer leaving the god barrel, or require a topology-test change in the same program         | P2 stays unstarted; document the reason in Duty Watch                                   |

| Deliverable               | Responsible     | Accountable   | Consulted            | Informed    |
| ------------------------- | --------------- | ------------- | -------------------- | ----------- |
| This design (Revision 2)  | AI coding agent | Project Owner | Independent reviewer | Maintainers |
| Each implementation slice | AI coding agent | Project Owner | Independent reviewer | Maintainers |

One person may hold more than one role. The Owner merges. The
independent reviewer reads the characterization and the production diff.
No personal names are assigned.

Estimates are T-shirt sizes for agent execution, not calendar dates.
Discovery and this design are size S. Each B slice is S. S1 is S. R1 is
M. R2 is S. R3 is M. R4 and each L slice are S. Human review is one pass
per pull request. Confidence is medium: B14 file splitting and B18
dispatcher reduction are the slices most likely to need a correction.
Assumptions: the baseline SHA is still the merge base when
implementation starts; if `main` has moved, remeasure `index.ts` and the
relative-target set before B0.

```text
Risk: A parser split accepts a payload the baseline rejected, or reorders checks.
Cause: A branch of parseDaemonRequest, parseQualityResponse, or a validate* function is dropped or reordered.
Potential impact: A daemon caller receives a success result for an invalid request, or a different error message.
Likelihood: low if Stage A locks code, message, and precedence; medium if a slice skips Stage A.
Severity: high for the wire contract.
Mitigation: Stage A asserts ordered code+message pairs before Stage B. The slice does not change copy or check order.
Contingency: Revert that pull request.
Responsible: AI coding agent for the slice.
Trigger: A characterization assertion fails, or review finds a message or order diff.
Status: open until B18 merges.

Risk: B0 adds a root loose file or a new exception.
Cause: Helpers land as src/protocol-value.ts while 63 loose files remain.
Potential impact: file-name check fails, or the exception list grows.
Likelihood: low under Revision 2 (context directory).
Severity: medium.
Mitigation: B0 writes protocol-value/protocol-value.ts only.
Contingency: Revert B0.
Responsible: AI coding agent for B0.
Trigger: A new loose-file or exception entry appears.
Status: open until B0 merges.

Risk: Layout or retarget creates a protocol import cycle.
Cause: A moved module imports index.ts.
Potential impact: pnpm deps:check fails, or a new exception is proposed.
Likelihood: low.
Severity: medium.
Mitigation: New modules import protocol-value/protocol-value.ts and protocol-validation-error.ts, never index.ts.
Contingency: Revert the slice. Do not add a dependency exception.
Responsible: AI coding agent for the slice.
Trigger: deps:check reports a protocol component.
Status: open until L7 merges.

Risk: The Neutron topology test is edited to allow moving NeutronSubagentTaskRecord or a new neutron file.
Cause: A slice tries to satisfy PR-01 by relocating the subagent block or widening allowlists.
Potential impact: R4B stops being an executable allowlist.
Likelihood: low if PR-03 is the review check.
Severity: high for the architecture ratchet.
Mitigation: Subagent block stays in index.ts. ./neutron-graph stays on the RPC file. Export-map assertion may change only to the section 6 object.
Contingency: Revert the test edit and the move.
Responsible: Independent reviewer.
Trigger: The topology diff changes an allowlist other than PACKAGE_EXPORTS matching section 6.
Status: open until P2 completes.
```

Issue: none open against this baseline. The P1A "48" figure is a
measurement gap, not a defect in `main`. It is closed by the 47-file
recount in section 2.

Dependencies: merged P1, merged AFS-5, and this design. P3 can start
only after P2's barrel gate is met, and this document does not start P3.

## 12. Residuals, rollback, and completion

These stay outside the P2 gate:

- The frozen subagent block in `index.ts` (74 effective / 81 physical on
  this baseline), required by the topology test.
- `foundation-daemon-rpc.ts` at 473 / 525, still grandfathered after L2
  updates its path.
- `parseWorkspaceDaemonRequest` at 195 lines in the root union file.
- The three adoption parse functions at 121, 94, and 88 lines.
- `engineering-assessment/common.ts` and `engineering-quality/common.ts`.
- Thirty-seven functions in the 41–80 band.
- Neutron session RPC at 271 effective lines, inside the frozen tree.

A later slice may split the three adoption parsers and
`parseWorkspaceDaemonRequest`, or relocate the subagent block after an
Owner-approved topology-test change. Those slices are not required for
PR-01 through PR-09.

Rollback of any implementation slice is `git revert` of that pull
request. There is no data migration. Partial progress is safe while the
root re-exports every moved name. Do not revert AFS-5 or the Neutron
topology in order to finish a slice.

P2 is complete when PR-01 through PR-09 hold on `main`, the `index.ts`
quality exception is gone, the protocol `loose-file` exceptions are gone
except for the six root files section 4 keeps, the final barrel is at or
below 400 / 700 on a fresh `measureProductionSource` reading, and
`DUTY_WATCH.md` records the implementation handoff. Until then,
`PROJECT_STATE.md` says the design is in review or, after merge, that
implementation has not started until the Owner asks for B0.

## 13. What this pull request does not do

This pull request revises the design (Revision 2) and updates the
handoff. It does not move source, add a subpath, add a test, add a
dependency, start B0, or merge itself.
