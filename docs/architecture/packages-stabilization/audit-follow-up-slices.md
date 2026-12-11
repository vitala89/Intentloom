# Audit follow-up slices (approved and proposed)

The Project Owner assigns the number and the approval for each slice.
The work order is AFS-1, AFS-2, AFS-3, AFS-4, AFS-5, and AFS-7.
AFS-1 is complete, so AFS-2 is next. AFS-7 is proposed. AFS-6 is outside
this sequence and is blocked on stable TypeScript 7.1.

P1K.13 and later P1K stages are deferred until the ordered audit follow-up
work is complete. Approved by the Project Owner on 2026-12-09.

Names and the grandfather list follow
[naming conventions](../../governance/NAMING_CONVENTIONS.md). The lists below
were checked against the repository on 2026-12-06. AFS-1 retains its
pre-move inventory. Milestone-named production and test paths come from
[`file-name-exceptions.json`](../../governance/file-name-exceptions.json).
Cycle members were measured on 2026-12-06 with the TypeScript 7 scanner in
[`scripts/check-dependencies.mjs`](../../../scripts/check-dependencies.mjs)
(generalized from `tests/application-source-cycles.ts` with regex literal
rescanning so full files are tokenized), resolved to files within each package
`src/` tree, then grouped by strong-component search. A component is reported
when it contains more than one file, recording both import edges and re-export
edges in [`dependency-exceptions.json`](../../governance/dependency-exceptions.json).

## AFS-1: Move test fixtures out of application source

**Scope.** Move the six test-only fixture modules under
`packages/application/src` into `tests/fixtures/` and remove their application
re-exports. Keep the versioned benchmark workload in application code as a
benchmark drill with an explicit synthetic project root.

**Affected files.**

- `packages/application/src/bounded-execution-fixtures.ts`
- `packages/application/src/continuous-loop-fixtures.ts`
- `packages/application/src/existing-project-fixtures.ts`
- `packages/application/src/feature-intent/feature-intent-fixtures.ts`
- `packages/application/src/foundation/foundation-fixtures.ts`
- `packages/application/src/harness/harness-benchmark-fixtures.ts`
- `packages/application/src/inception/inception-fixtures.ts`

These modules re-export or import those fixtures:

- `packages/application/src/bounded-execution-w11.ts`
- `packages/application/src/continuous-loop-w12.ts`
- `packages/application/src/existing-project-w9.ts`
- `packages/application/src/feature-intent/feature-intent-w10.ts`
- `packages/application/src/foundation/foundation-w2.ts`
- `packages/application/src/harness/harness-benchmark-sample.ts`
- `packages/application/src/inception/inception-w1.ts`
- `tests/application-host-file-system.test.ts`

**Acceptance criteria.**

- The six test-only fixture modules live under `tests/fixtures/`.
- The CLI benchmark uses the production drill and preserves its output contract.
- `packages/application/src` has no file whose stem ends in `-fixtures`.
- Application production modules do not import or re-export those fixture catalogs.
- The `layer-suffix` grandfather entries for the seven fixture paths are removed in the same change.
- Existing fixture behavior tests still pass.

**Status.** Complete (merged in [PR #700](https://github.com/vitala89/Intentloom/pull/700)).
Approved by the Project Owner on 2026-12-09.

## AFS-2: Rename milestone-named production files and export subpaths

**Scope.** Rename production files whose names carry a roadmap or milestone
code, and rename the export subpaths that carry one. Responsibility names
replace the codes. Public behavior stays the same. Callers of a renamed
subpath move with the subpath.

**Affected files.**

- `packages/application/src/bounded-execution-w11.ts`
- `packages/application/src/continuous-loop-w12.ts`
- `packages/application/src/existing-project-w9.ts`
- `packages/application/src/feature-intent/feature-intent-w10.ts`
- `packages/application/src/foundation-w8.ts`
- `packages/application/src/foundation/foundation-w2.ts`
- `packages/application/src/foundation/foundation-w3.ts`
- `packages/application/src/foundation/foundation-w4.ts`
- `packages/application/src/foundation/foundation-w6.ts`
- `packages/application/src/foundation/foundation-w7.ts`
- `packages/application/src/inception/inception-w1.ts`
- `packages/application/src/neutron/context/neutron-n2-context-hook.ts`
- `packages/application/src/neutron/context/neutron-n3-prompt-context.ts`
- `packages/application/src/neutron/neutron-n2-loop.ts`
- `packages/validator/src/neutron/runtime/neutron-runtime-n2.ts`
- `packages/validator/src/neutron/runtime/neutron-runtime-n3.ts`

Export subpaths:

- `packages/application/package.json` subpath `./neutron-n2`, target `./src/neutron/neutron-n2-loop.ts`
- `packages/application/package.json` subpath `./neutron-n4`, target `./src/neutron/tools/neutron-tool-router.ts`
- `packages/validator/package.json` subpath `./neutron-runtime-n2`, target `./src/neutron/runtime/neutron-runtime-n2.ts`
- `packages/validator/package.json` subpath `./neutron-runtime-n3`, target `./src/neutron/runtime/neutron-runtime-n3.ts`

**Acceptance criteria.**

- Those production paths use responsibility names and no longer match the milestone-code rule.
- The four subpath keys use responsibility names. Their targets still export the same symbols.
- The `milestone-code` grandfather entries for the sixteen production paths are removed in the same change.
- `pnpm verify` passes.

**Status.** Approved by the Project Owner on 2026-12-09.

## AFS-3: Rename milestone-named tests

**Scope.** Rename milestone-coded paths under `tests/` to responsibility
names. This includes test files and the snapshot, fixture, and support paths
the same rule already flags.

**Affected files.**

- `tests/__snapshots__/neutron-n3-n2-pre-turn.test.ts.snap`
- `tests/bounded-project-context-p1k6-characterization.test.ts`
- `tests/bounded-project-context-p1k6-structure.test.ts`
- `tests/controlled-learning-l1.test.ts`
- `tests/controlled-learning-l2.test.ts`
- `tests/controlled-learning-l3.test.ts`
- `tests/controlled-learning-l4.test.ts`
- `tests/controlled-learning-l5.test.ts`
- `tests/controlled-learning-l6.test.ts`
- `tests/controlled-learning-l7.test.ts`
- `tests/controlled-learning-l8.test.ts`
- `tests/engineering-quality-specialized-pack-s8-apply.test.ts`
- `tests/engineering-quality-specialized-pack-s8-lock.test.ts`
- `tests/engineering-quality-specialized-pack-s8.test.ts`
- `tests/engineering-quality-specialized-pack-s8d-protocol.test.ts`
- `tests/engineering-quality-specialized-pack-s8e-doctor-local.test.ts`
- `tests/engineering-quality-specialized-pack-s8e-doctor-parity.test.ts`
- `tests/engineering-quality-specialized-pack-s8e-doctor.test.ts`
- `tests/fixtures/harness/skill-dogfooding-corpus.json`
- `tests/generated-file-transaction-p1i1-structure.test.ts`
- `tests/harness-h9-evidence-contract.test.ts`
- `tests/legacy-subagent-task-record-p1j-characterization.test.ts`
- `tests/legacy-subagent-task-record-p1j-structure.test.ts`
- `tests/memory-security-m1.test.ts`
- `tests/memory-security-m2.test.ts`
- `tests/memory-security-m3.test.ts`
- `tests/memory-security-m4.test.ts`
- `tests/memory-security-s1.test.ts`
- `tests/memory-security-s2.test.ts`
- `tests/memory-security-s4.test.ts`
- `tests/memory-security-s5.test.ts`
- `tests/neutron-mutation-slice5-apply.test.ts`
- `tests/neutron-mutation-slice5-candidate.test.ts`
- `tests/neutron-mutation-slice5-capability-integration.test.ts`
- `tests/neutron-mutation-slice5-capability.test.ts`
- `tests/neutron-mutation-slice5-graph.test.ts`
- `tests/neutron-mutation-slice5-stale.test.ts`
- `tests/neutron-mutation-slice5-support.ts`
- `tests/neutron-n2-ollama.test.ts`
- `tests/neutron-n3-context-assembly.test.ts`
- `tests/neutron-n3-context-contract.test.ts`
- `tests/neutron-n3-context-state.test.ts`
- `tests/neutron-n3-n2-pre-turn.test.ts`
- `tests/neutron-n4-memory-tool.test.ts`
- `tests/neutron-n4-readonly-tools.test.ts`
- `tests/neutron-n4-tool-router.test.ts`
- `tests/neutron-n5-aggregation.test.ts`
- `tests/neutron-n5-cancellation-timeout.test.ts`
- `tests/neutron-n5-concurrency.test.ts`
- `tests/neutron-n5-leases.test.ts`
- `tests/neutron-n5-node-execution.test.ts`
- `tests/neutron-n5-retry.test.ts`
- `tests/neutron-n5-scheduling.test.ts`
- `tests/neutron-n5-stale-state.test.ts`
- `tests/neutron-n5-task-graph.test.ts`
- `tests/neutron-n6-activity-projection.test.ts`
- `tests/neutron-n6-graph-projection.test.ts`
- `tests/neutron-n6-mutation-proposal-projection.test.ts`
- `tests/plan-feature-p1k11-characterization.test.ts`
- `tests/plan-feature-p1k11-structure.test.ts`
- `tests/plan-pack-update-p1k12-characterization.test.ts`
- `tests/plan-pack-update-p1k12-structure.test.ts`
- `tests/profile-store-p1k1-characterization.test.ts`
- `tests/profile-store-p1k1-structure.test.ts`
- `tests/project-adoption-p1i3-evaluation-order.test.ts`
- `tests/project-adoption-p1i3-structure.test.ts`
- `tests/project-adoption-p1i3.test.ts`
- `tests/project-lifecycle-p1i2-structure.test.ts`
- `tests/project-lifecycle-p1i2.test.ts`
- `tests/project-root-p1k10-characterization.test.ts`
- `tests/project-root-p1k10-evidence-options.test.ts`
- `tests/project-root-p1k10-structure.test.ts`
- `tests/role-delegation-p1k2-characterization.test.ts`
- `tests/role-delegation-p1k2-structure.test.ts`
- `tests/sarif-security-import-p1h4b.test.ts`
- `tests/security-adapter-p1k7-characterization.test.ts`
- `tests/security-adapter-p1k7-structure.test.ts`
- `tests/security-audit-behavior-p1h6.test.ts`
- `tests/security-audit-structure-p1h6.test.ts`
- `tests/security-finding-store-p1h4a.test.ts`
- `tests/security-policy-baseline-p1h5a.test.ts`
- `tests/security-sandbox-evaluation-p1h5b.test.ts`
- `tests/security-sandbox-policy-p1h5b.test.ts`
- `tests/semantic-ranking-p1k5-characterization.test.ts`
- `tests/semantic-ranking-p1k5-structure.test.ts`
- `tests/skill-catalog-read-p1h3a.test.ts`
- `tests/skill-mutation-p1h3c.test.ts`
- `tests/skill-procedural-memory-p1h3c.test.ts`
- `tests/skill-proposal-evaluation-p1h3b.test.ts`
- `tests/specialized-pack-s8e-doctor-fixture.ts`
- `tests/task-checkpoint-store-p1k4-characterization.test.ts`
- `tests/task-checkpoint-store-p1k4-structure.test.ts`
- `tests/task-session-summary-store-p1k3-characterization.test.ts`
- `tests/task-session-summary-store-p1k3-structure.test.ts`
- `tests/workspace-conversation-p1k8-characterization.test.ts`
- `tests/workspace-conversation-p1k8-structure.test.ts`
- `tests/workspace-proposal-p1k9-characterization.test.ts`
- `tests/workspace-proposal-p1k9-port.test.ts`
- `tests/workspace-proposal-p1k9-structure.test.ts`
- `tests/workspace-read-model-p1h7-fixtures.ts`
- `tests/workspace-read-model-p1h7-structure.test.ts`
- `tests/workspace-read-model-p1h7.test.ts`

**Acceptance criteria.**

- Each path above has a responsibility name and no longer matches the milestone-code rule.
- The `milestone-code` grandfather entries for these `tests/` paths are removed in the same change.
- The renamed tests cover the same behavior they cover now.
- `pnpm verify` passes.

**Status.** Approved by the Project Owner on 2026-12-09.

## AFS-4: Move CLI presentation to the CLI package

**Scope.** Move exit-code mapping and stdout/stderr rendering from
`@intentloom/application` to `packages/cli`. Architecture already gives that
rendering to the CLI. The move is three slices. Application does not gain a
dependency on the CLI package.

These files mention `exitCode` and stay in application. They are process
results, policy results, or activity text, and they are outside these three
slices: `packages/application/src/graphify-adapter.ts`,
`packages/application/src/existing-project-workspace.ts`,
`packages/application/src/security/security-policy-evaluation.ts`, and
`packages/application/src/neutron/session/neutron-session-activity.ts`.
`packages/application/src/engineering-quality/clippy-report.ts` adapts
checker output and stays with that adapter.

**Status.** Approved by the Project Owner on 2026-12-09.
Open and merge the design pull request first. AFS-4a, AFS-4b, and AFS-4c
can start only after that design is merged. Implement them in that order.

### AFS-4a: Foundation and inception renderers

**Scope.** Move the foundation and inception command renderers.

**Affected files.**

- `packages/application/src/foundation/foundation-cli.ts`
- `packages/application/src/foundation/foundation-scaffold-cli.ts`
- `packages/application/src/inception/inception-cli.ts`

**Acceptance criteria.**

- Those modules live under `packages/cli`.
- Application code does not import `packages/cli`.
- Exit codes and stdout/stderr text for these commands stay the same.
- The `layer-suffix` grandfather entries for these three paths are removed in the same change.
- `pnpm verify` passes.

### AFS-4b: Workspace family renderers

**Scope.** Move the workspace command renderers for existing-project
adoption, feature intent, bounded execution, and the continuous loop.

**Affected files.**

- `packages/application/src/existing-project-workspace-cli.ts`
- `packages/application/src/feature-intent/feature-intent-workspace-cli.ts`
- `packages/application/src/bounded-execution-workspace-cli.ts`
- `packages/application/src/continuous-loop-workspace-cli.ts`

**Acceptance criteria.**

- Those modules live under `packages/cli`.
- Application code does not import `packages/cli`.
- Exit codes and stdout/stderr text for these commands stay the same.
- The `layer-suffix` grandfather entries for these four paths are removed in the same change.
- `pnpm verify` passes.

### AFS-4c: Engineering quality renderers

**Scope.** Move the engineering-quality command renderers and remove the two
barrels that only re-export them. Follow the
[approved application CLI presentation design](../../designs/application-cli-presentation/SYSTEM_DESIGN.md).

**Affected files.**

- `packages/application/src/engineering-quality/cli-checkers-graph.ts`
- `packages/application/src/engineering-quality/cli-quality-standards.ts`
- `packages/application/src/engineering-quality/cli-specialized-packs.ts`
- `packages/application/src/engineering-quality/cli-specialized-packs-external.ts`
- `packages/application/src/engineering-quality/cli-commands.ts`
- `packages/application/src/cli-quality-entry.ts`

**Acceptance criteria.**

- Command adapters and text renderers live under `packages/cli`. Application
  retains typed operations and view models.
- The dependency check rejects terminal concerns in tracked application
  source. The application filename `layer-suffix` exception list is empty.
- Exit codes and stdout/stderr text for these commands stay the same.
- The application root-barrel exception shrinks from 23 to 18 modules. The
  residual closes through the approved apply, existing-project adoption,
  bounded execution, and harness modules that still import the root barrel.
- `pnpm verify` passes.

## AFS-5: Remove import cycles

**Scope.** Remove the measured import and re-export cycles in
`@intentloom/protocol`, `@intentloom/validator`, `packages/cli`, and
`@intentloom/evidence-provider`. The Desktop source layout migration
(PR #698) resolved the Desktop cycle from the audit. The application
extension-update cycle can be removed by moving its existing filesystem type.
The application root-barrel cycle belongs to
[P1](README.md), and the Neutron mutation cycle recorded by
`tests/application-neutron.topology.test.ts` belongs to the frozen R4A topology.

**Affected files.**

Protocol, import edges:

- `packages/protocol/src/neutron/mutation/approval/neutron-mutation-approval.ts`
- `packages/protocol/src/neutron/mutation/neutron-mutation.ts`
- `packages/protocol/src/neutron/mutation/status/neutron-mutation-status-result-body.ts`
- `packages/protocol/src/neutron/mutation/status/neutron-mutation-status-result.ts`
- `packages/protocol/src/neutron/mutation/undo/neutron-mutation-undo-execution-check.ts`
- `packages/protocol/src/neutron/mutation/undo/neutron-mutation-undo-execution.ts`

Protocol, additional files that join a cycle when re-exports count:

- `packages/protocol/src/extension-lifecycle.ts`
- `packages/protocol/src/extension-sandbox.ts`
- `packages/protocol/src/extension-update.ts`
- `packages/protocol/src/harness-scenarios.ts`
- `packages/protocol/src/harness-surfaces.ts`
- `packages/protocol/src/harness.ts`
- `packages/protocol/src/neutron/mutation/review/neutron-mutation-review-artifact.ts`

Validator has no import-only cycle. Two re-export cycles remain:

- `packages/validator/src/harness-scenarios.ts`
- `packages/validator/src/harness.ts`
- `packages/validator/src/extension-inspection.ts`
- `packages/validator/src/extension-resolution.ts`
- `packages/validator/src/extension-update-review.ts`
- `packages/validator/src/extension-update.ts`
- `packages/validator/src/extension.ts`
- `packages/validator/src/index.ts`

CLI, import edges and re-export edges (the same four components):

- `packages/cli/src/command.ts`
- `packages/cli/src/context-command.ts`
- `packages/cli/src/rank-command.ts`
- `packages/cli/src/engineering-workspace-command.ts`
- `packages/cli/src/engineering-workspace-foundation-scaffold.ts`
- `packages/cli/src/harness-benchmark-command.ts`
- `packages/cli/src/harness-command.ts`
- `packages/cli/src/security-command.ts`
- `packages/cli/src/security-findings-command.ts`
- `packages/cli/src/security-operations-command.ts`

Evidence provider has no import-only cycle. One re-export cycle remains (eight files):

- `packages/evidence-provider/src/cache.ts`
- `packages/evidence-provider/src/credentials.ts`
- `packages/evidence-provider/src/index.ts`
- `packages/evidence-provider/src/live-github.ts`
- `packages/evidence-provider/src/live-gitlab.ts`
- `packages/evidence-provider/src/live-pages.ts`
- `packages/evidence-provider/src/live.ts`
- `packages/evidence-provider/src/mcp-ingest.ts`

**Acceptance criteria.**

- `pnpm deps:check` reports no cycle component in the four affected trees, for import edges and for re-export edges, and the corresponding temporary entries are removed from `docs/governance/dependency-exceptions.json` in the same change.
- Public behavior of protocol, validator, CLI, and evidence-provider stays the same.
- `pnpm verify` passes.

**Status.** Approved by the Project Owner on 2026-12-09. Part 1
([PR #710](https://github.com/vitala89/Intentloom/pull/710)) removed five protocol
cycles, two validator cycles, and one evidence-provider cycle. Part 2 removes
the four CLI cycles and the application extension-update cycle. The
affected-file lists above record the pre-refactor inventory.

## AFS-6: Revisit dependency-cruiser after stable TypeScript 7.1

**Context.** `dependency-cruiser` 18.9 rejects `typescript` 7.0.x because native
TypeScript 7 extraction requires `typescript >= 7.1` (only beta/RC on npm on
2026-12-06), and its `swc` parser option is deprecated. Until a stable
TypeScript 7.1 release is adopted, `scripts/check-dependencies.mjs` enforces
cycle detection (import and re-export edges) and workspace layer direction with
the installed TypeScript 7 scanner and no added dependency.

**Scope.** After the workspace upgrades to a stable `typescript >= 7.1` release,
revisit `dependency-cruiser` to evaluate whether migrating
`scripts/check-dependencies.mjs` and `docs/governance/dependency-exceptions.json`
simplifies maintenance while keeping identical layer rules, type-import and
re-export cycle coverage, and shrink-only exception enforcement.

**Status.** Proposed (blocked on stable `typescript >= 7.1`).

## AFS-7: CLI source layout

**Status.** The [CLI source layout design](../../designs/cli-source-layout/SYSTEM_DESIGN.md)
is proposed for Project Owner review after AFS-4c and AFS-5. Implementation
requires explicit Project Owner approval and a merged design.

**Scope.** Group the 66 files currently at the root of `packages/cli/src`
into command contexts under [Source layout](../../governance/NAMING_CONVENTIONS.md#source-layout).
The design should refresh the file inventory after AFS-4 and AFS-5,
identify the command contexts, and name the entry points and package-wide
modules that belong at the root.

**Acceptance criteria.**

- The CLI source layout follows the package root and context directory rules.
- CLI commands, exit codes, stdout, stderr, and package entry points keep
  their existing behavior.
- Superseded source layout exceptions are removed in the same change.
- `pnpm verify` passes.
