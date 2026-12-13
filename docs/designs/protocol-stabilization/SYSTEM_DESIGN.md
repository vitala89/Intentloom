# Protocol package stabilization

**Status.** Proposed for Project Owner review. **Revision 3**
(2026-12-13) completes the B-slice dependency DAG on top of accepted
Revision 2: shared `TrustClass` / `RetentionState` before consumers,
Security Finding before Security Policy, a symbol-level dependency
graph including type-only edges, intermediate extraction SCC proofs,
and updated slice order, budgets, and barrel forecast. Revision 2
decisions that stay: B0 in `protocol-value/`, frozen
`NeutronSubagentTaskRecord` in `index.ts`, quality parsers in the
daemon-read quality file, exact export map, exact public-API and
rejection locks. The Owner authorized P2 discovery and Design First on
2026-12-13. Implementation requires this design to be merged and
explicitly approved. This pull request does not approve itself.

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
specifies. Do not move a file that already lives under `neutron/`.

### NeutronSubagentTaskRecord (frozen, unchanged from Revision 2)

`tests/protocol-neutron.topology.test.ts` requires `index.ts` to contain
the exact text `export interface NeutronSubagentTaskRecord`, to keep
`export * from "./workspace-daemon-request.js"`, and not to import from
`"./neutron/`. The entire subagent block (baseline lines 3683–3763)
stays in `index.ts`. No `subagent/` directory.

### Final root (six files besides `index.ts`, unchanged)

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

B0 still places helpers at `protocol-value/protocol-value.ts`, not as a
root loose file.

Layout directories from Revision 2 stay, with one addition:

| Directory                  | Owns                                                            |
| -------------------------- | --------------------------------------------------------------- |
| `lifecycle/`               | Shared `TrustClass` and `RetentionState` contracts (Revision 3) |
| `protocol-value/`          | Private object and scalar parsers                               |
| `skill/`                   | Catalog, discovery, proposal, evaluation, mutation plan         |
| `task-summary/`            | Task and session summaries                                      |
| `task-checkpoint/`         | Checkpoint, redirect, and resume shapes                         |
| `semantic-ranking/`        | Ranking config and result                                       |
| `delegation/`              | Profile and delegation                                          |
| `context-retrieval/`       | Context source and retrieval                                    |
| `persistent-memory/`       | Memory item, export, and search result                          |
| `agent-session/`           | Agent session item and export                                   |
| `security/`                | Finding, adapter, policy, baseline, sandbox, continuous audit   |
| `workspace-conversation/`  | Workspace conversation record                                   |
| `engineering-conformance/` | Workflow policy, generic timeline, conformance report           |
| `workflow-summary/`        | Shared workflow contracts, then reports and transition          |
| `daemon-read/`             | Read-only daemon RPC surface, quality parsers, dispatch         |

Adoption, foundation, inception, harness, extension, workspace, and the
other singleton layout directories from Revision 2 are unchanged. There
is still no `subagent/` directory.

## 5. Current and proposed dependencies

Package-level direction is unchanged from Revision 2: protocol is a
sink. Proposed internal direction:

```mermaid
flowchart BT
  index["index.ts barrel + frozen subagent"] --> contexts["context modules"]
  index --> neutron["neutron/ unchanged"]
  contexts --> value["protocol-value/protocol-value.ts"]
  contexts --> error["protocol-validation-error.ts"]
  contexts --> jsonrpc["jsonrpc.ts"]
  finding["security-finding"] --> lifecycle["lifecycle-contracts"]
  policy["security-policy"] --> finding
  adapter["security-adapter"] --> finding
  memory["persistent-memory"] --> lifecycle
  agent["agent-session"] --> lifecycle
  context["context-retrieval"] --> lifecycle
  skill["skill-*"] --> lifecycle
  task["task-summary"] --> lifecycle
  transition["workflow-summary-transition"] --> wf["workflow-summary-contracts"]
  reports["workflow-summary-reports"] --> wf
  conformance["engineering-conformance-report"] --> wf
  session["neutron/session"] --> runtime["neutron/runtime"]
  graph["neutron/graph"] --> runtime
  mutation["neutron/mutation"] --> runtime
  session --> graph
  session --> mutation
```

### Symbol-level dependency graph (type-only edges included)

Edges are “consumer symbol references provider symbol,” including
`readonly trustClass: TrustClass` and other type-only uses. Providers
must be extracted before consumers. Measured from baseline `index.ts`.

| Consumer symbol(s)                                            | Provider symbol(s)                                                                                          | Edge kind    | Slice consequence                        |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------ | ---------------------------------------- |
| `TaskSummary`, `validateTaskSummary`                          | `TrustClass`, `RetentionState`                                                                              | type + cast  | B17 after B1                             |
| `SkillCatalogMetadata`, `validateSkillCatalogMetadata`        | `TrustClass`                                                                                                | type + cast  | B17 after B1                             |
| `SkillProposal`, `validateSkillProposal`                      | `TrustClass`                                                                                                | type + cast  | B16 after B1                             |
| `ContextSource`, `validateContextRetrievalResult`             | `TrustClass`                                                                                                | type + cast  | B14 after B1                             |
| `PersistentMemoryItem`, `validatePersistentMemoryItem`        | `TrustClass`, `RetentionState`                                                                              | type + cast  | B11 after B1                             |
| `AgentSessionItem`, `validateAgentSessionItem`                | `TrustClass`, `RetentionState`                                                                              | type + cast  | B12 after B1                             |
| `SecurityFinding`, `validateSecurityFinding`                  | `TrustClass`, `SecurityFindingSeverity`, `SecurityFindingState`, `AcceptedSecurityRisk`                     | type + value | B7 after B1; severity/state stay with B7 |
| `SecurityPolicyRule`, `validateSecurityPolicy`                | `SecurityFindingSeverity`                                                                                   | type + cast  | B9 after B7                              |
| `SecurityBaseline`, `SecurityBaselineCheckResult`, validators | `SecurityFinding`, `validateSecurityFinding`                                                                | type + call  | B9 after B7                              |
| `SecurityAdapterResult`, `validateSecurityAdapterResult`      | `SecurityFinding`, `validateSecurityFinding`                                                                | type + call  | B8 after B7                              |
| `WorkflowTransitionIntervalsReport` validator                 | `WorkflowElapsedMinutes`, `WorkflowTimestampCoverage`, `EngineeringWorkflowCaseType`, `engineeringCaseType` | type + call  | B3 after B2                              |
| Workflow report validators                                    | same shared workflow contracts                                                                              | type + call  | B4 after B2                              |
| Conformance validators                                        | `EngineeringWorkflowCaseType`, `engineeringCaseType`                                                        | type + call  | B5 after B2                              |
| `engineeringCaseType`                                         | `stringValue` (via B0)                                                                                      | call         | B2 after B0                              |
| Quality response parsers                                      | `parseQualityResponse`                                                                                      | call         | same slice (B19)                         |
| Daemon dispatch                                               | method arms and unions                                                                                      | call / type  | B22 after B18–B21                        |

Revision 2 ordered Security Policy (old B7) before Security Finding
(old B8). That inverts the `SecurityPolicy*` → `SecurityFinding*` edges.
Revision 3 places Finding at B7 and Policy at B9.

### B0–B22 dependency DAG

```mermaid
flowchart LR
  B0["B0 protocol-value"] --> B1["B1 lifecycle"]
  B0 --> B2["B2 workflow contracts"]
  B0 --> B6
  B0 --> B10
  B0 --> B13
  B0 --> B15
  B0 --> B18
  B0 --> B19
  B0 --> B20
  B0 --> B21
  B0 --> B22
  B1 --> B7["B7 security-finding"]
  B1 --> B11
  B1 --> B12
  B1 --> B14
  B1 --> B16
  B1 --> B17
  B2 --> B3["B3 transition"]
  B2 --> B4["B4 reports"]
  B2 --> B5["B5 conformance"]
  B7 --> B8["B8 security-adapter"]
  B7 --> B9["B9 security-policy"]
  B18 --> B22
  B19 --> B22
  B20 --> B22
  B21 --> B22
```

| Slice                 | Depends on  | Why                                                                                                                    |
| --------------------- | ----------- | ---------------------------------------------------------------------------------------------------------------------- |
| B0                    | —           | Private helpers.                                                                                                       |
| B1                    | —           | `TrustClass` and `RetentionState` are standalone type aliases.                                                         |
| B2                    | B0          | `engineeringCaseType` calls `stringValue`.                                                                             |
| B3–B5                 | B0, B2      | Shared workflow contracts.                                                                                             |
| B6                    | B0          | Workspace conversation validators.                                                                                     |
| B7                    | B0, B1      | Finding uses `TrustClass` and helpers.                                                                                 |
| B8                    | B0, B7      | Adapter results embed `SecurityFinding`.                                                                               |
| B9                    | B0, B7      | Policy/baseline reference finding severity and `validateSecurityFinding`.                                              |
| B10                   | B0          | Sandbox and continuous audit.                                                                                          |
| B11–B12, B14, B16–B17 | B0, B1      | Lifecycle types.                                                                                                       |
| B13, B15              | B0          | No lifecycle field.                                                                                                    |
| B18–B21               | B0          | Daemon-read parsers. Unions that mention domain types import the already extracted modules; they do not recreate them. |
| B22                   | B0, B18–B21 | Dispatch after arms moved.                                                                                             |
| S1                    | B0–B22      | Export map names existing files.                                                                                       |
| R1–R4                 | S1          |                                                                                                                        |
| L1–L7                 | R1–R4       |                                                                                                                        |

### Intermediate extraction SCC simulation

For each prefix `B0…Bk` in order, treat every destination file created
by those slices as a node. Add an edge from a file to each file owned by
a declared prerequisite slice. Run the same strongly connected component
search used by `scripts/check-dependencies.mjs`.

Result on this baseline: **after every prefix B0 through B22, the
component list is empty.** No extracted module imports `index.ts`. The
barrel may import extracted modules; that edge is one-way and is not
part of the extracted-module SCC check.

## 6. Public subpaths

Unchanged from Revision 2. The exact final `exports` map in Revision 2
section 6 remains the acceptance map (PR-09). No new subpath for
`lifecycle/` or other barrel extractions modules.

## 7. Compatibility

Unchanged from Revision 2: exact root export name set; ordered
rejection code+message pairs; `serializeRequest` byte identity.

## 8. Slices

Stage A / Stage B rules are unchanged from Revision 2, including
rejection precedence locks and the ban on new root loose files.

### Measured per-slice forecasts (Revision 3)

Measured with `measureProductionSource` on baseline line ranges.

| Slice | Destination file(s)                                                            | Depends on  |                                       Forecast effective / physical | Split                                                                                    |
| ----- | ------------------------------------------------------------------------------ | ----------- | ------------------------------------------------------------------: | ---------------------------------------------------------------------------------------- |
| B0    | `protocol-value/protocol-value.ts`                                             | —           |                                                             45 / 50 | None                                                                                     |
| B1    | `lifecycle/lifecycle-contracts.ts`                                             | —           |                                                               6 / 7 | None. Exports `TrustClass`, `RetentionState` only.                                       |
| B2    | `workflow-summary/workflow-summary-contracts.ts`                               | B0          |                                                             43 / 45 | None                                                                                     |
| B3    | `workflow-summary/workflow-summary-transition.ts`                              | B0, B2      |                                              127 / 129 before split | `validateWorkflowTransitionIntervalsReport`                                              |
| B4    | `workflow-summary/workflow-summary-reports.ts`                                 | B0, B2      |                                                           311 / 324 | None over 80                                                                             |
| B5    | `engineering-conformance/engineering-conformance-report.ts`                    | B0, B2      |                                                           311 / 317 | Two validators over 80                                                                   |
| B6    | `workspace-conversation/workspace-conversation-record.ts`                      | B0          |                                                             72 / 80 | None. Subagent stays in `index.ts`.                                                      |
| B7    | `security/security-finding.ts`                                                 | B0, B1      |                                                           199 / 218 | `validateSecurityFinding`                                                                |
| B8    | `security/security-adapter.ts`                                                 | B0, B7      |                                                             88 / 97 | None                                                                                     |
| B9    | `security/security-policy.ts`                                                  | B0, B7      |                                                           157 / 172 | None over 80                                                                             |
| B10   | `security/security-sandbox.ts`, `security/security-continuous-audit.ts`        | B0          |                                                  195 / 217 combined | Split across the two files if needed                                                     |
| B11   | `persistent-memory/persistent-memory-item.ts`                                  | B0, B1      |                                                           167 / 174 | None over 80                                                                             |
| B12   | `agent-session/agent-session-item.ts`                                          | B0, B1      |                                                             90 / 97 | None                                                                                     |
| B13   | `delegation/delegation-profile.ts`                                             | B0          |                                                           162 / 179 | None over 80                                                                             |
| B14   | `context-retrieval/context-retrieval.ts`                                       | B0, B1      |                                                           117 / 130 | None over 80                                                                             |
| B15   | `task-checkpoint/task-checkpoint.ts`, `semantic-ranking/semantic-ranking.ts`   | B0          |                                                  219 / 242 combined | None over 80                                                                             |
| B16   | `skill/skill-proposal.ts`, `skill/skill-evaluation.ts`                         | B0, B1      |                                                  255 / 278 combined | `validateSkillProposal`                                                                  |
| B17   | `task-summary/task-summary.ts`, `skill/skill-catalog.ts`                       | B0, B1      |                                                  264 / 289 combined | None over 80. Does not redefine B1 types.                                                |
| B18   | `daemon-read/daemon-read-project.ts` (split into a second file if needed)      | B0          |    459 / 475 as one range; **must** ship as ≤400 effective per file | Timeline/doctor/inspect family                                                           |
| B19   | `daemon-read/daemon-read-info.ts`, `daemon-read/daemon-read-quality.ts`        | B0          | quality alone 42 / 46; info from remaining daemon-info/diff parsers | `parseDaemonInfoResponse`; private `parseQualityResponse` + four exports in quality file |
| B20   | `daemon-read/daemon-read-memory.ts`                                            | B0          |                     remaining security-audit/memory request surface | None over 80 beyond dispatcher arms                                                      |
| B21   | `daemon-read/daemon-read-conformance.ts`, `daemon-read/daemon-read-session.ts` | B0          |                    remaining conformance/session/approved-apply RPC | None over 80 beyond dispatcher arms                                                      |
| B22   | `daemon-read/daemon-read-dispatch.ts`                                          | B0, B18–B21 |        residual dispatcher; ≤400 / 700 and `parseDaemonRequest` ≤80 | Split by method group if needed                                                          |

### Final barrel forecast

Same construction as Revision 2, plus
`export * from "./lifecycle/lifecycle-contracts.js"`:

| Metric          |  Forecast |
| --------------- | --------: |
| Effective lines |   **121** |
| Physical lines  |   **130** |
| Hard budgets    | 400 / 700 |

Remeasure after B22. The frozen subagent block remains inside the
barrel.

### Slice table (Stage B)

| Slice | Stage B move                                                                     |
| ----- | -------------------------------------------------------------------------------- |
| B0    | Helpers 380–429 → `protocol-value/protocol-value.ts`.                            |
| B1    | `TrustClass`, `RetentionState` (1503–1509) → `lifecycle/lifecycle-contracts.ts`. |
| B2    | Shared workflow contracts → `workflow-summary-contracts.ts`.                     |
| B3    | Transition report 4450–4578.                                                     |
| B4    | Remaining workflow reports.                                                      |
| B5    | Remaining engineering conformance report.                                        |
| B6    | Workspace conversation 3603–3682 only.                                           |
| B7    | Security finding, coverage, SARIF (2899–3116).                                   |
| B8    | Security adapter (3117–3213).                                                    |
| B9    | Security policy and baseline (3214–3385).                                        |
| B10   | Sandbox and continuous audit (3386–3602).                                        |
| B11   | Persistent memory (2628–2801).                                                   |
| B12   | Agent session (2802–2898).                                                       |
| B13   | Delegation (2319–2497).                                                          |
| B14   | Context retrieval (2498–2627).                                                   |
| B15   | Task checkpoint and semantic ranking (2077–2318).                                |
| B16   | Skill proposal and evaluation (1799–2076).                                       |
| B17   | Task summary and skill catalog (1510–1798).                                      |
| B18   | Timeline/doctor/inspect daemon-read project family.                              |
| B19   | Daemon info/diff parsers and **all quality response parsers**.                   |
| B20   | Security audit and memory daemon-read methods.                                   |
| B21   | Conformance/workflow request factories and session/approved-apply RPC.           |
| B22   | Unions, serialize helpers, remaining `parseDaemonRequest`.                       |
| S1    | Exact Revision 2 export map.                                                     |
| R1–R4 | Retarget relative imports.                                                       |
| L1–L7 | Layout moves from Revision 2.                                                    |

Order: B0→B22 (DAG), then S1, R1–R4, L1–L7.

## 9. Alternatives

| Option                                                        | Result                                                                                                                                   |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Add subpaths and leave `index.ts` in place                    | Relative imports can move, and the barrel stays at 4,280 lines. Rejected. PR-01 fails.                                                   |
| Thin the barrel and leave the 63 loose root files             | Meets the line budget and misses the source layout. Rejected. PR-02 fails.                                                               |
| Place B0 helpers as a new root `protocol-value.ts`            | Adds a loose root file while 63 grandfathered loose files remain, which forces a new exception or a PR-02 failure mid-program. Rejected. |
| Extract shared workflow types inside reports/transition first | Creates reverse imports or duplicate types. Rejected. B2 extracts workflow contracts first.                                              |
| Extract `TrustClass` / `RetentionState` with task-summary     | Leaves finding, memory, skill, and context slices with reverse type edges. Rejected. B1 extracts them first.                             |
| Keep Security Policy before Security Finding                  | Inverts `SecurityPolicy*` → `SecurityFinding*` edges. Rejected.                                                                          |
| Move `NeutronSubagentTaskRecord` to `subagent/` and re-export | Fails the topology assertion that `index.ts` contain `export interface NeutronSubagentTaskRecord`. Rejected for P2.                      |
| Give every extracted module a package subpath                 | Unnecessary public surface. Rejected. Only relative-import targets get keys.                                                             |
| Move Neutron files into new directories                       | Breaks the R4B allowlists. Rejected.                                                                                                     |
| Drop root names once a subpath exists                         | Breaks root barrel consumers. Rejected. Exact name set stays.                                                                            |
| Publish `@intentloom/protocol`                                | Contradicts ADR-0008. Rejected.                                                                                                          |
| This Revision 3 sequence                                      | Revision 2 decisions plus lifecycle first, finding before policy, B0–B22 DAG with empty intermediate SCCs. Accepted proposal.            |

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
final-barrel forecast is 121 / 130.

**Weaknesses.** The root still contains the read-only dispatcher and the
frozen subagent block. Sixty-three loose files sit beside it.
Twenty-four relative targets have no subpath until S1.

**Opportunities.** The same export-only barrel pattern that closed P1
applies here, with a smaller public surface and no UI.

**Threats.** A layout pull request that forgets a relative import fails
typecheck. A parser split that edits a message or reorders checks fails
characterization. Widening the Neutron allowlist to move the subagent
block would undo R4B.

**Decision.** Proceed with Revision 3 sections 4–8. Deferring P2 leaves
the 4,280-line barrel as the package entry for every consumer.

### Owner decision matrix

| Decision           | When to choose it                                                                                                     | Effect                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Approve Revision 3 | PR-01–PR-09, the B0–B22 DAG, empty intermediate SCCs, the exact export map, and the frozen subagent rule are accepted | Authorizes separate implementation PRs starting at B0; this PR still does not implement |
| Request changes    | A slice forecast, export key, or topology rule is wrong or incomplete                                                 | Design PR stays open; no implementation                                                 |
| Reject             | Prefer leaving the god barrel, or require a topology-test change in the same program                                  | P2 stays unstarted; document the reason in Duty Watch                                   |

| Deliverable               | Responsible     | Accountable   | Consulted            | Informed    |
| ------------------------- | --------------- | ------------- | -------------------- | ----------- |
| This design (Revision 3)  | AI coding agent | Project Owner | Independent reviewer | Maintainers |
| Each implementation slice | AI coding agent | Project Owner | Independent reviewer | Maintainers |

One person may hold more than one role. The Owner merges. The
independent reviewer reads the characterization and the production diff.
No personal names are assigned.

Estimates are T-shirt sizes for agent execution, not calendar dates.
Discovery and this design are size S. Each B slice is S. S1 is S. R1 is
M. R2 is S. R3 is M. R4 and each L slice are S. Human review is one pass
per pull request. Confidence is medium: B18 file splitting and B22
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
Status: open until B22 merges.

Risk: B0 adds a root loose file or a new exception.
Cause: Helpers land as src/protocol-value.ts while 63 loose files remain.
Potential impact: file-name check fails, or the exception list grows.
Likelihood: low under Revision 3 (helpers stay in `protocol-value/`).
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

This pull request revises the design (Revision 3) and updates the
handoff. It does not move source, add a subpath, add a test, add a
dependency, start B0, or merge itself.
