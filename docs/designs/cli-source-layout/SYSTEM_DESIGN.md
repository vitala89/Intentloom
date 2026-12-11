# CLI source layout

**Status** · Proposed for Project Owner review. The Owner authorized preparing
the AFS-7 design. Implementation requires explicit Owner approval of this
design and a merged design pull request.

**Baseline** · `main` at `0b8759b3e700dd07e72b3d56082c72dc3b61dbae`
(2026-12-11, Europe/Berlin), following AFS-4c and both parts of AFS-5.
The tracked source tree contains 94 files, with 66 at its root and 28 in 11
named directories.

## Classification

The internal import boundary is a design decision. The separate design and
implementation pull requests follow [Design First](../../governance/DESIGN_FIRST_POLICY.md).
The later layout migration preserves behavior and follows the refactor track.
The package boundary comes from [Architecture](../../architecture/ARCHITECTURE.md#interactive-presentation-boundary),
and command names use the existing vocabulary from [Domain Modeling](../../governance/DOMAIN_MODELING.md).
The [AFS-7 roadmap](../../architecture/packages-stabilization/audit-follow-up-slices.md#afs-7-cli-source-layout)
defines the order. This design requests approval for the internal layout and
the context-prefix amendment in section 3.

## 1. Problem, scope, and acceptance

A maintainer adding a command currently has to navigate 66 loose source
files, several generations of presentation directories, and multiple
dispatch contracts. Give each top-level CLI command one directory and put
reused code in the context that owns it. This scope covers `packages/cli/src`,
its import consumers, and the checks that enforce its layout.

| ID        | Acceptance criterion                                                                                                                                                                                                                                                                                                                                                                           |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CLI-AC-01 | Three tracked files sit directly under `src/`: `bin.ts`, `cli-entry.ts`, and `index.ts`. This meets the task limit of eight total files and the repository limit of eight besides `index.ts`.                                                                                                                                                                                                  |
| CLI-AC-02 | The deepest new directory is at most three levels below `src/`. A top-level command has a `<command>-command.ts` entry and puts its command-specific parsing in `<command>-parse.ts`. Existing reusable code lives in named contexts. The implementation PR applies the section 3 amendment to `NAMING_CONVENTIONS.md` and every mapped target follows it. `index.ts` remains the only barrel. |
| CLI-AC-03 | Commands import only within their own command context or from non-command contexts. Shared contexts and parsers have no reverse dependency on dispatch or another command. The dependency checker enforces the resolved edges.                                                                                                                                                                 |
| CLI-AC-04 | The packed executable, command routes, flags, defaults, exit codes, stdout, stderr, JSON, and filesystem effects match the baseline. AFS-4 snapshots retain their bytes.                                                                                                                                                                                                                       |
| CLI-AC-05 | The implementation deletes all 65 CLI `loose-file` entries and introduces zero naming or dependency exceptions.                                                                                                                                                                                                                                                                                |

The change is limited to the AFS-7 layout. P1K.13 and other roadmap stages
are outside its scope, along with new commands, CLI UX changes, and
application API or persistence changes.

## 2. Verified current architecture

`scripts/build-cli.mjs` bundles `src/bin.ts` to the manifest's
`dist/intentloom.cjs` executable. `src/index.ts` is the internal
application compatibility facade used by existing tests. The package
exports map exposes `./package.json`.

`bin.ts` supplies argv, the catalog root, and stdout/stderr callbacks to
`runCliEntry`. That entry intercepts Foundation, Inception, Blueprint, and
Specialized Packs before calling the main dispatcher in `command.ts`.
`command.ts` is 162 physical lines and `cli-entry.ts` is 34. The main
dispatcher owns the existing global help and version checks, command
selection, and fallback error-to-exit-code mapping.

```mermaid
flowchart TD
    Process["intentloom executable"] --> Bin["src/bin.ts"]
    Bin --> Entry["src/cli-entry.ts"]
    Entry --> Early["Foundation, Inception, Blueprint, Specialized Packs"]
    Entry --> Main["src/command.ts"]
    Main --> RootCommands["Root command and parser modules"]
    RootCommands --> RootShared["Root formatters and project metadata"]
    RootCommands --> App["@intentloom/application and existing dependencies"]
    Early --> Named["AFS-4 presentation modules and AFS-5 contracts"]
    Named --> App
```

The existing directories already identify owners. AFS-4 left presentation in
`foundation/`, `inception/`, `engineering-quality/`, `bounded-execution/`,
`continuous-loop/`, `existing-project/`, and `feature-intent/`. AFS-5
placed dispatch, harness, security, and engineering-workspace contracts in
named directories. The inventory accounts for all eleven contexts.

## 3. Proposed architecture

```mermaid
flowchart TD
    Bin["src/bin.ts"] --> Entry["src/cli-entry.ts"]
    Entry --> Dispatch["dispatch/dispatch-command.ts"]
    Entry --> Early["Early command entry modules"]
    Dispatch --> Ordinary["Other command entry modules"]
    subgraph Commands["src/commands/&lt;command&gt;/"]
        Early --> Parser["That command's parser"]
        Ordinary --> Parser
    end
    Entry --> Contracts["dispatch/dispatch-contracts.ts"]
    Dispatch --> Contracts
    Early --> Contexts["Named contexts: arguments, output, project, foundation, provider-cache"]
    Ordinary --> Contexts
    Parser --> Contexts
    Early --> Application["@intentloom/application and existing dependencies"]
    Ordinary --> Application
    Contexts --> Application
```

`dispatch/` owns main command selection, package-wide usage, and the
argument and I/O contract used by entry points. `arguments/` owns shared
flag parsing such as Foundation and Inception's existing workspace flag
reader. `project/` owns project path and metadata interpretation.
`output/` owns cross-command text rendering. `provider-cache/` owns the
cache operation and its result type used by Clean and the formatter.
Existing named presentation contexts own their typed view-to-output
adaptation. They can call the same application operations they call today.

`foundation/`, `inception/`, and `engineering-workspace/` hold shared
presentation and operations. `commands/foundation/` and
`commands/inception/` hold only the argv entry points and parsing.

Directory depth is measured from `src/`. The mapping uses at most two
directory levels today, leaving a third level for a genuine command
subcontext. Import concrete files with the existing ESM `.js` specifiers.
Context directories use kebab-case names.

### Proposed amendment to Context prefixes

The implementation PR applies this amendment to
[`NAMING_CONVENTIONS.md` Context prefixes](../../governance/NAMING_CONVENTIONS.md#context-prefixes).
When forming a module or contract filename prefix, join the context
directories below `src/` with hyphens and omit a collection directory
whose children are peer contexts, such as `commands/`. For example,
`commands/security/security-parse.ts` uses `security` as its prefix, while
`neutron/mutation/review/neutron-mutation-review-diff.ts` retains all three
context components. Keep basenames unique across the package.

## 4. Where each current file goes

Both columns are relative to `packages/cli/src/`. The table covers all 94
files on the verified main baseline. In each of the 12 rows with multiple
destinations, the first is the primary target for the original file and
the others identify extractions. A matching path in both columns means
the file stays at that path.

| Current path                                                           | Target path                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `adopt-command.ts`                                                     | `commands/adopt/adopt-command.ts`                                                                                                                                                                                                                                             |
| `adopt-parse.ts`                                                       | `commands/adopt/adopt-parse.ts`                                                                                                                                                                                                                                               |
| `bin.ts`                                                               | `bin.ts`                                                                                                                                                                                                                                                                      |
| `bounded-execution/bounded-execution-workspace-command.ts`             | `bounded-execution/bounded-execution-workspace-command.ts`                                                                                                                                                                                                                    |
| `checkpoint-command.ts`                                                | `commands/checkpoint/checkpoint-command.ts`                                                                                                                                                                                                                                   |
| `checkpoint-parse.ts`                                                  | `commands/checkpoint/checkpoint-parse.ts`                                                                                                                                                                                                                                     |
| `clean-cache.ts`                                                       | `provider-cache/provider-cache-clean.ts`                                                                                                                                                                                                                                      |
| `clean-command.ts`                                                     | `commands/clean/clean-command.ts`, `commands/clean/clean-parse.ts`                                                                                                                                                                                                            |
| `cli-entry.ts`                                                         | `cli-entry.ts`                                                                                                                                                                                                                                                                |
| `cli-project-metadata.ts`                                              | `project/project-metadata.ts`                                                                                                                                                                                                                                                 |
| `command.ts`                                                           | `dispatch/dispatch-command.ts`                                                                                                                                                                                                                                                |
| `conformance-command.ts`                                               | `commands/conformance/conformance-command.ts`, `commands/conformance/conformance-parse.ts`                                                                                                                                                                                    |
| `context-command.ts`                                                   | `commands/context/context-command.ts`                                                                                                                                                                                                                                         |
| `context-parse.ts`                                                     | `commands/context/context-parse.ts`                                                                                                                                                                                                                                           |
| `continuous-loop/continuous-loop-workspace-command.ts`                 | `continuous-loop/continuous-loop-workspace-command.ts`                                                                                                                                                                                                                        |
| `delegate-command.ts`                                                  | `commands/delegate/delegate-command.ts`                                                                                                                                                                                                                                       |
| `delegate-parse.ts`                                                    | `commands/delegate/delegate-parse.ts`                                                                                                                                                                                                                                         |
| `diff-command.ts`                                                      | `commands/diff/diff-command.ts`                                                                                                                                                                                                                                               |
| `diff-parse.ts`                                                        | `commands/diff/diff-parse.ts`                                                                                                                                                                                                                                                 |
| `dispatch/dispatch-contracts.ts`                                       | `dispatch/dispatch-contracts.ts`                                                                                                                                                                                                                                              |
| `doctor-command.ts`                                                    | `commands/doctor/doctor-command.ts`, `commands/doctor/doctor-parse.ts`                                                                                                                                                                                                        |
| `engineering-quality/engineering-quality-catalog-command.ts`           | `engineering-quality/engineering-quality-catalog-command.ts`                                                                                                                                                                                                                  |
| `engineering-quality/engineering-quality-checkers-command.ts`          | `engineering-quality/engineering-quality-checkers-command.ts`                                                                                                                                                                                                                 |
| `engineering-quality/engineering-quality-external-pack-command.ts`     | `commands/specialized-packs/specialized-packs-external-pack-command.ts`                                                                                                                                                                                                       |
| `engineering-quality/engineering-quality-external-pack-input.ts`       | `commands/specialized-packs/specialized-packs-external-pack-input.ts`                                                                                                                                                                                                         |
| `engineering-quality/engineering-quality-external-pack-renderer.ts`    | `commands/specialized-packs/specialized-packs-external-pack-renderer.ts`                                                                                                                                                                                                      |
| `engineering-quality/engineering-quality-graph-command.ts`             | `engineering-quality/engineering-quality-graph-command.ts`                                                                                                                                                                                                                    |
| `engineering-quality/engineering-quality-specialized-packs-command.ts` | `commands/specialized-packs/specialized-packs-catalog-command.ts`                                                                                                                                                                                                             |
| `engineering-quality/engineering-quality-standards-command.ts`         | `engineering-quality/engineering-quality-standards-command.ts`                                                                                                                                                                                                                |
| `engineering-quality/engineering-quality-viewmodel-renderer.ts`        | `engineering-quality/engineering-quality-viewmodel-renderer.ts`                                                                                                                                                                                                               |
| `engineering-workspace-blueprint-command.ts`                           | `commands/blueprint/blueprint-command.ts`, `commands/blueprint/blueprint-parse.ts`                                                                                                                                                                                            |
| `engineering-workspace-command.ts`                                     | `commands/foundation/foundation-command.ts`, `commands/foundation/foundation-parse.ts`, `commands/inception/inception-command.ts`, `commands/inception/inception-parse.ts`, `arguments/arguments-workspace-flags.ts`, `engineering-workspace/engineering-workspace-output.ts` |
| `engineering-workspace-foundation-scaffold.ts`                         | `commands/foundation/foundation-scaffold-route.ts`, `commands/foundation/foundation-scaffold-parse.ts`                                                                                                                                                                        |
| `engineering-workspace/engineering-workspace-command-result.ts`        | `engineering-workspace/engineering-workspace-command-result.ts`                                                                                                                                                                                                               |
| `engineering-workspace/engineering-workspace-contracts.ts`             | `engineering-workspace/engineering-workspace-contracts.ts`                                                                                                                                                                                                                    |
| `evaluate-command.ts`                                                  | `commands/evaluate/evaluate-command.ts`                                                                                                                                                                                                                                       |
| `evaluate-parse.ts`                                                    | `commands/evaluate/evaluate-parse.ts`                                                                                                                                                                                                                                         |
| `evidence-command.ts`                                                  | `commands/evidence/evidence-command.ts`, `commands/evidence/evidence-parse.ts`                                                                                                                                                                                                |
| `existing-project/existing-project-workspace-command.ts`               | `existing-project/existing-project-workspace-command.ts`                                                                                                                                                                                                                      |
| `feature-intent/feature-intent-workspace-command.ts`                   | `feature-intent/feature-intent-workspace-command.ts`                                                                                                                                                                                                                          |
| `formatters.ts`                                                        | `output/output-formatters.ts`                                                                                                                                                                                                                                                 |
| `foundation/foundation-blueprint-command.ts`                           | `foundation/foundation-blueprint-operation.ts`                                                                                                                                                                                                                                |
| `foundation/foundation-blueprint-renderer.ts`                          | `foundation/foundation-blueprint-renderer.ts`                                                                                                                                                                                                                                 |
| `foundation/foundation-discovery-command.ts`                           | `foundation/foundation-discovery-command.ts`                                                                                                                                                                                                                                  |
| `foundation/foundation-discovery-renderer.ts`                          | `foundation/foundation-discovery-renderer.ts`                                                                                                                                                                                                                                 |
| `foundation/foundation-scaffold-command.ts`                            | `foundation/foundation-scaffold-command.ts`                                                                                                                                                                                                                                   |
| `foundation/foundation-scaffold-renderer.ts`                           | `foundation/foundation-scaffold-renderer.ts`                                                                                                                                                                                                                                  |
| `foundation/foundation-workshop-command.ts`                            | `foundation/foundation-workshop-command.ts`                                                                                                                                                                                                                                   |
| `foundation/foundation-workshop-renderer.ts`                           | `foundation/foundation-workshop-renderer.ts`                                                                                                                                                                                                                                  |
| `governance-adoption-format.ts`                                        | `output/output-governance-adoption.ts`                                                                                                                                                                                                                                        |
| `harness-benchmark-command.ts`                                         | `commands/harness/harness-benchmark-command.ts`                                                                                                                                                                                                                               |
| `harness-command.ts`                                                   | `commands/harness/harness-command.ts`, `commands/harness/harness-parse.ts`                                                                                                                                                                                                    |
| `harness/harness-contracts.ts`                                         | `commands/harness/harness-contracts.ts`                                                                                                                                                                                                                                       |
| `inception/inception-session-command.ts`                               | `inception/inception-session-command.ts`                                                                                                                                                                                                                                      |
| `inception/inception-session-renderer.ts`                              | `inception/inception-session-renderer.ts`                                                                                                                                                                                                                                     |
| `index.ts`                                                             | `index.ts`                                                                                                                                                                                                                                                                    |
| `init-command.ts`                                                      | `commands/init/init-command.ts`                                                                                                                                                                                                                                               |
| `init-parse.ts`                                                        | `commands/init/init-parse.ts`                                                                                                                                                                                                                                                 |
| `inspect-command.ts`                                                   | `commands/inspect/inspect-command.ts`, `commands/inspect/inspect-parse.ts`                                                                                                                                                                                                    |
| `memory-command.ts`                                                    | `commands/memory/memory-command.ts`                                                                                                                                                                                                                                           |
| `memory-parse.ts`                                                      | `commands/memory/memory-parse.ts`                                                                                                                                                                                                                                             |
| `mutation-outcome.ts`                                                  | `output/output-mutation-outcome.ts`                                                                                                                                                                                                                                           |
| `neutron-command.ts`                                                   | `commands/neutron/neutron-command.ts`                                                                                                                                                                                                                                         |
| `neutron-parse.ts`                                                     | `commands/neutron/neutron-parse.ts`                                                                                                                                                                                                                                           |
| `plan-command.ts`                                                      | `commands/plan/plan-command.ts`                                                                                                                                                                                                                                               |
| `plan-parse.ts`                                                        | `commands/plan/plan-parse.ts`                                                                                                                                                                                                                                                 |
| `profile-command.ts`                                                   | `commands/profile/profile-command.ts`                                                                                                                                                                                                                                         |
| `profile-parse.ts`                                                     | `commands/profile/profile-parse.ts`                                                                                                                                                                                                                                           |
| `project-command-context.ts`                                           | `project/project-command-context.ts`                                                                                                                                                                                                                                          |
| `proposal-command.ts`                                                  | `commands/proposal/proposal-command.ts`                                                                                                                                                                                                                                       |
| `proposal-parse.ts`                                                    | `commands/proposal/proposal-parse.ts`                                                                                                                                                                                                                                         |
| `rank-command.ts`                                                      | `commands/rank/rank-command.ts`                                                                                                                                                                                                                                               |
| `rank-parse.ts`                                                        | `commands/rank/rank-parse.ts`                                                                                                                                                                                                                                                 |
| `security-command.ts`                                                  | `commands/security/security-command.ts`                                                                                                                                                                                                                                       |
| `security-findings-command.ts`                                         | `commands/security/security-findings-command.ts`                                                                                                                                                                                                                              |
| `security-operations-command.ts`                                       | `commands/security/security-operations-command.ts`                                                                                                                                                                                                                            |
| `security-parse.ts`                                                    | `commands/security/security-parse.ts`                                                                                                                                                                                                                                         |
| `security/security-contracts.ts`                                       | `commands/security/security-contracts.ts`                                                                                                                                                                                                                                     |
| `session-command.ts`                                                   | `commands/session/session-command.ts`                                                                                                                                                                                                                                         |
| `session-parse.ts`                                                     | `commands/session/session-parse.ts`                                                                                                                                                                                                                                           |
| `skill-command.ts`                                                     | `commands/skill/skill-command.ts`                                                                                                                                                                                                                                             |
| `skill-parse.ts`                                                       | `commands/skill/skill-parse.ts`                                                                                                                                                                                                                                               |
| `specialized-packs-command.ts`                                         | `commands/specialized-packs/specialized-packs-command.ts`, `commands/specialized-packs/specialized-packs-parse.ts`                                                                                                                                                            |
| `summary-command.ts`                                                   | `commands/summary/summary-command.ts`                                                                                                                                                                                                                                         |
| `summary-parse.ts`                                                     | `commands/summary/summary-parse.ts`                                                                                                                                                                                                                                           |
| `sync-command.ts`                                                      | `commands/sync/sync-command.ts`                                                                                                                                                                                                                                               |
| `sync-parse.ts`                                                        | `commands/sync/sync-parse.ts`                                                                                                                                                                                                                                                 |
| `timeline-command.ts`                                                  | `commands/timeline/timeline-command.ts`, `commands/timeline/timeline-parse.ts`                                                                                                                                                                                                |
| `ui-command.ts`                                                        | `commands/ui/ui-command.ts`, `commands/ui/ui-parse.ts`                                                                                                                                                                                                                        |
| `update-command.ts`                                                    | `commands/update/update-command.ts`                                                                                                                                                                                                                                           |
| `update-parse.ts`                                                      | `commands/update/update-parse.ts`                                                                                                                                                                                                                                             |
| `usage.ts`                                                             | `dispatch/dispatch-usage.ts`                                                                                                                                                                                                                                                  |
| `workspace-command.ts`                                                 | `commands/workspace/workspace-command.ts`                                                                                                                                                                                                                                     |
| `workspace-parse.ts`                                                   | `commands/workspace/workspace-parse.ts`                                                                                                                                                                                                                                       |

The CLI does not currently dispatch the AFS-4 bounded execution, continuous
loop, existing project, or feature intent presenters as new top-level
commands. The four engineering-quality catalog, checkers, graph, and
standards presenters are likewise consumed directly by tests. Their paths
remain in their existing presentation contexts. The move preserves that
reachability and keeps the existing `workspace` command distinct.

The two uses of Foundation Blueprint converge on the typed operation in
`foundation/`. The Blueprint command extracts its own argv, and the
Foundation workshop continues calling the same operation with the same
typed arguments. Harness benchmark and Security findings and operations
stay within their respective command directories. Specialized Packs keeps
both its top-level dispatch and its subcommand adapters inside its command
directory, while the shared engineering-quality view-model renderer keeps
its context. Existing test imports follow the moved files directly.

## 5. Import rules and enforcement

1. Only `cli-entry.ts` and `dispatch/dispatch-command.ts` import command
   entry modules across command boundaries. The entry and dispatcher keep
   their existing precedence and error handling. Other dispatch files,
   including contracts and usage, have no command imports.
2. A module under `commands/<command>/` can import within its own
   directory, the named non-command contexts, and existing package
   dependencies. It cannot reach a sibling command, directly or through
   the entry, dispatcher, or bin. A command parser can import its own
   argument types and parsing modules and can use shared argument and
   project modules. The parser does not import the command entry.
3. Named non-command contexts have no import into the command tree or
   into modules that dispatch it. The CLI remains a presentation adapter
   and application use cases continue to own project operations.
4. Use the existing parser and relative resolver in
   `scripts/check-dependencies.mjs` for static imports, type-only imports,
   re-exports, and resolvable dynamic imports. Classify source and target by
   normalized repository path and use the first directory under
   `commands/` as the command identity. Enforce both directions stated
   above through `pnpm deps:check`. Extend `tests/check-dependencies.architecture.test.ts`
   with fixtures for same-command access, sibling rejection, shared-to-command
   rejection, and the two dispatch entry points. The existing cycle check
   continues to cover the full package.

`dispatch/dispatch-contracts.ts` supplies the existing `CliIo` shape to
the workspace, harness, and security contracts. The migration can express
the identical I/O interfaces as aliases of that existing shape.
Keep their current names at their consuming modules where needed.
The separate exit-code and dependency types retain their existing unions
and options. This is a type-only consolidation. It does not change the
order or wording of writes.

## 6. Alignment and grandfather entries

The [naming exception registry](../../governance/file-name-exceptions.json)
has exactly 65 entries under `loose-file` prefixed by `packages/cli/src/`.
They are all current root files except `index.ts`. The table identifies
the covered files by their root paths. Remove all 65 at once, including
`bin.ts` and `cli-entry.ts`, because the checker flags the entire set of
eligible root files only when the root exceeds the cap. No CLI entry
exists under `milestone-code`, `dumping-ground`, `layer-suffix`,
`forbidden-directory`, `source-depth`, or `test-kind-suffix`.

The historical `existing-oversized-growth` record for `command.ts` in
[quality exceptions](../../governance/quality-exceptions.json) is separate
from naming. There is no live grandfathered size baseline to carry to
`dispatch/dispatch-command.ts`. Measure moved files and new parser
extractions against [Code Quality Standards](../../governance/CODE_QUALITY_STANDARDS.md).
Extract cohesive parsing responsibilities where listed in the mapping,
keeping parse errors and validation order intact.

## 7. Data, contracts, and operational behavior

Requests continue to flow from argv through fixed command dispatch and
parsing to the existing application calls. Responses and failures go to
the same output channels through the existing I/O interface. An invalid
flag is rejected at the same stage, with the same message and exit code,
and before the same operations. Package metadata, executable name,
artifact versions, storage ownership, and project lifecycle stay as they are.

The existing transaction, retry, timeout, rollback, idempotency, path
validation, and authorization behavior carry over to the new paths. The opt-in doctor
transport retains its explicit endpoint and token-file handling, following
[ADR-0010](../../decisions/ADR-0010-opt-in-cli-daemon-doctor.md). No runtime
dependency or network call is introduced. CLI help, output channels and
plain-text and JSON output remain available as before. No visual
accessibility review is needed for directory-level changes.

## 8. Migration, verification, and rollback

Use one behavior-preserving implementation pull request after approval.
Before moving files, record the exact test commands, baseline results,
source counts, and measured file sizes on the implementation base. Use
two commits so reviewers can inspect the moves before the extractions.

1. Use `git mv` to move each file whose primary target changes. Update
   import paths, including direct test imports, and preserve the original
   module bodies so Git can detect the renames. Remove the 65 stale CLI
   `loose-file` entries in this commit. The staged naming checker rejects
   them as soon as the root files move.
2. Extract the parsers and shared modules from the 12 multi-destination
   rows. Apply the Context prefixes amendment to `NAMING_CONVENTIONS.md`
   and add the dependency enforcement and architecture tests in section 5.

Preserve routing precedence, formatting, serialization, JSON field order,
status codes, and the packed artifact entry path. Review each commit for
unexpected import or side-effect changes.

Run the same process and characterization suites before and after the
move. Build and exercise the packed executable so the check covers the
manifest's actual bin target and the shipped catalog.

- Process tests: `tests/cli-schema.process.test.ts`,
  `tests/cli-sync.process.test.ts`, `tests/adoption-doctor-packed.process.test.ts`,
  and `tests/adapter-packed.process.test.ts`.
- AFS-4a through AFS-4c: `tests/engineering-workspace-presentation.characterization.test.ts`,
  `tests/workspace-commands.characterization.test.ts`,
  `tests/engineering-quality-cli-presentation.characterization.test.ts`,
  and `tests/specialized-packs-cli-presentation.characterization.test.ts`.
- Architecture: `tests/check-dependencies.architecture.test.ts`,
  `pnpm deps:check`, the file-name
  checker against the PR base, and the full `pnpm verify` gate.

Treat differences in stdout, stderr, exit codes, or project effects as
regressions. Keep the existing snapshot files byte-identical. Use the
compatibility matrix for Windows and POSIX path coverage. If rollback is
needed, revert the implementation PR together with its import, test-path,
and exception changes. No project data migration or rollback is required.

## 9. Plan and review

The engineer preparing the implementation owns the inventory refresh,
move, boundary tests, and before-and-after evidence. The reviewer checks
that each command has one owner and that only dispatch reaches commands
from outside the command tree. The Project Owner approves the design
before implementation begins.

A single implementation PR keeps the path map and the new checked boundary
atomic. Two PRs could reduce the diff per review, but would require a
temporary layout and defer enforcement or duplicate checks between phases.
Moving files without extracting the few shared or embedded parsing parts
would leave invalid cross-command paths or inconsistent parser ownership.

| RAID item                                                                     | Response                                                                                                                                 |
| ----------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Risk: command ownership changes dispatch order or messages                    | Keep the existing dispatch branches and parser order. Compare both channels and exit codes with the process and characterization suites. |
| Risk: moving command files breaks built, packed, or internal consumers        | Retain entry points. Verify the packed command and update internal test imports to their owning modules.                                 |
| Assumption: extracted code can preserve current side effects and output bytes | Record the baseline first and require identical snapshots and existing assertions after the move.                                        |
| Dependency: approval and current base                                         | Start implementation after explicit Owner approval and design merge. Recheck the inventory against the implementation base.              |
