# Application CLI presentation

**Status:** Approved by the Project Owner. The design merged in
[PR #704](https://github.com/vitala89/Intentloom/pull/704) at `91980ef`.
Implementation requires explicit Owner approval for each slice.

## Scope and baseline

The project is in packages stabilization P1K. AFS-3 merged in PR #703, the
latest change at the reviewed main commit
`3480ad9cab24ae0624d813428cbbdbcb6056e408`. The latest Duty Watch entry at
that baseline records the AFS-3 test naming handoff. This design follows
AFS-3 and covers only
[AFS-4](../../architecture/packages-stabilization/audit-follow-up-slices.md#afs-4-move-cli-presentation-to-the-cli-package).
P1K.13 and the AFS-7 CLI tree reorganization remain separate.

[Architecture](../../architecture/ARCHITECTURE.md),
[ADR-0007](../../decisions/ADR-0007-private-application-operation-boundary.md),
[ADR-0008](../../decisions/ADR-0008-versioned-local-protocol.md), the
[product specification](../../specs/AIF_V0_1_SPEC.md), and
[Domain Modeling](../../governance/DOMAIN_MODELING.md) place operations,
policy, and transaction results in application, process adaptation in CLI,
and versioned wire contracts in protocol. This proposal applies that
ownership to foundation workshops, inception sessions, workspace operations,
quality checks, and specialized-pack activation. It requires no new ADR,
package, protocol version, or storage migration. The bounded brief and the
Owner's confirmation of the measured baseline resolve the scope question.
Review follows the [Design First gate](../../governance/DESIGN_FIRST_POLICY.md).

`git ls-files 'packages/application/src/*' | rg -i cli` finds 19 paths.
Thirteen are command modules or forwarding files in the table below. Five
are client view models and one is the Clippy report adapter.
`rg -l '\b(exitCode|stdout|stderr)\b' packages/application/src` finds 16
files, 15 of which mention `exitCode`. Eleven produce the CLI envelope.
The five other hits appear in the exclusions below. The symbol search
also finds terminal renderers and exit mapping without those exact tokens.

## Current and proposed boundaries

Arrows represent calls or consumption of a contract. Desktop consumes the
daemon's versioned results in both layouts.

```mermaid
flowchart LR
  User --> CLI[CLI dispatcher]
  CLI --> Wrapper[Application command adapter]
  Wrapper --> Ops[Application use cases and project ports]
  Wrapper --> Envelope[Application formatting and command result]
  Envelope --> CLI
  Desktop --> Daemon
  Daemon --> Ops
  Daemon --> Models[Application view models]
  Wrapper --> Models
```

```mermaid
flowchart LR
  User --> CLI[CLI dispatch and argument parsing]
  CLI --> Command[CLI command adapter]
  Command --> Ops[Application use cases and project ports]
  Command --> Models[Application view models]
  Command --> Render[CLI formatting and exit mapping]
  Render --> Process[CLI process output]
  Desktop --> Daemon
  Daemon --> Ops
  Daemon --> Models
```

The CLI parses options, chooses defaults and the output mode, and supplies
explicit arguments and existing ports to each operation. Application returns
typed data or propagates its existing error. The CLI projects the legacy JSON
shape or renders human-readable output, maps its status to the existing code,
and delegates channel writes to the existing process entry point. The daemon
keeps its existing RPC envelope and error classification. Command names,
flags, packed binary entry points, and the CLI's private programmatic
boundaries keep their current behavior.

For rejected input, the CLI emits the existing argument error before the
operation runs. For a completed operation with a denied or failed status, the
CLI renders that result on the same channels as today. For an exception, the
existing catch boundary and text conversion determine the output. Preserve
`Error.message` versus `String(error)` and the outer handler behavior in each
route. In particular, external activation currently renders an inner
failure as a denied result on stdout, while malformed command input goes to
stderr. Keep that distinction.

## File inventory and destinations

Application paths are relative to `packages/application/src/`. Destinations
are relative to `packages/cli/src/`. Each new path uses the context prefix
and directory depth from [Source layout](../../governance/NAMING_CONVENTIONS.md#source-layout).
Existing root dispatchers import the new modules directly. These destinations
cover only the extracted code and add no root files or context barrels.

| Slice | Application path                                              | CLI destination or disposition                                                                                                                                                                                            |
| ----- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4a    | `foundation/foundation-cli.ts` (254 lines)                    | `foundation/foundation-workshop-command.ts`; separate discovery and blueprint dispatch into `foundation/foundation-discovery-command.ts` and `foundation/foundation-blueprint-command.ts` to keep functions within budget |
| 4a    | `foundation/foundation-scaffold-cli.ts` (111)                 | `foundation/foundation-scaffold-command.ts`                                                                                                                                                                               |
| 4a    | `inception/inception-cli.ts` (142)                            | `inception/inception-session-command.ts`                                                                                                                                                                                  |
| 4b    | `bounded-execution-workspace-cli.ts` (115)                    | `bounded-execution/bounded-execution-workspace-command.ts`                                                                                                                                                                |
| 4b    | `continuous-loop-workspace-cli.ts` (96)                       | `continuous-loop/continuous-loop-workspace-command.ts`                                                                                                                                                                    |
| 4b    | `existing-project-workspace-cli.ts` (79)                      | `existing-project/existing-project-workspace-command.ts`                                                                                                                                                                  |
| 4b    | `feature-intent/feature-intent-workspace-cli.ts` (93)         | `feature-intent/feature-intent-workspace-command.ts`                                                                                                                                                                      |
| 4c    | `engineering-quality/cli-checkers-graph.ts` (181)             | `engineering-quality/engineering-quality-checkers-command.ts` and `engineering-quality/engineering-quality-graph-command.ts`                                                                                              |
| 4c    | `engineering-quality/cli-quality-standards.ts` (248)          | `engineering-quality/engineering-quality-standards-command.ts` and `engineering-quality/engineering-quality-catalog-command.ts`                                                                                           |
| 4c    | `engineering-quality/cli-specialized-packs.ts` (139)          | `engineering-quality/engineering-quality-specialized-packs-command.ts`                                                                                                                                                    |
| 4c    | `engineering-quality/cli-specialized-packs-external.ts` (216) | `engineering-quality/engineering-quality-external-pack-command.ts`; split argument and file input into `engineering-quality/engineering-quality-external-pack-input.ts`                                                   |
| 4c    | `engineering-quality/cli-commands.ts` (3)                     | Delete the forwarding file and use direct CLI module imports                                                                                                                                                              |
| 4c    | `cli-quality-entry.ts` (1)                                    | Delete the forwarding file and use direct CLI module imports                                                                                                                                                              |

`QualityCliResult` leaves application in 4a. Define the process result in the CLI with readonly numeric `exitCode`
and string `stdout` and `stderr` fields. During 4a and 4b the remaining application
wrappers can use their existing local type. Remove that local type with the
last wrappers in 4c. Give large dispatch functions named operation branches
and keep approval and transaction ordering visible. The
[code budgets](../../governance/CODE_QUALITY_STANDARDS.md#3-code-size-budgets)
set a 250 effective line target, a 400 effective line and 700 physical line
limit for new source, and a 40 line function target with an 80 line limit.

### Mixed modules, exports, and shared models

| Slice | Additional application files affected                                                                                                                                                                                       | Change                                                                                                                                                                                                                              |
| ----- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4a    | `foundation/foundation-viewmodel-renderers.ts`, `foundation/foundation-discovery-viewmodel-renderers.ts`, `foundation/foundation-blueprint-viewmodel-renderers.ts`, `foundation/foundation-scaffold-viewmodel-renderers.ts` | Move text functions into `foundation/foundation-workshop-renderer.ts`, `foundation/foundation-discovery-renderer.ts`, `foundation/foundation-blueprint-renderer.ts`, and `foundation/foundation-scaffold-renderer.ts` respectively. |
| 4a    | `inception/inception-viewmodel-renderers.ts`                                                                                                                                                                                | Move text functions into `inception/inception-session-renderer.ts`.                                                                                                                                                                 |
| 4a–4b | `foundation-flow.ts`, `inception/inception-session-workspace.ts`, `continuous-loop/continuous-loop-workflow.ts`, `feature-intent/feature-intent-workflow.ts`                                                                | Remove the moved command and text exports at their source. Keep structural exports.                                                                                                                                                 |
| 4b    | `bounded-execution/bounded-execution-workspace-viewmodel.ts`, `continuous-loop/continuous-loop-workspace-viewmodel.ts`, `existing-project-workspace-viewmodel.ts`, `feature-intent/feature-intent-workspace-viewmodel.ts`   | Retain view model types and builders. Move each `render*WorkspaceText` to its destination command module. The corresponding `*-handlers.ts` in the daemon consume each builder.                                                     |
| 4c    | `engineering-quality/specialized-pack-external-viewmodel.ts`                                                                                                                                                                | Retain preview and apply models/builders for `specialized-pack-external-handlers.ts`. Move the text functions and both exit-code mappers to `engineering-quality/engineering-quality-external-pack-renderer.ts`.                    |
| 4c    | `engineering-quality/viewmodel-renderers.ts`, `engineering-quality/index.ts`, `quality-viewmodel-entry.ts`, `index.ts`                                                                                                      | Move text functions to `engineering-quality/engineering-quality-viewmodel-renderer.ts`. Remove obsolete forwarding exports at these files. Avoid expanding the application root barrel.                                             |
| 4c    | `engineering-quality/specialized-pack-external-apply.ts`                                                                                                                                                                    | Import `assertCanonicalProjectRoot` and `ProjectRootError` directly from `project-lifecycle/project-root.ts`.                                                                                                                       |
| 4c    | New `engineering-quality/engineering-quality-policy.ts` and `engineering-quality/engineering-quality-checker-catalog.ts`                                                                                                    | Extract `getEffectiveEngineeringQualityPolicy` and `QUALITY_CHECKER_ADAPTERS` to their respective modules. Keep daemon imports on the structured application contract.                                                              |

Retain the structured workshop, discovery, blueprint, scaffold, and inception
projections. The five filename matches are
`foundation/foundation-client-viewmodel.ts`,
`foundation/foundation-discovery-client-viewmodel.ts`,
`foundation/foundation-blueprint-client-viewmodel.ts`,
`foundation-scaffold-client-viewmodel.ts`, and
`inception/inception-client-viewmodel.ts`. Their client workspace contracts
express steps, actions, and state. Desktop uses corresponding structured
workshop, discovery, blueprint, scaffold, and New Project models. The daemon
uses the upstream `foundation-viewmodel.ts`, workshop and inception
projections, and versioned operation records. Keep labels and diagnostic data
that are part of those structured contracts. Terminal layout and complete text
blocks belong with the renderers, including the text variants covered by
`desktop-tui-*.test.ts`. Preserve the readable, ordered text fallback there.

Keep `engineering-quality/viewmodel.ts` and
`engineering-quality/specialized-pack-viewmodel.ts` for their structured
results, including the quality standards, catalog, checker and graph models
used by `engineering-quality-handlers.ts`, and catalog, detection and check
models used by `specialized-pack-handlers.ts`. Keep the structured pack
explanation beside its catalog model. Its CLI wording belongs in the command.

The scoped exclusions are `graphify-adapter.ts` and
`engineering-quality/checker-execution.ts` (child process capture),
`neutron/session/neutron-session-activity.ts` (activity data),
`security/security-policy-evaluation.ts` (legacy policy result), and
`existing-project-workspace.ts` (legacy nested doctor summary).
`engineering-quality/clippy-report.ts` adapts checker records. The legacy
doctor exit mapping in `project-lifecycle/project-lifecycle-contracts.ts`
also stays outside this extraction. Preserve nested doctor and policy fields
where existing wire contracts or CLI payloads expose them.

## Typed operation results

Each listed result is an application value. Where an existing type is
inferred, `ReturnType` refers to its canonical operation signature.
Resolve async operation types with `Awaited`. The CLI constructs wrappers
such as `{ operations }`, `{ scopes }`, and the focused feature-intent
analysis projection. Reuse typed lifecycle status and diagnostic fields.
Do not add an application-wide success or failure envelope.

| Slice and route                                                                                                               | Application result                                                                                                                                                                                                                                           |
| ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 4a foundation `start`, `get`, `answer`                                                                                        | Create or record returns `FoundationWorkshopState`. The read projection is `ReturnType<typeof getFoundationWorkshopViewmodel>`.                                                                                                                              |
| Foundation `questions`, `summarize`, `conflicts`, `readiness`                                                                 | Returns of `listFoundationQuestions`, `summarizeFoundationUnderstandingViewmodel`, `identifyFoundationWorkshopConflicts`, and `evaluateFoundationWorkshopReadiness` respectively.                                                                            |
| Foundation `discover-questions`, `discover-turn`                                                                              | Returns of `discoverFoundationAdaptiveQuestions` and `runFoundationDiscoveryTurn`.                                                                                                                                                                           |
| Foundation `blueprint-propose`, `blueprint-compare`, `blueprint-approve`, `blueprint-revoke`                                  | `FoundationBlueprintProposalResult`, `FoundationBlueprintCompareResult`, and the structured return types of `approveFoundationBlueprint` and `revokeFoundationBlueprintApproval`.                                                                            |
| Foundation `export`, `delete`                                                                                                 | Versioned export object and deletion receipt from `exportFoundationWorkshopJson` and `deleteFoundationWorkshop`.                                                                                                                                             |
| Foundation `scaffold-prepare`, `scaffold-get`, `scaffold-compare`, `scaffold-validate`, `scaffold-apply`, `scaffold-rollback` | `FoundationScaffoldPrepareResult`, `FoundationScaffoldGetResult`, `FoundationScaffoldCompareResult`, `FoundationScaffoldValidateResult`, `FoundationScaffoldApplyResult`, `FoundationScaffoldRollbackResult`, in order.                                      |
| Inception `start`, `get`, `answer`                                                                                            | Create or record returns `InceptionSessionState`. The read projection is `ReturnType<typeof getInceptionSessionViewmodel>`.                                                                                                                                  |
| Inception `questions`, `summarize`, `conflicts`, `export`, `delete`                                                           | Structured returns of `listInceptionQuestions`, `summarizeInceptionSessionViewmodel`, `identifyInceptionSessionConflicts`, `exportInceptionSessionJson`, and `deleteInceptionSession`, respectively.                                                         |
| 4b bounded execution `prepare`, `execute`, `operations`                                                                       | Overview from `prepareBoundedExecutionWorkspace` projected to `BoundedExecutionWorkspaceViewModel`. Operations return `readonly BoundedExecutionOperation[]`.                                                                                                |
| Continuous loop `prepare`, `execute`, `operations`                                                                            | Overview from `prepareContinuousLoopWorkspace` projected to `ContinuousLoopWorkspaceViewModel`. Operations return `readonly ContinuousLoopOperation[]`.                                                                                                      |
| Existing project `prepare`, `scopes`                                                                                          | Overview from `prepareExistingProjectWorkspace` projected to `ExistingProjectWorkspaceViewModel`. Scopes return `readonly ExistingProjectScanScope[]`.                                                                                                       |
| Feature intent `prepare`, `analyze`, `operations`                                                                             | Overview from `prepareFeatureIntentWorkspace` projected to `FeatureIntentWorkspaceViewModel`. Analyze projects the existing ordered eight fields. Operations return `readonly FeatureIntentOperation[]`.                                                     |
| 4c quality `show`, `explain`, `baseline-preview`, `decomposition-plan`, `check`                                               | `EngineeringQualityPolicy`, a CLI-only placeholder explanation, returns of `prepareEngineeringQualityBaseline` and `prepareEngineeringQualityDecompositionPlan`, and the current unknown-command failure for the unimplemented `check` branch, respectively. |
| Catalog `list`, `search`, `inspect`, `verify`, `diff`                                                                         | Typed catalog entries, search result and total, one entry, quarantine result with state and failure reason, and update comparison from `curated-catalog.ts`.                                                                                                 |
| Checkers `list`, `inspect`, `consume`, `run`                                                                                  | Readonly catalog, one catalog entry or missing, normalized report from `ingestEngineeringQualityCheckerReport`, and preview from `prepareProjectPinnedEslint`. Preserve the preview-only behavior.                                                           |
| Graph `detect`, `inspect`, `affected`                                                                                         | Nx detection result, graph snapshot from `acquireNxGraphSnapshot` or `createGraphSnapshotFromTypeScriptWorkspace`, and affected project IDs from `resolveNxAffectedProjects`.                                                                                |
| First-party specialized packs `list`, `explain`, `detect`, `compatibility`, `checks`                                          | `SpecializedPackCatalogViewModel`, `SpecializedPackExplainViewModel`, `SpecializedPackDetectionViewModel` for both detection routes, and `SpecializedPackChecksViewModel`. CLI keeps the optional compatibility filter and legacy reduced shape.             |
| External specialized packs `preview`, `activate`                                                                              | `ExternalSpecializedPackPreview` projected to `ExternalSpecializedPackPreviewViewModel`; approved activation and the result of `applyExternalSpecializedPackActivation` projected to `ExternalSpecializedPackApplyViewModel`.                                |

For catalog verify, preserve stdout even when the quarantine state maps to
code 1, and send the failure reason to stderr. For specialized checks,
`failedCount > 0` maps to code 1 with the report on stdout. In external
preview, only `ready-for-review` maps to 0. External apply maps `applied`
and `already-applied` to 0. Other statuses map to 1 with the existing result
on stdout. Preserve approval and diagnostic data without expanding output.

## Verification and compatibility

Before each slice, create a characterization matrix from the baseline
dispatch and existing tests. Cover every row and subcommand above in human
and JSON modes, including successful results, empty results, missing and
invalid input, lookup and thrown errors, and every distinct channel or exit
mapping. Cover aliases and default paths where the dispatcher exposes them.
Exercise scaffold approval, conflicts, rollback and apply, workspace
prepare versus execute with and without approval, graph provider branches,
checker ingestion, quarantine failure, filtered compatibility, failed
findings, external preview rejection, activation denial and repeat apply.
Use the normal dispatcher where wired, including engineering workspace and
specialized packs. For command adapters reached only by existing in-process
callers or tests, characterize the adapter directly and keep its reachability.
Examples of starting coverage are `tests/cli-engineering-quality.test.ts`
and `tests/desktop-tui-bounded-execution-workspace.test.ts`.

Record stdout and stderr independently as raw UTF-8 bytes plus the numeric
exit status, first against the unmodified slice baseline and then against
the extracted command. Use spawned CLI tests for routing, actual channel
writes, and exit behavior, including a packed binary smoke case. Retain
in-process coverage for command branches that need injected filesystem,
provider, clock, and ID fixtures. Use isolated identical project trees,
stable roots, deterministic clock and IDs, fixed locale and non-interactive
stdio. Use platform-specific fixtures when the pre-existing platform
behavior differs. Compare bytes without trimming, reserializing JSON,
normalizing line endings, or masking dynamic fields after capture. Include
key order, whitespace, final newline, empty channels, and signal-free exit.
Check domain results, file state, approval and rollback separately from
output snapshots. Keep the existing daemon and Desktop contract tests.

The move preserves storage ownership, validation, approval, capabilities,
bounded file collection, write ordering, timeouts, retries, and rollback.
Move manifest and approval file argument loading to CLI with the existing
input precedence. Validate untrusted data through the same validators and
pass approved data to the existing application operations. Keep sensitive
diagnostics and redaction at their current boundaries. Do not retry
mutations at the presentation boundary. Rendering still happens once per
command with the same limits and no extra project traversal. Use
[accessibility guidance](../../governance/ACCESSIBILITY.md) for readable
fallbacks and verify that plain text, ordering and diagnostic placement are
preserved. Existing installations and stored data need no migration.
Roll back a slice as a unit with its source moves, imports, and rule changes.

## Sequence, dependency enforcement, and review

1. **AFS-4a, foundation and inception.** Extract formatting, process result
   and command adaptation. Remove the three filename exceptions and retarget
   existing CLI dispatch and tests. Preserve workshop, discovery, blueprint,
   scaffold and inception contract tests.
2. **AFS-4b, workspace families.** Move bounded execution, continuous loop,
   existing project, and feature intent adapters and extract the mixed
   renderers. Remove the four filename exceptions and preserve daemon
   consumers. The combined application component decreases from 25 to 23
   members when its two workspace command modules leave.
3. **AFS-4c, engineering quality and specialized packs.** Extract commands,
   remove both forwarding files, retain the shared policy and checker
   catalog, and retarget the external apply import. The former cycle traverses
   `index.ts → engineering-quality-entry.ts → engineering-quality/index.ts →
cli-specialized-packs-external.ts` through the combined
   graph, then follows external apply back to the root. The checker reports
   the 25-member baseline and an in-memory simulation of the workspace
   removal, external adapter removal, and direct apply import leaves an
   18-member residual with no engineering-quality modules. Shrink the
   existing exception to the measured residual. Keep the separate adoption
   and harness root-barrel work in its own scope.

After 4c, extend `scripts/check-dependencies.mjs` to enforce the terminal
boundary in tracked application source. Keep the existing ban on importing
or re-exporting CLI. Add syntax-aware checks for process argument and terminal
stream access, process exit calls and assignments, terminal-only command
adapters and formatters, and CLI outcome records pairing exit codes with
output streams. Use source tokens and module specifiers so comments and
strings do not create matches. Cover dot and constant bracket access,
`node:process` imports and aliases, and direct or forwarded CLI exports.
Use targeted symbol checks for known terminal renderers and exit mappers
alongside architectural tests for names and signatures. Generic text fields,
document exports, and process capture are valid application data. Identify
the pre-existing out-of-scope doctor, policy, activity and process cases by
exact file and symbol if matched. Reject new or widened exceptions, include
negative and positive fixtures, and report the file and violation. This gate
guards the migration and new code without requiring unrelated stage edits.

Each implementation slice has its own review, staged checks, characterization
comparison, cycle check and full `pnpm verify`. The implementation author
records the baseline and resulting source metrics. The reviewer checks
compatibility and dependency direction, and the Project Owner decides whether
to approve the design and authorize implementation.

| RAID item                                                   | Response                                                                                                                                |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Risk: command bytes or error routing drift                  | Require the byte comparison and process assertions before each slice merges.                                                            |
| Assumption: structured consumers need the same data         | Keep wire versions and run existing daemon and Desktop contract tests.                                                                  |
| Issue: legacy barrel and terminal debt outside these slices | Record the measured residual and enforce a shrink-only exception set.                                                                   |
| Dependency: Owner review and approval                       | Review source destinations, typed results and characterization matrix in this PR. Begin 4a only after merge and explicit authorization. |

Moving entire mixed modules would pull shared daemon model construction into
CLI. Leaving a forwarding compatibility path in application would retain
the dependency the design removes. Moving only command adaptation and using
existing structured operations limits churn and keeps the remaining
application interfaces reusable.
