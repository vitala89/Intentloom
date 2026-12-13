# Protocol package stabilization

**Status.** Proposed for Project Owner review. The Owner authorized P2
discovery and this Design First document on 2026-12-13. Implementation
requires this design to be merged and explicitly approved. This pull
request does not approve itself.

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

| ID    | Acceptance criterion                                                                                                                                                                                                                                                  |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PR-01 | `packages/protocol/src/index.ts` is at or below 400 effective lines and 700 physical lines. Its export names are a superset of the names exported on this baseline.                                                                                                   |
| PR-02 | At most eight tracked files sit directly under `src/` besides `index.ts`. The files that remain are the ones named in section 4.                                                                                                                                      |
| PR-03 | `tests/protocol-neutron.topology.test.ts` still passes. Its Neutron directory lists, cross-subfeature edges, mutation-stage edges, schema URNs, and the four Neutron subpath targets are unchanged. The export-map assertion grows only by the subpaths in section 6. |
| PR-04 | There is no `packages/protocol/src/neutron/index.ts`. No new `index.ts` appears under any context. The two existing context barrels, `engineering-assessment/index.ts` and `engineering-quality/index.ts`, stay.                                                      |
| PR-05 | `pnpm deps:check` reports no cycle and no layer violation in `packages/protocol/src`. `docs/governance/dependency-exceptions.json` gains no protocol entry.                                                                                                           |
| PR-06 | Versioned method strings, schema URNs, JSON-RPC error codes, and `ProtocolValidationError` messages used by current tests stay byte-for-byte. Serialization remains `JSON.stringify` of the same shapes.                                                              |
| PR-07 | Every file outside the package that imports `packages/protocol/src/**` by a relative path imports a package subpath instead.                                                                                                                                          |
| PR-08 | `pnpm verify` passes on each implementation pull request. Undo U4, Desktop Undo U5, P3 through P6, and AFS-6 stay unstarted. No new dependency is added.                                                                                                              |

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
current stage directories. The subagent task record in the root barrel
is a client-visible record. It does not move under `neutron/`, because
that would add a file the topology test does not list.

Proposed root, seven files, which is within the eight-file allowance:

```text
packages/protocol/src/
  index.ts                          re-export barrel only
  jsonrpc.ts                        package-wide JSON-RPC envelope
  protocol-validation-error.ts      package-wide error contract
  protocol-value.ts                 unexported object and scalar parsers
  model-adapter.ts                  existing subpath target
  engineering-assessment.ts         existing subpath target
  engineering-quality.ts            existing subpath target
  workspace-daemon-request.ts       package-wide request union
```

`protocol-value.ts` is new. It receives the six private helpers. It is
not exported from the root barrel. `workspace-daemon-request.ts` stays
at the root because it is the package-wide union and moving it does not
shrink the barrel.

Every other current root file moves into a context directory. Existing
basenames stay. New files take the context prefix from
[Source layout](../../governance/NAMING_CONVENTIONS.md#source-layout).
Directories stay at most three levels under `src/`. No new `index.ts`.

| Directory              | Files                                                                                                                                                                                              |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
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

New directories for code that leaves `index.ts`:

| Directory                  | Owns                                                                   |
| -------------------------- | ---------------------------------------------------------------------- |
| `skill/`                   | Catalog, discovery, proposal, evaluation, mutation plan                |
| `task-summary/`            | Task and session summaries                                             |
| `task-checkpoint/`         | Checkpoint, redirect, and resume shapes                                |
| `semantic-ranking/`        | Ranking config and result                                              |
| `delegation/`              | Profile and delegation                                                 |
| `context-retrieval/`       | Context source and retrieval                                           |
| `persistent-memory/`       | Memory item, export, and search result                                 |
| `agent-session/`           | Agent session item and export                                          |
| `security/`                | Finding, adapter, policy, baseline, sandbox, continuous audit          |
| `workspace-conversation/`  | Workspace conversation record                                          |
| `subagent/`                | `NeutronSubagentTaskRecord`, outside `neutron/`                        |
| `engineering-conformance/` | Workflow policy, generic timeline, conformance report                  |
| `workflow-summary/`        | Variant, duration, trend, repetition, and transition reports           |
| `daemon-read/`             | Read-only daemon RPC contracts, factories, parsers, and the dispatcher |

`engineering-assessment/` and `engineering-quality/` already exist and
keep their barrels. `neutron/` is not a move target.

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

Proposed direction. Context modules import `protocol-value.ts`,
`protocol-validation-error.ts`, and `jsonrpc.ts`. They do not import
`index.ts`. The barrel only re-exports. Neutron's arrows stay the
allowlist.

```mermaid
flowchart BT
  index["index.ts barrel"] --> contexts["context modules"]
  index --> neutron["neutron/ unchanged"]
  contexts --> value["protocol-value.ts"]
  contexts --> error["protocol-validation-error.ts"]
  contexts --> jsonrpc["jsonrpc.ts"]
  session["neutron/session"] --> runtime["neutron/runtime"]
  graph["neutron/graph"] --> runtime
  mutation["neutron/mutation"] --> runtime
  session --> graph
  session --> mutation
```

A failed parse still throws `ProtocolValidationError` and does not
return a partial object. There is no retry, timeout, or persistence in
this package. Rollback of a slice is reverting that pull request.
Consumers on `@intentloom/protocol` keep compiling while the root
re-exports the moved names.

## 6. Public subpaths

Existing keys stay, including their target files. `./neutron-graph`
points at `neutron-graph-rpc.ts`. Relative imports of the snapshot
module point at `neutron-graph.ts`, so the snapshot needs its own key.
The topology test compares `package.json` `exports` with an exact
object. The subpath slice updates that expected object. It does not
change Neutron directories, edges, URNs, or the four Neutron target
paths.

| Key                                            | Target                                                                            | Why this key                                                            |
| ---------------------------------------------- | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `.`                                            | `src/index.ts`                                                                    | Already public. Root compatibility surface.                             |
| `./model-adapter`                              | `src/model-adapter.ts`                                                            | Already public.                                                         |
| `./neutron-runtime`                            | `src/neutron/runtime/neutron-runtime.ts`                                          | Already public. 69 application relative sites.                          |
| `./neutron-mutation`                           | `src/neutron/mutation/neutron-mutation.ts`                                        | Already public.                                                         |
| `./neutron-session`                            | `src/neutron/session/neutron-session-rpc.ts`                                      | Already public. Desktop imports it.                                     |
| `./neutron-graph`                              | `src/neutron/graph/neutron-graph-rpc.ts`                                          | Already public. Stays the RPC module.                                   |
| `./engineering-assessment`                     | `src/engineering-assessment.ts`                                                   | Already public.                                                         |
| `./engineering-quality`                        | `src/engineering-quality.ts`                                                      | Already public.                                                         |
| `./neutron-graph-snapshot`                     | `src/neutron/graph/neutron-graph.ts`                                              | Relative target is the snapshot module, and `./neutron-graph` is taken. |
| `./neutron-session-activity`                   | `src/neutron/session/neutron-session-activity.ts`                                 | Application and validator relative imports.                             |
| `./neutron-graph-mutation`                     | `src/neutron/mutation/neutron-graph-mutation.ts`                                  | Application relative imports.                                           |
| `./neutron-mutation-apply`                     | `src/neutron/mutation/apply/neutron-mutation-apply.ts`                            | Application, validator, and tests.                                      |
| `./neutron-mutation-approval`                  | `src/neutron/mutation/approval/neutron-mutation-approval.ts`                      | Application and validator.                                              |
| `./neutron-mutation-approval-intent`           | `src/neutron/mutation/approval/neutron-mutation-approval-intent.ts`               | Application, validator, and tests.                                      |
| `./neutron-mutation-approve-apply-result`      | `src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts`          | Application relative imports.                                           |
| `./neutron-mutation-approve-apply-rpc`         | `src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts`             | Application relative imports.                                           |
| `./neutron-mutation-proposal-candidate`        | `src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts`            | Application, validator, and tests.                                      |
| `./neutron-mutation-review-artifact`           | `src/neutron/mutation/review/neutron-mutation-review-artifact.ts`                 | Application, validator, and tests.                                      |
| `./neutron-mutation-review-view`               | `src/neutron/mutation/review/neutron-mutation-review-view.ts`                     | Application, validator, and tests.                                      |
| `./neutron-mutation-status-result`             | `src/neutron/mutation/status/neutron-mutation-status-result.ts`                   | Application relative imports.                                           |
| `./neutron-mutation-status-rpc`                | `src/neutron/mutation/status/neutron-mutation-status-rpc.ts`                      | Application relative imports.                                           |
| `./neutron-mutation-undo`                      | `src/neutron/mutation/undo/neutron-mutation-undo.ts`                              | Application and tests.                                                  |
| `./neutron-mutation-undo-execution`            | `src/neutron/mutation/undo/neutron-mutation-undo-execution.ts`                    | Application relative imports.                                           |
| `./neutron-mutation-undo-request`              | `src/neutron/mutation/undo/neutron-mutation-undo-request.ts`                      | Application and tests.                                                  |
| `./neutron-mutation-undo-result`               | `src/neutron/mutation/undo/neutron-mutation-undo-result.ts`                       | Application relative imports.                                           |
| `./neutron-mutation-undo-snapshot`             | `src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts`                     | Application and validator.                                              |
| `./neutron-mutation-verification`              | `src/neutron/mutation/verification/neutron-mutation-verification.ts`              | Application and validator.                                              |
| `./neutron-mutation-verification-retry-result` | `src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts` | Application relative imports.                                           |
| `./neutron-mutation-verification-retry-rpc`    | `src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts`    | Application and tests.                                                  |
| `./approved-apply`                             | `src/approved-apply.ts`                                                           | Application and tests. Not the root barrel.                             |
| `./jsonrpc`                                    | `src/jsonrpc.ts`                                                                  | Application, validator, and tests.                                      |
| `./protocol-validation-error`                  | `src/protocol-validation-error.ts`                                                | Application relative imports.                                           |

Keys follow the existing Neutron style: the file stem, with a qualifier
when the stem would collide. No milestone code appears in a key. No key
points at a directory or a new barrel.

Layout slices may change a non-Neutron target path in the same commit
as the move. The key stays. Neutron targets in this table do not change
path. After layout, `./approved-apply` points at
`src/approved-apply/approved-apply.ts`, and the same pattern applies to
the other moved non-Neutron files. The subpath slice lands before those
moves, while the files are still at the paths in the table.

Modules extracted from `index.ts` get a subpath in the slice that
creates them, using the new file stem. The root barrel keeps
re-exporting those names so existing `@intentloom/protocol` imports
keep working.

## 7. Compatibility

- **Public API.** Every name exported from the root on this baseline
  remains exported from the root. Star re-exports may become named
  re-exports only when the name set is identical. Subpath keys that
  exist today keep their current targets through the barrel slices.
- **Wire format.** The 79 method strings and 108 schema URNs stay
  literals. Field names and `protocolVersion: 1` stay. `serializeRequest`
  still returns `JSON.stringify` of the request object.
- **Errors.** `ProtocolValidationError` still carries `-32600`,
  `-32601`, or `-32602`. Messages asserted by tests stay identical,
  including the interpolated field names. A split function must throw
  the same code and message the original branch threw.
- **Serialization.** No new envelope, no version bump, and no second
  parser for an existing method.

Consumers that import `@intentloom/protocol` are CLI, daemon, Desktop,
application, validator, tests, and the two evidence packages. They are
the compatibility suite. `pnpm typecheck` is the check that a name was
not dropped.

## 8. Slices

Each slice is its own pull request after this design is approved.
Stage A lands characterization in that pull request before the
production move, in an earlier commit on the same branch. Stage B is
the move. A slice that fails its Stage A check does not proceed to the
move.

Shared Stage A for a barrel slice: tests call the moved factories and
parsers with the accepted fixture and with one rejected payload per
`ProtocolValidationError` message that function throws. Existing tests
count when they already lock that message. Stage B: move the family
into the named files, leave `export ... from` on the root, import
helpers from `protocol-value.ts`, and lower the `index.ts` quality
baseline in the same commit. The new file stays within 400 effective
and 700 physical lines. Functions listed in the split column are
divided by named checks so each resulting function is at most 80 lines.
The thrown code and message stay.

Shared Stage A for a layout slice: record the relative import edges
into the files being moved. Stage B: `git mv`, update those edges and
the subpath target paths, and delete the `loose-file` exception rows
for the moved paths. Do not edit function bodies.

Shared Stage A for a retarget slice: `pnpm typecheck` on the baseline.
Stage B: replace relative `packages/protocol/src` imports with the
subpath specifier. No other edit.

| Slice | Stage B move                                                                                                                                                                                                    | Split in that slice                                                                                                                      |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| B0    | Private helpers from lines 380–429 into `protocol-value.ts`. Not exported from the root.                                                                                                                        | None. Each helper is short.                                                                                                              |
| B1    | Lines 4450–4578 into `workflow-summary/workflow-summary-transition.ts`.                                                                                                                                         | `validateWorkflowTransitionIntervalsReport`                                                                                              |
| B2    | Lines 4119–4449 into `workflow-summary/workflow-summary-reports.ts`.                                                                                                                                            | None over 80.                                                                                                                            |
| B3    | Lines 3764–4118 into `engineering-conformance/engineering-conformance-report.ts`.                                                                                                                               | `validateEngineeringConformanceReport`, `validateEngineeringWorkflowPolicy`                                                              |
| B4    | Lines 3603–3682 into `workspace-conversation/workspace-conversation-record.ts`. Lines 3683–3763 into `subagent/subagent-task-record.ts`.                                                                        | None over 80.                                                                                                                            |
| B5    | Sandbox and continuous-audit declarations, lines 3386–3602, into `security/security-sandbox.ts` and `security/security-continuous-audit.ts`.                                                                    | None over 80.                                                                                                                            |
| B6    | Security policy and baseline, lines 3214–3385, into `security/security-policy.ts`.                                                                                                                              | None over 80.                                                                                                                            |
| B7    | Finding, coverage, SARIF, and adapter, lines 2899–3213, into `security/security-finding.ts` and `security/security-adapter.ts`.                                                                                 | `validateSecurityFinding`                                                                                                                |
| B8    | Persistent memory and agent session, lines 2628–2898, into `persistent-memory/persistent-memory-item.ts` and `agent-session/agent-session-item.ts`.                                                             | None over 80. `validatePersistentMemoryItem` is 79 lines and stays one function.                                                         |
| B9    | Delegation and context retrieval, lines 2319–2627, into `delegation/delegation-profile.ts` and `context-retrieval/context-retrieval.ts`.                                                                        | None over 80.                                                                                                                            |
| B10   | Checkpoint and semantic ranking, lines 2077–2318, into `task-checkpoint/task-checkpoint.ts` and `semantic-ranking/semantic-ranking.ts`.                                                                         | None over 80.                                                                                                                            |
| B11   | Skill proposal, evaluation, and mutation plan, lines 1799–2076, into `skill/skill-proposal.ts` and `skill/skill-evaluation.ts`.                                                                                 | `validateSkillProposal`                                                                                                                  |
| B12   | Task summary and skill catalog, lines 1503–1798, into `task-summary/task-summary.ts` and `skill/skill-catalog.ts`.                                                                                              | None over 80.                                                                                                                            |
| B13   | Timeline, doctor, and inspect contracts, factories, and response parsers, including `validateTimelineBounds` and each function's arm of `parseDaemonRequest`. Destination `daemon-read/daemon-read-project.ts`. | The timeline and doctor arms leave the dispatcher. The dispatcher itself is split in B18.                                                |
| B14   | Daemon info and project diff, same pattern, into `daemon-read/daemon-read-info.ts`.                                                                                                                             | `parseDaemonInfoResponse`                                                                                                                |
| B15   | Security audit, memory search, and memory evaluation list, into `daemon-read/daemon-read-memory.ts`.                                                                                                            | None over 80 beyond the dispatcher arm.                                                                                                  |
| B16   | Engineering conformance and workflow-summary request types and factories, into `daemon-read/daemon-read-conformance.ts`. The report validators already moved in B2 and B3.                                      | None over 80 beyond the dispatcher arm.                                                                                                  |
| B17   | Session get and approved-apply RPC, into `daemon-read/daemon-read-session.ts`.                                                                                                                                  | None over 80 beyond the dispatcher arm.                                                                                                  |
| B18   | `DaemonRequest`, `DaemonResponse`, `serializeRequest`, `parseSerializedRequest`, and the remaining `parseDaemonRequest`. Destination `daemon-read/daemon-read-dispatch.ts`.                                     | `parseDaemonRequest` must be at most 80 lines after the arms have moved. If it is still longer, split by method group inside this slice. |
| S1    | Add the new subpath keys in section 6. Update the topology test's expected export map to that exact object. Do not retarget callers yet.                                                                        | None.                                                                                                                                    |
| R1    | Retarget application relative protocol imports to subpaths.                                                                                                                                                     | None.                                                                                                                                    |
| R2    | Retarget validator relative protocol imports to subpaths.                                                                                                                                                       | None.                                                                                                                                    |
| R3    | Retarget test relative protocol imports to subpaths.                                                                                                                                                            | None.                                                                                                                                    |
| R4    | Retarget the two CLI and one daemon relative imports.                                                                                                                                                           | None.                                                                                                                                    |
| L1    | Move `adoption-*` into `adoption/`.                                                                                                                                                                             | None.                                                                                                                                    |
| L2    | Move `foundation-*` into `foundation/`. Update the quality-exception path for `foundation-daemon-rpc.ts`. Do not grow that file.                                                                                | None.                                                                                                                                    |
| L3    | Move `inception*` into `inception/`.                                                                                                                                                                            | None.                                                                                                                                    |
| L4    | Move root `harness*.ts` into `harness/`.                                                                                                                                                                        | None.                                                                                                                                    |
| L5    | Move `extension-lifecycle.ts` into `extension-lifecycle/`. Move the other extension root files into `extension/`.                                                                                               | None.                                                                                                                                    |
| L6    | Move the workspace family listed in section 4 into `workspace/`. Leave `workspace-daemon-request.ts` at the root.                                                                                               | None.                                                                                                                                    |
| L7    | Move the remaining singleton root modules listed in section 4.                                                                                                                                                  | None.                                                                                                                                    |

Barrel slices run from B0 through B18 before S1, so new modules exist
before their subpaths are added. S1 may add a key for each new module
in the same pull request as the table above, or each B slice may add
its own key. Prefer adding the key in the B slice that creates the
file, and keep S1 for the twenty-four existing targets. Retarget slices
run after S1 and after the B slices, and before layout, so layout
edits subpath targets instead of hundreds of relative paths.
Layout order is L1 through L7.

A slice may merge with the next one only when the combined new file
would stay at or below 300 effective lines and no function would exceed 80. The default is the table.

## 9. Alternatives

| Option                                            | Result                                                                                                                         |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Add subpaths and leave `index.ts` in place        | Relative imports can move, and the barrel stays at 4,280 lines. Rejected. PR-01 fails.                                         |
| Thin the barrel and leave the 63 loose root files | Meets the line budget and misses the source layout. Rejected. PR-02 fails.                                                     |
| Move Neutron files into the new directories       | Breaks the R4B allowlists. Rejected.                                                                                           |
| Drop root names once a subpath exists             | Breaks CLI, daemon, Desktop, and application imports of `@intentloom/protocol` in the same release. Rejected. Root names stay. |
| Publish `@intentloom/protocol`                    | Contradicts ADR-0008. Rejected.                                                                                                |
| This sequence                                     | Barrel, then subpaths, then retarget, then layout. Accepted proposal.                                                          |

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

## 11. SWOT, RACI, and RAID

**Strengths.** The barrel line count matches the grandfathered baseline.
Protocol cycles are already gone. Sixteen modules are already
star-exported. Neutron's topology test is an executable allowlist.

**Weaknesses.** The root still contains 86 functions and the read-only
dispatcher. Sixty-three loose files sit beside it. Twenty-four relative
targets have no subpath.

**Opportunities.** The same export-only barrel pattern that closed P1
applies here, with a smaller public surface and no UI.

**Threats.** A layout pull request that forgets a relative import fails
typecheck. A parser split that edits a message fails the
characterization. Widening the Neutron allowlist to make a move easier
would undo R4B.

**Decision.** Proceed with section 8. Deferring P2 leaves the 4,280-line
barrel as the package entry for every consumer.

| Deliverable               | Responsible     | Accountable   | Consulted            | Informed    |
| ------------------------- | --------------- | ------------- | -------------------- | ----------- |
| This design               | AI coding agent | Project Owner | Independent reviewer | Maintainers |
| Each implementation slice | AI coding agent | Project Owner | Independent reviewer | Maintainers |

One person may hold more than one role. The Owner merges. The
independent reviewer reads the characterization and the production diff.
No personal names are assigned.

Estimates are T-shirt sizes for agent execution, not calendar dates.
Discovery and this design are size S and are this pull request. Each B
slice is S. S1 is S. R1 is M because application has 259 relative sites.
R2 is S. R3 is M because tests have 103 sites. R4, and each L slice, are
S. Human review is one pass per pull request. Confidence is medium: the
dispatcher split in B18 is the slice most likely to need a correction.
Assumptions: the baseline SHA is still the merge base when
implementation starts; if `main` has moved, remeasure `index.ts` and the
relative-target set before B0.

```text
Risk: A parser split accepts a payload the baseline rejected.
Cause: A branch of parseDaemonRequest or a validate* function is dropped during the move.
Potential impact: A daemon caller receives a success result for an invalid request.
Likelihood: low if Stage A lists every thrown message, medium if a slice skips Stage A.
Severity: high for the wire contract.
Mitigation: Stage A asserts code and message before Stage B. The slice does not change copy.
Contingency: Revert that pull request.
Responsible: AI coding agent for the slice.
Trigger: A characterization assertion fails, or review finds a message diff.
Status: open until B18 merges.

Risk: Layout or retarget creates a protocol import cycle.
Cause: A moved module imports index.ts, or index.ts both re-exports and is imported by that module.
Potential impact: pnpm deps:check fails, or a new exception is proposed.
Likelihood: low. The current graph has no protocol cycle, and the rule is explicit.
Severity: medium.
Mitigation: New modules import protocol-value.ts and protocol-validation-error.ts, never index.ts.
Contingency: Revert the slice. Do not add a dependency exception.
Responsible: AI coding agent for the slice.
Trigger: deps:check reports a protocol component.
Status: open until L7 merges.

Risk: The Neutron topology test is edited to allow a new edge or a new neutron file.
Cause: A slice tries to place the subagent record under neutron/ or to retarget ./neutron-graph.
Potential impact: R4B stops being an executable allowlist.
Likelihood: low if PR-03 is the review check.
Severity: high for the architecture ratchet.
Mitigation: Subagent record lives in subagent/. ./neutron-graph stays on the RPC file.
Contingency: Revert the test edit and the move.
Responsible: Independent reviewer.
Trigger: The topology diff changes an allowlist other than the export map.
Status: open until the last Neutron-adjacent subpath slice merges.
```

Issue: none open against this baseline. The P1A "48" figure is a
measurement gap, not a defect in `main`. It is closed by the 47-file
recount in section 2.

Dependencies: merged P1, merged AFS-5, and this design. P3 can start
only after P2's barrel gate is met, and this document does not start P3.

## 12. Residuals, rollback, and completion

These stay outside the P2 gate:

- `foundation-daemon-rpc.ts` at 473 / 525, still grandfathered after L2
  updates its path.
- `parseWorkspaceDaemonRequest` at 195 lines in the root union file.
- The three adoption parse functions at 121, 94, and 88 lines.
- `engineering-assessment/common.ts` and `engineering-quality/common.ts`.
- Thirty-seven functions in the 41–80 band.
- Neutron session RPC at 271 effective lines, inside the frozen tree.

A later slice may split the three adoption parsers and
`parseWorkspaceDaemonRequest`. That slice is not required for PR-01
through PR-08. It needs its own characterization because it edits
parser bodies that this design only moves or leaves in place.

Rollback of any implementation slice is `git revert` of that pull
request. There is no data migration. Partial progress is safe while the
root re-exports every moved name. Do not revert AFS-5 or the Neutron
topology in order to finish a slice.

P2 is complete when PR-01 through PR-08 hold on `main`, the
`index.ts` quality exception is gone, the protocol `loose-file`
exceptions are gone except for any root file section 4 keeps, and
`DUTY_WATCH.md` records the implementation handoff. Until then,
`PROJECT_STATE.md` says the design is in review or, after merge, that
implementation has not started until the Owner asks for B0.

## 13. What this pull request does not do

This pull request adds the design and updates the program status, the
project state, and the duty watch. It does not move source, add a
subpath, add a test, add a dependency, or start B0.
