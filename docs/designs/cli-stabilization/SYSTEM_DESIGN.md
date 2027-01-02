# CLI package stabilization

**Status.** Design merged as
[PR #804](https://github.com/vitala89/Intentloom/pull/804) on
`58dd242f5f769a68d42142eb67aaa8108d1e097c`. C0 merged as
[PR #805](https://github.com/vitala89/Intentloom/pull/805) on
`edfb9802f314f407122ff71425bce389019da810`. C1 merged as
[PR #806](https://github.com/vitala89/Intentloom/pull/806) on
`28025c206221577124d4444ea7820fca2f3ccd4e`. C2 merged as
[PR #807](https://github.com/vitala89/Intentloom/pull/807) on
`25a958c9f4132373c1c8e47dc2ef17e9edeaf87c`. C3 merged as
[PR #808](https://github.com/vitala89/Intentloom/pull/808) on
`2cf781b3d9de0c337ea9e3a6a3c4e04b6df48722`. C4.1 merged as
[PR #809](https://github.com/vitala89/Intentloom/pull/809) on
`3f82f5aea4080753da07a5dc71472e839841e944`. C4.2 merged as
[PR #810](https://github.com/vitala89/Intentloom/pull/810) on
`c550abd93cc27fba2311a2d1de61dcace2c11063`. C4.3 merged as
[PR #811](https://github.com/vitala89/Intentloom/pull/811) on
`2fefbe88ac4529d124800450c0ee92bf35176c73`. C4.4 merged as
[PR #812](https://github.com/vitala89/Intentloom/pull/812) on
`65a7947d2bdc0929959c6c924cf3fc676046ade5`. C4.5 merged as
[PR #813](https://github.com/vitala89/Intentloom/pull/813) on
`1fdfa2a43dcb9095b8292a582374d53d026eda3a`. C4.6 merged as
[PR #814](https://github.com/vitala89/Intentloom/pull/814) on
`c4bde45d322a4743db6bad70d60fd230a184b8cd`. C4.7 merged as
[PR #815](https://github.com/vitala89/Intentloom/pull/815) on
`42a6f5341301343c9932e0e3e64d6dad3c86686a`. C4.8 merged as
[PR #818](https://github.com/vitala89/Intentloom/pull/818) on
`c27a6e29f523ad97a910538d243d937fd968fb89`. C4.9 merged as
[PR #819](https://github.com/vitala89/Intentloom/pull/819) on
`43fd8084bbefcd308151e42080563dd5e4b84293`. C4.10 merged as
[PR #820](https://github.com/vitala89/Intentloom/pull/820) on
`d9035a44c0fb9dd22a2625c80ac4fee0698f82a5`. C4.11 merged as
[PR #821](https://github.com/vitala89/Intentloom/pull/821) on
`000f14600df966b878d484b54a088aa403e793a2`. C4.12 merged as
[PR #822](https://github.com/vitala89/Intentloom/pull/822) on
`cf76cdbe4451551057d6aa1f0384a62f8a989134`. C4.13 merged as
[PR #823](https://github.com/vitala89/Intentloom/pull/823) on
`7d1b3160ea39d4c7aa72f6f5f3adb06ba820f367`. C4.14 merged as
[PR #824](https://github.com/vitala89/Intentloom/pull/824) on
`f925b60e49b1b496fb3447470a6dfea47506a180`. C4.15 merged as
[PR #825](https://github.com/vitala89/Intentloom/pull/825) on
`8f0f7eba91a4635612a91a8b182bff5087bf3281`. C4.16 merged as
[PR #826](https://github.com/vitala89/Intentloom/pull/826) on
`74fcb7c71999db79e23adb154aef0fdd359b4ab8`. C4.17 is
[PR #827](https://github.com/vitala89/Intentloom/pull/827) and awaits
independent review.
Remaining C4 command families, C5, P5, P6, Undo U4, Desktop Undo U5,
AFS-6, and a release stay unstarted.

**Baseline.** `main` at `61860ad0708d098abecf46119baecd123ef93676`
(2026-12-30, Europe/Berlin), the squash of
[PR #803](https://github.com/vitala89/Intentloom/pull/803). Line counts
come from `measureProductionSource` in
`scripts/production-file-metrics.mjs`. Cycles and layers come from
`cyclesForRoot` and `collectDependencyReport` in
`scripts/check-dependencies.mjs`. Previous P1A CLI counts are historical.

## Classification

This is a behavior-preserving package stabilization, not a new feature.
[Design First](../../governance/DESIGN_FIRST_POLICY.md) requires a
separate design pull request because the work can change rendering
ownership, the CLI compatibility facade, and a cross-package import.
Packed command routes, flags, defaults, stdout, stderr, JSON, exit
codes, and filesystem effects do not change.

[Architecture](../../architecture/ARCHITECTURE.md#platform-foundation-boundary)
and [ADR-0007](../../decisions/ADR-0007-private-application-operation-boundary.md)
assign argument parsing, rendering, and exit-code mapping to the CLI.
[ADR-0006](../../decisions/ADR-0006-package-publishing-model.md) keeps
the public package without a programmatic import API.
[ADR-0010](../../decisions/ADR-0010-opt-in-cli-daemon-doctor.md) allows
only `intentloom doctor` to call the daemon, and only with an explicit
endpoint and token file. Names follow
[Naming conventions](../../governance/NAMING_CONVENTIONS.md) and
[Domain modeling](../../governance/DOMAIN_MODELING.md). Budgets are
[Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md)
sections 3 to 5. The program row is
[P4](../../architecture/packages-stabilization/ratchets-and-completion.md#13-other-packages-not-modified-in-p1a).

AFS-4 already moved command adapters and terminal text out of
application. AFS-7 already moved CLI source into command and context
directories ([PR #713](https://github.com/vitala89/Intentloom/pull/713)).
This design does not redo those layouts. It records the remaining CLI
stabilization work after P3.

P3 is complete. [PR #803](https://github.com/vitala89/Intentloom/pull/803)
merged as `61860ad0`. VR-01 through VR-09 remain the P3 gate evidence on
`72366ccd`. Verify Main on `61860ad0` succeeded for CodeQL, Ubuntu Node
22, and Documentation. Automatic Compatibility did not start and is not
treated as passed. Desktop Rust did not run on that docs-only merge.

## 1. Problem, scope, and acceptance

The P1A CLI row described 66 root-heavy files, a stale `command.ts`
ceiling, a star re-export of application, and an open rendering-ownership
decision. Those measurements no longer describe `main`. The remaining
problems are narrower:

- `packages/cli/src/index.ts` still star-exports `@intentloom/application`
  as an internal test facade.
- `doctorExitCode` still lives in application and is the named leftover
  from the AFS-4 presentation move.
- `doctor-command.ts` imports `packages/daemon/src/index.ts` by a relative
  path. The CLI manifest does not declare `@intentloom/daemon` or
  `@intentloom/core`, although CLI source imports both.
- Twenty-two CLI functions have a physical span above the 80-line hard
  limit.
- `docs/governance/quality-exceptions.json` still names the deleted
  `packages/cli/src/command.ts`.

| ID    | Acceptance criterion                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CR-01 | Packed `intentloom` keeps the current binary name, `dist/intentloom.cjs` entry, catalog and profile assets, command routes, flags, defaults, stdout, stderr, JSON field order, and exit codes. Characterization from section 11 matches the baseline.                                                                                                                                                                                                                                                                                             |
| CR-02 | CLI source layout keeps the AFS-7 command and context directories, a deepest depth of three, and no new context barrel. Required root files are `bin.ts` and `cli-entry.ts`. `index.ts` may remain while the internal application star facade is needed. C3 may delete that unused facade. Two remaining root files still meet the naming limit of eight tracked root files besides `index.ts`. No slice adds a CLI `loose-file` or naming exception.                                                                                             |
| CR-03 | `pnpm deps:check` reports no CLI cycle and no new layer violation. Application, daemon, MCP, and Desktop still do not import CLI source. The one remaining CLI relative import into another package is either removed or recorded as an Owner-accepted residual.                                                                                                                                                                                                                                                                                  |
| CR-04 | Application keeps structured operations, view models, and document formatters. Process rendering, usage text, and CLI exit mapping stay in the CLI, except residuals the Owner explicitly keeps. The application terminal-boundary check stays clean.                                                                                                                                                                                                                                                                                             |
| CR-05 | The public `intentloom` package still exports only `./package.json`. No programmatic CLI API is added. Internal test imports may keep relative paths into `packages/cli/src`.                                                                                                                                                                                                                                                                                                                                                                     |
| CR-06 | Direct doctor and opt-in daemon doctor keep ADR-0010 behavior: explicit endpoint and token file, no token flag, no daemon start, and matching content-safe findings and exit codes.                                                                                                                                                                                                                                                                                                                                                               |
| CR-07 | C4 splits every CLI function whose measured line count is above the 80-line hard limit, or the Owner records an explicit exception for that function that meets every field in [Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md) section 7. A residual note without that Owner-approved exception is not sufficient. No CLI production file exceeds 400 effective lines or 700 physical lines. C5 may remove the stale `command.ts` exception record. Any other new exception needs that same Owner-approved section 7 record. |
| CR-08 | `pnpm verify` passes on each implementation pull request. P5, P6, Undo U4, Desktop Undo U5, and AFS-6 stay unstarted. C1 may add `@intentloom/core` and `@intentloom/daemon` only as CLI workspace `devDependencies`. The published package keeps no runtime `dependencies` field. Standalone npm installation continues to run the bundled CLI.                                                                                                                                                                                                  |
| CR-09 | JSON and human doctor output, unknown-command usage on stderr with exit 2, `--version` `1.0.2` with exit 0, and `--help` with exit 0 stay as measured on this baseline.                                                                                                                                                                                                                                                                                                                                                                           |

### Non-goals

- No production edit in this design pull request.
- No new command, flag, JSON field, exit code, or public npm API.
- No second CLI layout migration and no redo of AFS-4 or AFS-7.
- No daemon, MCP, or Desktop stabilization. Those remain P5.
- No move of structured application view models into the CLI.
- No CI policy change.

## 2. Revalidated measurements

P1A recorded `intentloom` CLI as 66 files, 8,490 effective lines, and
8,990 physical lines, with `engineering-workspace-command.ts` at
334 / 357. The same checkers, run on this baseline, give:

| Measure                           | P1A record | This baseline |
| --------------------------------- | ---------: | ------------: |
| Files under `packages/cli/src`    |         66 |           111 |
| Effective lines                   |      8,490 |        10,719 |
| Physical lines                    |      8,990 |        11,363 |
| Root files, including `index.ts`  |         66 |             3 |
| `src/index.ts` effective/physical |          — |         1 / 3 |
| Files over 250 effective lines    |          — |             0 |
| Files over 400 effective lines    |          — |             0 |
| Deepest directory below `src/`    |          — |             3 |

The extra files since P1A are the AFS-4 presentation modules and the
AFS-7 command and parser split. `command.ts` is gone. The largest file
is `project/project-metadata.ts` at 241 / 253.

Directory totals on this baseline:

| Directory                | Files | Effective | Physical |
| ------------------------ | ----: | --------: | -------: |
| root                     |     3 |        44 |       49 |
| `commands/`              |    76 |     7,693 |    8,158 |
| `foundation/`            |     8 |       647 |      689 |
| `engineering-quality/`   |     5 |       455 |      491 |
| `project/`               |     2 |       419 |      440 |
| `output/`                |     3 |       412 |      434 |
| `dispatch/`              |     3 |       205 |      211 |
| `arguments/`             |     1 |       179 |      184 |
| `inception/`             |     2 |       164 |      182 |
| `bounded-execution/`     |     1 |       129 |      133 |
| `feature-intent/`        |     1 |       106 |      109 |
| `continuous-loop/`       |     1 |       101 |      104 |
| `existing-project/`      |     1 |        85 |       89 |
| `engineering-workspace/` |     3 |        44 |       50 |
| `provider-cache/`        |     1 |        36 |       40 |

Largest files:

| File                                               | Effective | Physical |
| -------------------------------------------------- | --------: | -------: |
| `project/project-metadata.ts`                      |       241 |      253 |
| `commands/doctor/doctor-command.ts`                |       229 |      236 |
| `commands/memory/memory-command.ts`                |       225 |      230 |
| `output/output-mutation-outcome.ts`                |       206 |      217 |
| `commands/security/security-operations-command.ts` |       186 |      196 |

### Function spans

A physical-span scan from each `function` or exported arrow start to its
closing brace found 22 functions above 80 lines and 43 above 40 lines.
The scan includes comments and blank lines inside the span. It is a
review inventory, not a second budget checker. C4 remeasures each
function on the implementation base against the 80-line hard limit.
A function that remains above that limit needs an Owner-approved
exception under
[Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md)
section 7, with every required field recorded.

| Span | Function                       | File                                                    |
| ---: | ------------------------------ | ------------------------------------------------------- |
|  194 | `runMemoryCommand`             | `commands/memory/memory-command.ts`                     |
|  169 | `runSecurityOperationsCommand` | `commands/security/security-operations-command.ts`      |
|  159 | `runWorkspaceCommand`          | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`           | `commands/proposal/proposal-command.ts`                 |
|  141 | `parseWorkspaceFlags`          | `arguments/arguments-workspace-flags.ts`                |
|  137 | `runSessionCommand`            | `commands/session/session-command.ts`                   |
|  131 | `runSecurityFindingsCommand`   | `commands/security/security-findings-command.ts`        |
|  124 | `runAdoptCommand`              | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`        | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`           | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `parseBlueprintFlags`          | `commands/blueprint/blueprint-parse.ts`                 |
|  114 | `runUpdateCommand`             | `commands/update/update-command.ts`                     |
|  113 | `runCli`                       | `dispatch/dispatch-command.ts`                          |
|  102 | `runNeutronCommand`            | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`         | `commands/checkpoint/checkpoint-command.ts`             |
|   98 | `validateProjectSkills`        | `commands/doctor/doctor-command.ts`                     |
|   94 | `runDoctorCommand`             | `commands/doctor/doctor-command.ts`                     |
|   92 | `parseSpecializedPacksFlags`   | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`       | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze`   | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`       | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`               | `commands/rank/rank-command.ts`                         |

### Cycles, layers, and imports

`cyclesForRoot` on `packages/cli/src` is empty with and without
re-exports. `pnpm deps:check` passed with 1 grandfathered application
cycle and 0 layer violations. The application terminal-boundary checker
reported 0 findings. `doctorExitCode` remains allowed only at its
declaration and the application barrel re-export.

CLI package-specifier import sites:

| Specifier                       | Sites |
| ------------------------------- | ----: |
| `@intentloom/application`       |    58 |
| `@intentloom/protocol`          |    18 |
| `@intentloom/core`              |    12 |
| `@intentloom/evidence-provider` |     6 |
| `@intentloom/validator`         |     6 |
| `@intentloom/evidence-analysis` |     4 |
| `@intentloom/evidence-git`      |     4 |
| `@intentloom/core/adoption`     |     3 |

CLI source uses only the application root barrel. It does not import
application subpaths. One relative cross-package import remains:

`packages/cli/src/commands/doctor/doctor-command.ts` →
`../../../../daemon/src/index.js` (`requestDaemonDoctor`).

`packages/cli/package.json` declares workspace `devDependencies` on
application, protocol, validator, and the three evidence packages. It
does not declare `@intentloom/core` or `@intentloom/daemon`, although
CLI source already imports both. The manifest has no `dependencies`
field. The public `exports` map is only `./package.json`. The packed
`files` list is the bundled `dist/intentloom.cjs`, `dist/catalog`,
`dist/profiles`, `README.md`, and `LICENSE`. Standalone npm
installation runs that bundled binary and does not resolve private
workspace packages.

### Consumers

| Consumer    | How it reaches CLI or application                                                                                                                    |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Packed CLI  | `bin.intentloom` → `dist/intentloom.cjs`                                                                                                             |
| Tests       | 120 files, 181 path mentions of `packages/cli/src`. Most call `runCli` or `runCliEntry`. One fixture imports types from `packages/cli/src/index.ts`. |
| Daemon      | Imports `@intentloom/application`. Does not import CLI.                                                                                              |
| MCP         | Imports `@intentloom/application`. Does not import CLI.                                                                                              |
| Desktop     | Imports `@intentloom/protocol` only. Does not import CLI or application.                                                                             |
| TUI         | `intentloom ui` in `commands/ui/ui-command.ts`. Read-only workspace text over `getInteractiveWorkspaceState`.                                        |
| Application | Does not import CLI. Application `src/index.ts` is 346 / 347.                                                                                        |

Application still holds structured view models, including foundation,
inception, workspace, and engineering-quality models. Those are shared
read models, not process adapters.

## 3. Current architecture

```mermaid
flowchart TD
    User["Operator"] --> Bin["packages/cli/src/bin.ts"]
    Bin --> Entry["cli-entry.ts"]
    Entry --> Early["foundation / inception / blueprint / specialized-packs"]
    Entry --> Dispatch["dispatch/dispatch-command.ts"]
    Early --> Commands["commands/ and presentation contexts"]
    Dispatch --> Commands
    Commands --> Parse["command parsers"]
    Commands --> Render["CLI formatters and exit mapping"]
    Commands --> App["@intentloom/application"]
    Commands --> DoctorDaemon["relative import of daemon src"]
    DoctorDaemon --> Daemon["@intentloom/daemon requestDaemonDoctor"]
    Daemon --> App
    MCP["MCP stdio"] --> App
    Desktop["Desktop"] --> Protocol["@intentloom/protocol"]
    Protocol --> Daemon
    Tests["tests/"] --> Entry
    Tests --> Dispatch
    Facade["cli/src/index.ts"] --> App
    Tests --> Facade
```

`bin.ts` is the only production module that reads `process.argv` or
writes `process.exitCode`. It passes argv, catalog root, and stdout /
stderr callbacks into `runCliEntry`. Early routes intercept Foundation,
Inception, Blueprint, and Specialized Packs. `runCli` owns `--version`,
`--help`, remaining command selection, and the fallback error mapping:
schema and validation failures exit 3 on stderr; other thrown errors
exit 2.

JSON output is produced in command modules with `JSON.stringify(..., null, 2)`.
Human output uses CLI formatters. Application operations return typed
results. The TUI formats `InteractiveWorkspaceState` inside
`ui-command.ts`.

## 4. Proposed architecture

```mermaid
flowchart TD
    User["Operator"] --> Bin["bin.ts process adapter"]
    Bin --> Entry["cli-entry.ts"]
    Entry --> Dispatch["dispatch and early command entries"]
    Dispatch --> Parse["parsers"]
    Dispatch --> Ops["application operations"]
    Dispatch --> Render["CLI rendering and exit mapping"]
    Render --> Process["stdout / stderr / exit code"]
    Ops --> Models["application results and view models"]
    Doctor["doctor --daemon-endpoint"] --> DaemonPkg["@intentloom/daemon public client"]
    DaemonPkg --> Ops
    MCP["MCP"] --> Ops
    Desktop["Desktop"] --> Protocol["protocol + daemon"]
    Protocol --> Ops
```

The proposed shape keeps the current process flow. It changes ownership
only where current evidence shows a leftover:

1. Keep AFS-7 directories. Root files stay `bin.ts` and `cli-entry.ts`.
   `index.ts` remains only while the unused facade is still imported.
2. Keep structured view models and document formatters in application.
3. Keep CLI as the owner of argv, human and JSON process output, and
   exit codes.
4. Replace the daemon relative import with the existing
   `@intentloom/daemon` client export, and declare `@intentloom/core`
   and `@intentloom/daemon` as CLI workspace `devDependencies` only.
5. Treat `doctorExitCode` as the remaining rendering-ownership decision
   in section 5.
6. Retarget the remaining facade consumers, then delete
   `packages/cli/src/index.ts` in C3 if nothing else imports it. CR-02
   allows that deletion.

No new package, renderer framework, or command registry is proposed.
The current `if (args[0] === ...)` dispatch is the existing contract.

## 5. Rendering ownership alternatives

ADR-0007 assigns JSON and human rendering, and exit-code mapping, to
the CLI. AFS-4 moved the command adapters. The remaining candidates
are listed with the consumer evidence.

| Candidate                                                                       | Current owner | Consumers                                                     | Recommendation                                                                             |
| ------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Command adapters and terminal text moved by AFS-4                               | CLI           | CLI and tests                                                 | Keep in CLI                                                                                |
| Structured view models                                                          | Application   | CLI, daemon, MCP, Desktop                                     | Keep in application                                                                        |
| `renderAssessmentReport`                                                        | Application   | assessment tests; document export                             | Keep in application. It renders a report document, not process argv.                       |
| `renderEngineeringQualityPullRequestEvidence`                                   | Application   | quality task tests                                            | Keep in application. Same reason.                                                          |
| `formatScaffoldPlanDryRun`                                                      | Application   | foundation and inception planners                             | Keep in application. Callers use it as plan text, not CLI I/O.                             |
| `formatNeutronContextPrompt` and `formatExtensionLockfile`                      | Application   | Neutron and lockfile writers                                  | Keep in application. These are stored or prompt documents.                                 |
| Nested `exitCode` on existing-project doctor summary and security policy result | Application   | structured results already excluded by AFS-4                  | Keep. They are result fields, not process mapping.                                         |
| `doctorExitCode`                                                                | Application   | CLI doctor command and several tests                          | Move to CLI if the Owner accepts OD-1. The only production caller is `doctor-command.ts`.  |
| CLI `index.ts` star re-export                                                   | CLI facade    | `tests/fixtures/cli-fault-runner.ts`; two tests name the path | Delete in C3 after those consumers no longer import the facade. CR-02 allows the deletion. |

### Alternatives considered

**A. Leave rendering ownership unchanged.** Lowest migration risk.
Leaves the ADR-0007 leftover and the application barrel export of
`doctorExitCode`. Acceptable only if the Owner records that residual.

**B. Move every remaining `render*` / `format*` function to the CLI.**
Rejected. Those functions have application or document consumers. Moving
them would drag daemon, MCP, and stored-document paths across the
process boundary without a demonstrated CLI-only consumer.

**C. Recommended: keep structured and document rendering in
application; move only process exit mapping that the CLI already
performs.** `doctorExitCode` is a one-line mapping from doctor findings
to `0 | 3`. The CLI already maps other command statuses. Tests that
import `doctorExitCode` from application would import the CLI helper or
assert the packed doctor exit code.

**D. Create a shared presentation package.** Rejected. No second
runtime consumer needs a new package. ADR-0006 and the architecture
rules forbid a new package without a demonstrated consumer.

## 6. Dependency direction and public API contracts

Allowed direction after P4:

```text
CLI / TUI / MCP
        ↓
@intentloom/application
        ↓
core / validator / protocol / adapters / evidence

CLI doctor daemon mode
        ↓
@intentloom/daemon client
        ↓
application doctor operation

Desktop
        ↓
protocol → daemon → application
```

Rules that stay:

- Application never imports CLI, daemon transport, MCP, or Desktop.
- Desktop never imports application or CLI.
- CLI may import application, protocol, validator, core, evidence
  packages, and the daemon client required by ADR-0010.
- CLI must not import daemon `src/` by relative path if OD-2 is
  accepted.
- Tests may import CLI modules by relative path. That is not a public
  API.

Public contracts that must not change without a new ADR:

- Package name `intentloom`, binary `intentloom`, Node `>=22`.
- `exports["./package.json"]` only.
- No published runtime `dependencies`. Workspace packages used at
  build time stay in `devDependencies`.
- Bundled `dist/intentloom.cjs` plus `dist/catalog` and `dist/profiles`.
  Standalone npm installation runs that bundle.
- `CliExitCode = 0 | 2 | 3 | 4 | 5` at the dispatch boundary.
- `--json` object shapes already asserted by CLI tests.
- Daemon doctor wire contract from ADR-0008 and ADR-0010.

The application barrel remains the CLI's operation import. P4 does not
retarget CLI imports onto application subpaths unless a later Owner
brief asks for that. Application already publishes those subpaths for
other consumers.

## 7. Security and authorization boundaries

- The CLI remains a local process adapter. It does not add network
  listeners, telemetry, or automatic daemon start.
- Daemon doctor stays opt-in. The token is read from a file path, never
  accepted as a flag, printed, or persisted. Connection, authentication,
  framing, timeout, and protocol failures stay safe CLI failures.
- Mutation commands keep existing plan, approval, dry-run, and
  transaction gates. P4 does not add Apply, Undo, or Neutron mutation
  tools.
- JSON and human error paths must not start printing secrets, tokens, or
  raw provider payloads that current tests already redact or omit.
- Relative import of daemon source is a boundary smell, not a verified
  vulnerability. It still couples the packed CLI build to daemon
  internals.
- Generic Approved Apply `planDigest` remains the P3 residual. P4 does
  not change validator or Neutron digest checks.
- Authorization stays at application and daemon boundaries. CLI parsers
  reject malformed argv before operations run.

## 8. Behavior-preserving migration slices

Each slice is a separate implementation pull request after this design
is approved and merged. Recheck measurements on the implementation base.

| Slice | Change                                                                                                                                                                                                                                                                                                                                                                                                         | Depends on        |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| C0    | Add characterization for packed help, version, unknown command, doctor JSON and human output, daemon-doctor opt-in failures, and the current `doctorExitCode` mapping. No production move.                                                                                                                                                                                                                     | Design approval   |
| C1    | Add `@intentloom/core` and `@intentloom/daemon` as `devDependencies` with `workspace:*` in `packages/cli/package.json`. Do not add a `dependencies` field. Keep published `files` limited to the bundled CLI, catalog, profiles, README, and LICENSE. Import `requestDaemonDoctor` from `@intentloom/daemon`. Keep ADR-0010 flags and failures. Standalone npm installation must still run the bundled binary. | C0, OD-2          |
| C2    | Move `doctorExitCode` to a CLI module. Keep the same `0 \| 3` rule. Retarget the CLI doctor command and tests. Remove the application export if no remaining consumer needs it.                                                                                                                                                                                                                                | C0, OD-1          |
| C3    | Point `cli-fault-runner.ts` at application types. Update `tests/desktop-workflow-trigger-coverage.test.ts` and `tests/compatibility-event-class.test.ts` if they still name `packages/cli/src/index.ts`. Delete the unused facade. CR-02 allows that deletion.                                                                                                                                                 | C0, OD-3          |
| C4    | Remeasure function sizes on the implementation base. Split every function above 80 lines, starting with `runCli`, `runDoctorCommand`, `parseWorkspaceFlags`, and the largest command runners. Preserve branch order and output bytes. Any function still above 80 lines needs an Owner-approved section 7 exception before the slice can merge.                                                                | C0                |
| C5    | Remove the stale `packages/cli/src/command.ts` quality-exception record if the checker still loads it. Add a new exception only when the Owner approves a section 7 record for a remaining over-limit function.                                                                                                                                                                                                | Design approval   |
| G     | Re-measure CR-01 through CR-09 on the final implementation SHA.                                                                                                                                                                                                                                                                                                                                                | C0–C5 as approved |

C4 may land as several pull requests, one command family at a time.
Do not mix a behavior change into a split. If the Owner rejects OD-1,
C2 becomes a recorded residual and C4 still proceeds.

## 9. Compatibility

Preserve:

- Direct CLI doctor versus daemon doctor content-safe equivalence.
- Existing-project, quality, foundation, and specialized-pack
  characterization snapshots.
- Packed adoption and doctor process tests.
- CLI / MCP evidence equivalence tests.
- Internal `runCli` injection of `FileSystem` and catalog root.

A moved `doctorExitCode` must return `3` when any finding has severity
`error`, otherwise `0`. Doctor JSON currently includes `changes`,
`diagnostics`, `errors`, and `findings`. On this repository, packed
`doctor --root . --json` exited 3 with 4 findings. That is baseline
evidence for this tree, not a promise about other projects.

Unknown commands print usage on stderr and exit 2. `--version` prints
`1.0.2` and exits 0. `--help` exits 0.

## 10. Security, accessibility, and failure cases

Help and human CLI text stay plain terminal output. No Desktop layout
changes. Accessibility review for this program is limited to keeping
the existing readable TUI text fallback covered by
`desktop-tui-*.test.ts`.

Failure cases that characterization must keep:

- Malformed flags exit before the operation.
- Schema catalog failure exits 3.
- Validation failure exits 3.
- Other thrown configuration errors exit 2.
- Daemon doctor without both endpoint and token file fails closed.
- Daemon doctor does not create a runtime directory or start
  `intentloomd`.

## 11. Characterization tests and architecture ratchets

Baseline runs on this design branch, Node v24.24.0, pnpm 10.12.4,
after `pnpm build`:

| Check                                                                        | Result                                                                                                                                                                                        |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm deps:check`                                                            | PASS. 1 grandfathered cycle, 0 layer violations                                                                                                                                               |
| Application terminal-boundary architecture tests                             | PASS                                                                                                                                                                                          |
| Dependency architecture tests                                                | PASS                                                                                                                                                                                          |
| `tests/cli-doctor.test.ts`                                                   | PASS                                                                                                                                                                                          |
| Quality and specialized-pack CLI presentation characterization               | PASS                                                                                                                                                                                          |
| `tests/cli-mcp-evidence-equivalence.test.ts`                                 | PASS                                                                                                                                                                                          |
| `tests/cli-sync.process.test.ts`                                             | PASS                                                                                                                                                                                          |
| `tests/adoption-doctor-packed.process.test.ts`                               | PASS                                                                                                                                                                                          |
| `tests/adapter-packed.process.test.ts`                                       | PASS                                                                                                                                                                                          |
| Packed `intentloom --version` / `--help` / unknown command / `doctor --json` | PASS as recorded in section 9                                                                                                                                                                 |
| `tests/cli-schema.process.test.ts`                                           | Later suitable-environment `pnpm verify` executed all 16 tests and passed. See the correction verification below.                                                                             |
| Full `pnpm verify`                                                           | The required gate is a standard `pnpm verify` with default timeouts. Diagnostic 60s timeout overrides from the first design session are not that gate. See the correction verification below. |

### Correction verification

The first design session recorded a failed local `pnpm verify` on the
design VM. Review asked for a successful standard run, including
`tests/cli-schema.process.test.ts`. Diagnostic timeout overrides do not
replace that gate.

| Environment                                              | SHA                                           | Command                | Result                                                                                                                                                                                                                                                              |
| -------------------------------------------------------- | --------------------------------------------- | ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design VM, Linux 4 CPU, Node v24.24.0, pnpm 10.12.4      | working tree of this correction before commit | standard `pnpm verify` | FAIL twice. 525 files passed, 2 failed. `tests/existing-project-adoption-apply-immediate-stale.test.ts` timed out at 15s. `tests/cli-schema.process.test.ts` hook timed out at 10s and skipped 16 tests. Isolated default-timeout reruns of those two files passed. |
| Fresh Linux cloud VM, 4 CPU, Node v22.23.4, pnpm 10.12.4 | `1f6b393cd2b2be63c796ec55e11bc13a6f2e4f3e`    | standard `pnpm verify` | PASS. 527 files passed. 4112 tests passed, 3 skipped. `tests/cli-schema.process.test.ts` executed 16 tests and passed. No timeout overrides.                                                                                                                        |
| Darwin 10 CPU, Node v22.23.2, pnpm 10.12.4               | `1f6b393cd2b2be63c796ec55e11bc13a6f2e4f3e`    | standard `pnpm verify` | PASS. 527 files passed. 4112 tests passed, 3 skipped. `tests/cli-schema.process.test.ts` executed 16 tests and passed. No timeout overrides.                                                                                                                        |
| Fresh Linux cloud VM, 4 CPU, Node v22.23.4, pnpm 10.12.4 | `f23fa2b80c9ba9110017a2fb9e52c92d95bef369`    | standard `pnpm verify` | PASS. 527 files passed. 4112 tests passed, 3 skipped. `tests/cli-schema.process.test.ts` executed 16 tests and passed. No timeout overrides.                                                                                                                        |

This documentation correction does not change production code, test
timeouts, CI policy, or security boundaries. Implementation pull
requests still re-run `pnpm verify` on their own SHA.

Implementation characterization, before production moves:

- Packed and process: `tests/cli-schema.process.test.ts`,
  `tests/cli-sync.process.test.ts`,
  `tests/adoption-doctor-packed.process.test.ts`,
  `tests/adapter-packed.process.test.ts`.
- Doctor: `tests/cli-doctor.test.ts` and daemon-doctor cases already in
  that suite.
- Presentation snapshots from AFS-4.
- Architecture: `tests/check-dependencies.architecture.test.ts`,
  `tests/application-terminal-boundary.architecture.test.ts`,
  `pnpm deps:check`.
- Exit mapping: existing `doctorExitCode` tests listed in section 2
  consumers.

Ratchets to add with C1 or C2, not in this design PR:

- Fail a CLI relative import into `packages/daemon/src`.
- Keep the application terminal-boundary allowlist for `doctorExitCode`
  only while that symbol remains in application.

## 12. SWOT, RACI, RAID, and Owner decisions

**Strengths.** AFS-4 and AFS-7 already moved presentation and layout.
CLI files are inside the hard size limits. CLI cycles are gone. The
application terminal-boundary check is clean. Packed CLI, daemon, MCP,
and Desktop already follow the documented consumer split.

**Weaknesses.** The CLI facade still star-exports application. Doctor
exit mapping still lives in application. Doctor daemon mode uses a
relative daemon source import. Several command and parser functions
exceed 80 lines. The quality-exception file still names deleted
`command.ts`.

**Opportunities.** P4 can close the ADR-0007 leftover without a new
package. Declaring the daemon client matches an import the packed CLI
already bundles. Function splits can follow the existing command
directories.

**Threats.** Moving `doctorExitCode` without characterization can change
doctor exit 3. Retargeting the daemon import can break packed doctor
mode if the bundle entry changes. Declaring workspace packages as
published runtime dependencies would break standalone npm installation.
A function split that reorders parser branches can change usage errors.
Treating historical P1A counts as current would hide the real remaining
work.

**Decision requested.** Approve this design so later implementation
pull requests may start at C0. This pull request still does not
implement.

| Decision        | When to choose it                                       | Effect                                                |
| --------------- | ------------------------------------------------------- | ----------------------------------------------------- |
| Approve         | CR-01–CR-09, slice order, and the Owner decisions below | Authorizes separate implementation PRs starting at C0 |
| Request changes | A slice, ownership move, or residual is wrong           | Design PR stays open; no implementation               |
| Reject          | Prefer leaving the current CLI contracts unchanged      | P4 stays unstarted                                    |

### Unresolved Owner decisions

| ID   | Decision                                                                                                                 | Recommended answer                                                                                                                                                                                                              |
| ---- | ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| OD-1 | Move `doctorExitCode` from application to CLI?                                                                           | Yes. ADR-0007 assigns exit mapping to the CLI, and the only production caller is the doctor command.                                                                                                                            |
| OD-2 | Replace the daemon relative import with `@intentloom/daemon` and declare the workspace packages the CLI already imports? | Yes. Add `@intentloom/core` and `@intentloom/daemon` as CLI workspace `devDependencies` only. Keep the bundled standalone CLI and ADR-0010 behavior. Do not add a published runtime dependency or a new third-party dependency. |
| OD-3 | Keep `packages/cli/src/index.ts` as an application star facade?                                                          | Delete the unused facade in C3 after `cli-fault-runner.ts` and the tests that name the path no longer import it. CR-02 allows that deletion. Keep `index.ts` only while a remaining consumer still imports it.                  |
| OD-4 | Split every function above 80 lines in P4, or leave some functions intact?                                               | Split every function above 80 lines. Leave a function intact only with an Owner-approved exception that records every section 7 field.                                                                                          |
| OD-5 | Retarget CLI application imports from the root barrel to existing application subpaths?                                  | No for P4. The CLI already uses the public application barrel. Subpath retargeting is a separate consumer change.                                                                                                               |

| Deliverable                     | Responsible     | Accountable   | Consulted            | Informed    |
| ------------------------------- | --------------- | ------------- | -------------------- | ----------- |
| This design                     | AI coding agent | Project Owner | Independent reviewer | Maintainers |
| Each later implementation slice | AI coding agent | Project Owner | Independent reviewer | Maintainers |

One person may hold more than one role. The Owner merges. The
independent reviewer reads the characterization plan and this design.
No personal names are assigned.

```text
Risk: Moving doctorExitCode changes doctor exit 3 or JSON findings.
Cause: Exit mapping leaves application while CLI doctor still owns rendering.
Potential impact: Scripts that key off doctor status mis-handle a healthy or failing project.
Likelihood: low if C0 locks current 0/3 mapping and packed doctor JSON.
Severity: high
Mitigation: Characterize before the move. Keep the same findings.some(error) rule.
Contingency: Revert C2.
Responsible: Independent reviewer.
Trigger: A doctor characterization or packed process assertion changes.
Status: open until C2 or an Owner residual.
```

```text
Risk: Daemon doctor packed mode breaks when the relative import is retargeted, or standalone npm installation starts resolving workspace packages.
Cause: The CLI bundle currently reaches daemon source by relative path. C1 adds workspace manifest entries.
Potential impact: Opt-in daemon doctor fails to start the client or changes error text. A published runtime dependency would make `npm install intentloom` resolve unpublished workspace packages.
Likelihood: medium if the package export, bundle entry, and `devDependencies` placement are not characterized.
Severity: high
Mitigation: C0 covers daemon-doctor success and failure. C1 adds only workspace `devDependencies` and the import specifier. Packed and standalone npm checks stay on the bundled binary.
Contingency: Revert C1.
Responsible: Independent reviewer.
Trigger: Daemon doctor characterization changes stdout, stderr, or exit code, or a packed install requires a workspace package.
Status: open until C1 or an Owner residual.
```

```text
Risk: A C4 split reorders parser branches or usage text.
Cause: Large parse and command functions mix flags, defaults, and dispatch.
Potential impact: A previously accepted argv is rejected, or the reverse.
Likelihood: medium if splits are done by line count rather than named flags.
Severity: high
Mitigation: Extract named flag groups. Keep characterization of help, unknown flags, and JSON.
Contingency: Revert the family slice.
Responsible: Independent reviewer.
Trigger: CLI process or command tests change stdout, stderr, or exit code.
Status: open until C4.
```

Issue: `tests/cli-schema.process.test.ts` rebuilds in `beforeAll` with a
10s hook timeout. A slow design VM can miss that hook. The suitable
environments in section 11 executed the 16 schema tests under the
standard gate. Do not weaken the test.

Assumption: AFS-4 and AFS-7 remain accepted and are not reopened by P4.

Dependencies: P3 completion on `main` `61860ad0`, this design, and later
Owner approval. Implementation does not start from this pull request.

## 13. Residuals, rollback, and completion

These stay outside P4 unless a later approved slice names them:

- Application document formatters and structured view models.
- Nested `exitCode` fields on existing-project and security-policy
  results.
- Daemon `src/index.ts` size. That is P5.
- MCP `src/index.ts` size. That is P5.
- Application barrel size. That remains the P1 surface.
- The grandfathered application Neutron cycle.
- The Approved Apply `planDigest` residual from P3.

Rollback: revert the implementation pull request, including manifest,
import, test, and exception edits. No project-data migration is
required.

P4 is complete only when CR-01 through CR-09 hold on a merged
implementation SHA, residuals are recorded, and the Owner accepts the
gate audit. This design pull request does not complete P4.

## 14. What this pull request does not do

This pull request records the P4 design, fresh CLI measurements, and
P3 completion in the present-state records. It does not move source,
add production tests, add a dependency, start C0, change CI policy, or
merge itself. Implementation waits for independent architectural review
and Project Owner approval.

## 15. C0 characterization evidence

C0 locks current CLI behavior with tests and documentation only. It
does not change production code, package dependencies, public APIs,
timeouts, or CI. Baseline is `main`
`58dd242f5f769a68d42142eb67aaa8108d1e097c`, the merge of PR #804.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52665300898](https://github.com/vitala89/Intentloom/actions/runs/52665300898)),
Documentation
([52665300871](https://github.com/vitala89/Intentloom/actions/runs/52665300871)),
and CodeQL
([52665300818](https://github.com/vitala89/Intentloom/actions/runs/52665300818)).
Governance runs on pull requests, not on the merge commit. Desktop
Rust did not run on that docs-only merge. Automatic Compatibility did
not start and is not treated as passed.

### 15.1 Coverage matrix

| Contract                            | Existing evidence                                                          | C0 addition                                                                                               |
| ----------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Packed `--help`, `help`, empty argv | Packed help exit 0 in publish-readiness; built help exit 0 in sync process | Exact frozen usage stdout, empty stderr, exit 0                                                           |
| Packed `--version`                  | Trimmed `1.0.2` in packed adoption, adapter, publish, and sync tests       | Exact `1.0.2\n` stdout, empty stderr, exit 0                                                              |
| Unknown command                     | Family unknown-command exit 2                                              | Packed and in-process usage on stderr, empty stdout, exit 2                                               |
| Doctor JSON keys and pretty print   | Finding codes and exit codes in doctor and packed adoption tests           | Top-level key order `changes`, `diagnostics`, `findings`, `errors` and finding key order                  |
| Human doctor output                 | Healthy output contains `installation-healthy`                             | Exact healthy and unhealthy human lines for a temp fixture                                                |
| `doctorExitCode` 0 or 3             | Diagnostics, adoption, and specialized-pack tests                          | Severity table: empty, info, warning map to 0; any error maps to 3                                        |
| Direct versus daemon doctor         | `tests/daemon.test.ts` JSON equivalence                                    | Packed live-daemon JSON equivalence, exit codes, stdout, stderr, and unchanged files                      |
| Daemon opt-in and token file        | Paired flags, missing token, short token, auth failure                     | Raw `--daemon-token` rejected; token-file alone rejected; empty token file too short; token bytes omitted |
| No daemon start or mutation         | Doctor dry-run and packed doctor snapshot tests                            | Absent daemon fails with `daemon connection failed` and creates no endpoint                               |
| Schema and malformed argv           | `tests/cli-schema.process.test.ts`; doctor unknown option                  | Missing `--root` value exits 2 before the operation                                                       |

The frozen usage bytes live in
`tests/fixtures/cli/dispatch-usage.txt`. Packed process help and
unknown-command stderr must match that fixture, including the trailing
newline added by the process adapter.

### 15.2 Residual gaps

- C0 does not recharacterize every command route. Existing command
  tests remain the route evidence.
- Direct human doctor includes remediation. Daemon human doctor omits
  it. ADR-0010 equivalence stays on the content-safe JSON fields.
- Packed live-daemon success uses asynchronous CLI execution so an
  in-process daemon can answer. The packed process timeout stays at
  the existing 5s Linux budget.
- Existing missing-token tests still match `ENOENT` or `no such file`
  rather than one host-specific message.
- `tests/cli-schema.process.test.ts` rebuilds in `beforeAll` with a
  10s hook timeout. A loaded full-suite run can skip those 16 tests.
  An isolated default-timeout rerun is required before treating them
  as passed. C0 does not change that timeout.

### 15.3 Validation on this C0 branch

Environment: Linux cloud VM, Node v22.23.4, pnpm 10.12.4. Working tree
is the C0 branch based on `58dd242f`.

| Check                                                       | Result                                                                                                                                                                              |
| ----------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| New characterization and packed-process tests               | PASS. First isolated run: 5 files, 24 tests. Later focused run: 15 files, 216 passed, 2 skipped                                                                                     |
| Existing doctor, daemon, packed, schema, architecture tests | PASS in the focused run above. Isolated schema later failed some retries when `pnpm build` exceeded the 10s hook, then passed 16 tests                                              |
| `pnpm deps:check`                                           | PASS. 1 grandfathered cycle, 0 layer violations                                                                                                                                     |
| Architecture tests                                          | PASS                                                                                                                                                                                |
| `pnpm docs:build`                                           | PASS                                                                                                                                                                                |
| Documentation-boundary tests                                | PASS                                                                                                                                                                                |
| `pnpm format:check`                                         | PASS inside `pnpm verify`                                                                                                                                                           |
| Standard `pnpm verify`                                      | PASS on `f84046fd`, `c5f3c067`, and exact HEAD `c63cebf9`: 532 files passed, 4137 tests passed, 3 skipped. Earlier schema-hook and unit-timeout failures are not treated as passed. |
| Isolated reruns of the unrelated unit failures              | PASS for `existing-project-adoption-apply-immediate-stale.test.ts` and `evidence-checker.test.ts`                                                                                   |
| `pnpm verify:staged`                                        | PASS. Commit hooks checked the staged test and documentation files                                                                                                                  |
| `git diff --check`                                          | PASS                                                                                                                                                                                |

Failed earlier `pnpm verify` runs are not treated as passed. C0 does not
raise timeouts. After the packed live-daemon correction, standard
`pnpm verify` passed on `f84046fd3616cd18373063c0f33b2112ace0b4e2`,
`c5f3c067bceee108007b58e77cfbb4799ade41c4`, and exact HEAD
`c63cebf9ccaab31667e1513f73e27f7106552626`: 532 files passed, 4137
tests passed, 3 skipped. Earlier runs on `c5f3c067` and `c63cebf9`
failed from the 10s schema hook or unrelated 15s unit timeouts; those
runs are not treated as passed. Isolated packed-contract and unit
reruns passed. Isolated schema still failed some retries when
`pnpm build` exceeded the 10s hook.

### 15.4 What C0 does not do

C0 does not start C1 through C5, move `doctorExitCode`, retarget the
daemon import, delete the CLI facade, split functions, or complete P4.

## 16. C1 dependency-boundary evidence

C1 declares the workspace packages the CLI already imports and
replaces the remaining relative daemon source import. It does not
move `doctorExitCode`, delete the CLI facade, split functions, add a
runtime `dependencies` field, change CI, or complete P4. Baseline is
`main` `edfb9802f314f407122ff71425bce389019da810`, the merge of
PR #805.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52808233581](https://github.com/vitala89/Intentloom/actions/runs/52808233581)),
Documentation
([52808233514](https://github.com/vitala89/Intentloom/actions/runs/52808233514)),
and CodeQL
([52808233414](https://github.com/vitala89/Intentloom/actions/runs/52808233414)).
Governance runs on pull requests, not on the merge commit. Desktop
Rust did not run on that test merge. Automatic Compatibility did not
start and is not treated as passed.

### 16.1 Change summary

- `packages/cli/package.json` adds `@intentloom/core` and
  `@intentloom/daemon` as `devDependencies` with `workspace:*`.
- The lockfile importer `packages/cli` gains only those two workspace
  links.
- `doctor-command.ts` imports `requestDaemonDoctor` from
  `@intentloom/daemon`.
- `pnpm deps:check` fails a CLI relative import into
  `packages/daemon/src`. The architecture test is
  `tests/cli-daemon-import.architecture.test.ts`.
- Published `files`, `exports`, binary, and the bundled
  `dist/intentloom.cjs` stay unchanged. The packed manifest still has
  no runtime `dependencies` field.

### 16.2 Validation on this C1 branch

Environment: Linux cloud VM, Node v24.24.0, pnpm 10.12.4. Exact SHA
`91b70dfbe1ed4ee4b5c6f01655f3d6b5f792d220` on
`refactor/p4-cli-dependency-boundaries`, based on `edfb9802`.

| Check                            | Result                                                      |
| -------------------------------- | ----------------------------------------------------------- |
| C0 characterization tests        | PASS unchanged                                              |
| Packed live-daemon contracts     | PASS. `tests/cli-contracts.process.test.ts`                 |
| Packed npm and pnpm installation | PASS. `tests/package-publish-readiness.test.ts`             |
| Architecture ratchet             | PASS. 4 tests                                               |
| `pnpm deps:check`                | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`           | PASS on `91b70dfb`: 533 files, 4141 tests passed, 3 skipped |
| `pnpm docs:build`                | PASS on `91b70dfb`                                          |
| `pnpm verify:staged`             | PASS. Commit hooks checked 14 staged files                  |
| `git diff --check`               | PASS on `91b70dfb`                                          |

### 16.3 What C1 does not do

C1 does not start C2 through C5, move `doctorExitCode`, delete the
CLI facade, split functions, publish, or complete P4.

## 17. C2 doctor exit-code ownership evidence

C2 moves `doctorExitCode` from application into the CLI doctor
context. It keeps the same `0 | 3` mapping, retargets CLI and test
imports, removes the application export, and removes the obsolete
application terminal-boundary exception. It does not delete the CLI
facade, split functions, change daemon doctor wire mapping, change CI,
or complete P4. Baseline is `main`
`28025c206221577124d4444ea7820fca2f3ccd4e`, the merge of PR #806.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52814744504](https://github.com/vitala89/Intentloom/actions/runs/52814744504)),
Documentation
([52814744587](https://github.com/vitala89/Intentloom/actions/runs/52814744587)),
CodeQL
([52814744683](https://github.com/vitala89/Intentloom/actions/runs/52814744683)),
and Desktop Rust
([52814744725](https://github.com/vitala89/Intentloom/actions/runs/52814744725)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 17.1 Consumer inventory

| Consumer                                             | Previous import               | C2 action                                        |
| ---------------------------------------------------- | ----------------------------- | ------------------------------------------------ |
| `packages/cli/src/commands/doctor/doctor-command.ts` | `@intentloom/application`     | Import `./doctor-exit-code.js`                   |
| `tests/doctor-exit-code.characterization.test.ts`    | application barrel            | Retarget to the CLI module; assertions unchanged |
| `tests/doctor-diagnostics.test.ts`                   | application barrel            | Retarget import                                  |
| `tests/adoption-apply.test.ts`                       | application barrel            | Retarget import                                  |
| `tests/adoption-fixtures.test.ts`                    | application barrel            | Retarget import                                  |
| `tests/extension-health.test.ts`                     | `@intentloom/application`     | Retarget import                                  |
| specialized-pack doctor characterization tests       | `@intentloom/application`     | Retarget import                                  |
| Application barrel and lifecycle contracts           | declaration and re-export     | Remove the function and export                   |
| Terminal-boundary checker                            | allowlisted application sites | Remove the exception                             |
| Daemon doctor handlers                               | inline `0 \| 3` mapping       | Unchanged                                        |

No remaining production consumer needs the application export.
Daemon, MCP, and Desktop do not import `doctorExitCode`. Application
does not import CLI source.

### 17.2 Change summary

- New CLI module
  `packages/cli/src/commands/doctor/doctor-exit-code.ts` owns
  `doctorExitCode`. The mapping remains: any `error` finding returns
  `3`; otherwise `0`.
- Application `src/index.ts` is now 345 / 346 after removing the
  export. Lifecycle contracts keep `DoctorPlan` and related types.
- CLI source is 112 files, 10,725 effective lines, and 11,370
  physical lines. The new module is 6 / 7.
- Architecture tests now reject a remaining application
  `doctorExitCode` declaration or barrel re-export.

### 17.3 Validation on this C2 branch

Environment: Linux cloud VM, Node v24.24.0, pnpm 10.12.4. Exact SHA
`0ab2d9028c518f7077dc76860ad738647ae28677` on
`refactor/p4-cli-doctor-exit-code`, based on `28025c20`.

| Check                                   | Result                                                      |
| --------------------------------------- | ----------------------------------------------------------- |
| C0 characterization assertions          | PASS unchanged                                              |
| Packed doctor and live-daemon contracts | PASS                                                        |
| Packed npm and pnpm installation        | PASS                                                        |
| Architecture ratchet                    | PASS, including the new application rejection tests         |
| `pnpm deps:check`                       | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`                  | PASS on `0ab2d902`: 533 files, 4143 tests passed, 3 skipped |
| `pnpm docs:build`                       | PASS on `0ab2d902`                                          |
| `pnpm verify:staged`                    | PASS. Commit hooks checked 32 staged files                  |
| `git diff --check`                      | PASS on `0ab2d902`                                          |

### 17.4 What C2 does not do

C2 does not start C3 through C5, delete the CLI facade, split
functions, publish, or complete P4.

## 18. C3 compatibility facade removal evidence

C3 retargets the remaining facade consumers and deletes
`packages/cli/src/index.ts`. It does not add a replacement barrel,
change the packed CLI binary or package exports, split functions,
change CI, or complete P4. Baseline is `main`
`25a958c9f4132373c1c8e47dc2ef17e9edeaf87c`, the merge of PR #807.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52819291290](https://github.com/vitala89/Intentloom/actions/runs/52819291290)),
Documentation
([52819291470](https://github.com/vitala89/Intentloom/actions/runs/52819291470)),
CodeQL
([52819291248](https://github.com/vitala89/Intentloom/actions/runs/52819291248)),
and Desktop Rust
([52819291557](https://github.com/vitala89/Intentloom/actions/runs/52819291557)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 18.1 Consumer inventory

| Consumer                                          | Previous reference                                            | C3 action                                                                                                                  |
| ------------------------------------------------- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `tests/fixtures/cli-fault-runner.ts`              | type import and dynamic import of `packages/cli/src/index.js` | Import `TransactionStage` and `TransactionOptions` from `packages/application/src/generated-file/transaction-contracts.ts` |
| `tests/desktop-workflow-trigger-coverage.test.ts` | `cli-only` path `packages/cli/src/index.ts`                   | Retarget to remaining root file `packages/cli/src/bin.ts`; native assertions unchanged                                     |
| `tests/compatibility-event-class.test.ts`         | mixed docs and `packages/cli/src/index.ts`                    | Retarget to `packages/cli/src/bin.ts`; fail-closed assertions unchanged                                                    |
| Packed CLI                                        | `bin.intentloom` → `dist/intentloom.cjs`                      | Unchanged. Build entry remains `packages/cli/src/bin.ts`                                                                   |
| Application, daemon, MCP, Desktop                 | Do not import the CLI facade                                  | Unchanged                                                                                                                  |

Inventory of `packages/cli/src/index.ts`, `packages/cli/src/index.js`,
and `cli/src/index` found no remaining live import, type import, or
dynamic import after the retarget. Historical design and baseline
records still name the deleted facade as earlier evidence.

### 18.2 Change summary

- `packages/cli/src/index.ts` is deleted. No replacement barrel.
- CLI root files are `bin.ts` and `cli-entry.ts`. That satisfies CR-02:
  AFS-7 command and context directories stay, the deepest directory
  below `src/` stays within three, and no new context barrel or naming
  exception is added.
- CLI source is 111 files, 10,724 effective lines, and 11,367
  physical lines.
- Public `exports` remain only `./package.json`. Packed `files`,
  binary name, and bundled `dist/intentloom.cjs` stay unchanged.
- Application still does not import CLI source.

### 18.3 Validation on this C3 branch

Environment: Linux cloud VM, Node v24.24.0, pnpm 10.12.4. Exact SHA
`0b280fe11ef74fe6ca4b94a2c76b15aee4398e86` on
`refactor/p4-cli-remove-compatibility-facade`, based on `25a958c9`.

| Check                                                     | Result                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| C0 characterization assertions                            | PASS unchanged                                              |
| Transaction rollback process tests                        | PASS. `tests/cli-sync.process.test.ts`                      |
| Packed doctor, schema, adapter, and live-daemon contracts | PASS                                                        |
| Packed npm and pnpm installation                          | PASS. `tests/package-publish-readiness.test.ts`             |
| Path-fixture architecture and compatibility tests         | PASS                                                        |
| Architecture checks                                       | PASS, including daemon-import and terminal-boundary tests   |
| `pnpm deps:check`                                         | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`                                    | PASS on `0b280fe1`: 533 files, 4143 tests passed, 3 skipped |
| `pnpm docs:build`                                         | PASS on `0b280fe1`                                          |
| `pnpm verify:staged`                                      | PASS. Commit hooks checked 3 staged files                   |
| `git diff --check`                                        | PASS on `0b280fe1`                                          |

The first packed-process attempt failed because this VM checkout had
not reinstalled workspace links after C1 added `@intentloom/core`.
`pnpm install --frozen-lockfile` restored those links. The failed
attempt is not treated as passed.

### 18.4 What C3 does not do

C3 does not start C4 or C5, split functions, change CI policy,
publish, or complete P4.

## 19. C4.1 CLI dispatch decomposition evidence

C4.1 splits `runCli` in `packages/cli/src/dispatch/dispatch-command.ts`.
It does not refactor other command families, start C5, change CI, or
complete P4. Baseline is `main`
`2cf781b3d9de0c337ea9e3a6a3c4e04b6df48722`, the merge of PR #808.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52837404806](https://github.com/vitala89/Intentloom/actions/runs/52837404806)),
Documentation
([52837404765](https://github.com/vitala89/Intentloom/actions/runs/52837404765)),
CodeQL
([52837404675](https://github.com/vitala89/Intentloom/actions/runs/52837404675)),
and Desktop Rust
([52837404858](https://github.com/vitala89/Intentloom/actions/runs/52837404858)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 19.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runCli` was 113 lines, above the 80-line hard
limit. After the split and the await-boundary correction it is 39
lines with cyclomatic complexity 9. Every new or changed dispatch
function is within the 80-line hard limit and the preferred 40-line
target.

| Function                          | Before span | After span | After complexity |
| --------------------------------- | ----------: | ---------: | ---------------: |
| `runCli`                          |         113 |         39 |                9 |
| `resolveCliHelpOrVersion`         |           — |         19 |                7 |
| `mapCliDispatchError`             |           — |         28 |                4 |
| `routeHarnessOrEvidenceCommand`   |           — |         17 |                3 |
| `routeUnawaitedInspectionCommand` |           — |         25 |                7 |
| `routeWorkspaceSessionCommand`    |           — |         22 |                6 |
| `routeProjectMutationCommand`     |           — |         14 |                6 |
| `routeLearningWorkflowCommand`    |           — |         22 |                6 |
| `routeDelegationCommand`          |           — |         20 |                6 |

| File                                   | Before                | After                 |
| -------------------------------------- | --------------------- | --------------------- |
| `dispatch/dispatch-command.ts`         | 159 / 162             | 198 / 206             |
| `dispatch/dispatch-help.ts`            | —                     | 22 / 23               |
| `dispatch/dispatch-error.ts`           | —                     | 35 / 36               |
| CLI `src` files / effective / physical | 111 / 10,724 / 11,367 | 113 / 10,820 / 11,470 |

CLI functions above 80 lines went from 22 to 21. No new quality
exception was added. `dispatch-command.ts` stays the only dispatch
module that imports command entry files, matching the existing CLI
import boundary.

### 19.2 Change summary

- `resolveCliHelpOrVersion` keeps `--version` ahead of help, including
  `--version` anywhere in argv.
- Command routing stays in `dispatch-command.ts` and keeps the previous
  branch order. Route helpers return `undefined` synchronously when
  the command does not match, so a later command is invoked in the
  same turn as the original dispatcher. Harness still injects
  `fileSystem ?? nodeFileSystem`. Evidence still receives only argv
  and IO. Timeline still receives `{}` dependencies.
- `clean`, `inspect`, `timeline`, `conformance`, `doctor`, and `ui`
  stay unawaited. Later commands stay awaited. A synchronous throw
  from a matched route is mapped to exit 2. An awaited rejection is
  mapped. An unawaited rejection remains unmapped.
- Doctor handles `SchemaCatalogError` internally and writes that
  failure to stdout. That stdout channel is doctor-owned behavior. It
  does not by itself prove dispatch await equivalence.
- Schema, project-validation, and generic error mapping keep the same
  stderr or doctor-owned channels, JSON bytes, and exit codes 3 or 2.
- `tests/cli-dispatch.characterization.test.ts` locks version/help
  precedence, plan and doctor routing, awaited schema mapping, the
  doctor schema channel, invocation timing, synchronous throws, and
  awaited versus unawaited rejections.

### 19.3 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                       | File                                                    |
| ---: | ------------------------------ | ------------------------------------------------------- |
|  194 | `runMemoryCommand`             | `commands/memory/memory-command.ts`                     |
|  169 | `runSecurityOperationsCommand` | `commands/security/security-operations-command.ts`      |
|  159 | `runWorkspaceCommand`          | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`           | `commands/proposal/proposal-command.ts`                 |
|  141 | `parseWorkspaceFlags`          | `arguments/arguments-workspace-flags.ts`                |
|  137 | `runSessionCommand`            | `commands/session/session-command.ts`                   |
|  131 | `runSecurityFindingsCommand`   | `commands/security/security-findings-command.ts`        |
|  124 | `runAdoptCommand`              | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`        | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`           | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`             | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`          | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`            | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`         | `commands/checkpoint/checkpoint-command.ts`             |
|   98 | `validateProjectSkills`        | `commands/doctor/doctor-command.ts`                     |
|   94 | `runDoctorCommand`             | `commands/doctor/doctor-command.ts`                     |
|   92 | `parseSpecializedPacksFlags`   | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`       | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze`   | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`       | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`               | `commands/rank/rank-command.ts`                         |

### 19.4 Validation on this C4.1 branch

Environment: Linux cloud VM, Node v24.24.0, pnpm 10.12.4. Correction
SHA `2ff797473b9157b0907394569d87142f4381dce0` on
`refactor/p4-cli-dispatch`, based on `2cf781b3`. Earlier split
evidence on `5d55f31e` is superseded by this correction.

| Check                                                     | Result                                                      |
| --------------------------------------------------------- | ----------------------------------------------------------- |
| Dispatch characterization                                 | PASS. Timing test fails on the pre-correction await groups  |
| C0 usage, doctor output, and daemon characterization      | PASS unchanged                                              |
| Packed doctor, schema, adapter, and live-daemon contracts | PASS                                                        |
| Packed npm and pnpm installation                          | PASS. `tests/package-publish-readiness.test.ts`             |
| Architecture checks                                       | PASS, including CLI import-boundary tests                   |
| `pnpm deps:check`                                         | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`                                    | PASS on `2ff79747`: 534 files, 4157 tests passed, 3 skipped |
| `pnpm docs:build`                                         | PASS on `2ff79747`                                          |
| `pnpm verify:staged`                                      | PASS. Commit hooks checked 2 staged files                   |
| `git diff --check`                                        | PASS on `2ff79747`                                          |

### 19.5 What C4.1 does not do

C4.1 does not split the remaining 21 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 20. C4.2 doctor command decomposition evidence

C4.2 splits `validateProjectSkills` and `runDoctorCommand` in
`packages/cli/src/commands/doctor/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `3f82f5aea4080753da07a5dc71472e839841e944`, the merge of
PR #809.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52852818390](https://github.com/vitala89/Intentloom/actions/runs/52852818390)),
Documentation
([52852818430](https://github.com/vitala89/Intentloom/actions/runs/52852818430)),
CodeQL
([52852818460](https://github.com/vitala89/Intentloom/actions/runs/52852818460)),
and Desktop Rust
([52852818557](https://github.com/vitala89/Intentloom/actions/runs/52852818557)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 20.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `validateProjectSkills` was 98 lines and
`runDoctorCommand` was 94 lines, both above the 80-line hard limit.
After the split, `runDoctorCommand` is 20 lines with cyclomatic
complexity 3, and `validateProjectSkills` is 24 lines with
complexity 2. Every new or changed doctor function is within the
80-line hard limit. `parseDoctorArguments` stays 48 lines and is
unchanged C4 work outside this family.

| Function                       | Before span | After span | After complexity |
| ------------------------------ | ----------: | ---------: | ---------------: |
| `validateProjectSkills`        |          98 |         24 |                2 |
| `runDoctorCommand`             |          94 |         20 |                3 |
| `normalizeDoctorScanEntries`   |           — |         12 |                2 |
| `readOwnedGeneratedSkillPaths` |           — |         19 |                6 |
| `discoverDoctorSkillDocuments` |           — |         22 |                4 |
| `validatePlanningArtifacts`    |           — |         20 |                4 |
| `resolveDoctorCommandContext`  |           — |         32 |                8 |
| `runDaemonDoctorCommand`       |           — |         20 |                2 |
| `runDirectDoctorCommand`       |           — |         25 |                2 |
| `writeDoctorCommandError`      |           — |         21 |                4 |

| File                                            | Before                | After                 |
| ----------------------------------------------- | --------------------- | --------------------- |
| `commands/doctor/doctor-command.ts`             | 229 / 236             | 30 / 31               |
| `commands/doctor/doctor-skill-discovery.ts`     | —                     | 71 / 76               |
| `commands/doctor/doctor-artifact-validation.ts` | —                     | 93 / 97               |
| `commands/doctor/doctor-configuration.ts`       | —                     | 89 / 94               |
| `commands/doctor/doctor-daemon-command.ts`      | —                     | 27 / 28               |
| `commands/doctor/doctor-direct-command.ts`      | —                     | 35 / 36               |
| `commands/doctor/doctor-error.ts`               | —                     | 24 / 25               |
| `commands/doctor/doctor-contracts.ts`           | —                     | 10 / 13               |
| CLI `src` files / effective / physical          | 113 / 10,820 / 11,470 | 120 / 10,970 / 11,634 |

CLI functions above 80 lines went from 21 to 19. No new quality
exception was added. No context barrel was added.

### 20.2 Change summary

- Skill discovery keeps backslash normalization, root-prefix stripping,
  ignored-scan filtering, and sorted entry order.
- Ownership filtering still validates `skills/**/SKILL.md` and
  `aif-owned-generated` source-map skills. Project-owned provider
  skills stay out of skill-set validation. Malformed source-map JSON
  is still ignored here because metadata validation reports it
  separately.
- Planning-artifact validation keeps the previous filename patterns
  and document order after skill-set validation.
- Configuration resolution keeps metadata validation before skill
  validation, skips stored config when `aif-config` is invalid, and
  keeps profile and adapter precedence: explicit flags, then stored
  config, then detection or `codex`.
- Direct doctor still calls `doctorProject` with `dryRun: true` and
  maps exit codes through `doctorExitCode`. Daemon doctor still
  requires the paired endpoint and token file, reads the token from
  that file, and returns the wire `exitCode`.
- Schema catalog failures stay on doctor stdout with exit 3. Other
  errors stay on stderr with exit 2. ADR-0010 opt-in, token secrecy,
  and read-only behavior stay unchanged.
- `tests/cli-doctor-command.characterization.test.ts` locks skill
  discovery, ownership filtering, ignored paths, profile and adapter
  precedence, invalid-config fallback, JSON schema-catalog bytes, and
  listing-failure mapping.

### 20.3 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                       | File                                                    |
| ---: | ------------------------------ | ------------------------------------------------------- |
|  194 | `runMemoryCommand`             | `commands/memory/memory-command.ts`                     |
|  169 | `runSecurityOperationsCommand` | `commands/security/security-operations-command.ts`      |
|  159 | `runWorkspaceCommand`          | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`           | `commands/proposal/proposal-command.ts`                 |
|  141 | `parseWorkspaceFlags`          | `arguments/arguments-workspace-flags.ts`                |
|  137 | `runSessionCommand`            | `commands/session/session-command.ts`                   |
|  131 | `runSecurityFindingsCommand`   | `commands/security/security-findings-command.ts`        |
|  124 | `runAdoptCommand`              | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`        | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`           | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`             | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`          | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`            | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`         | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags`   | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`       | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze`   | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`       | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`               | `commands/rank/rank-command.ts`                         |

### 20.4 Validation on this C4.2 branch

Environment: macOS arm64, Node v22.23.2, pnpm 10.12.4. Branch
`refactor/p4-cli-doctor-decomposition`, based on `3f82f5ae`.

| Check                                                        | Result                                                      |
| ------------------------------------------------------------ | ----------------------------------------------------------- |
| Doctor command characterization                              | PASS on the unmodified baseline, then unchanged after split |
| C0–C4.1 doctor, daemon, usage, and dispatch characterization | PASS unchanged                                              |
| Packed doctor, schema, and live-daemon contracts             | PASS                                                        |
| Architecture checks                                          | PASS, including CLI daemon import-boundary tests            |
| `pnpm deps:check`                                            | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`                                       | PASS on `0fe63e44`: 535 files, 4167 tests passed, 3 skipped |
| `pnpm docs:build`                                            | PASS                                                        |
| `pnpm verify:staged`                                         | PASS. Commit hooks checked 18 staged files                  |
| `git diff --check`                                           | PASS on `0fe63e44`                                          |

### 20.5 What C4.2 does not do

C4.2 does not split the remaining 19 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 21. C4.3 workspace flag parser decomposition evidence

C4.3 splits `parseWorkspaceFlags` in
`packages/cli/src/arguments/`. It does not refactor other command
families, start C5, change CI, or complete P4. Baseline is `main`
`c550abd93cc27fba2311a2d1de61dcace2c11063`, the merge of PR #810.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52859293444](https://github.com/vitala89/Intentloom/actions/runs/52859293444)),
Documentation
([52859293495](https://github.com/vitala89/Intentloom/actions/runs/52859293495)),
CodeQL
([52859293502](https://github.com/vitala89/Intentloom/actions/runs/52859293502)),
and Desktop Rust
([52859293568](https://github.com/vitala89/Intentloom/actions/runs/52859293568)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 21.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseWorkspaceFlags` was 141 lines with
cyclomatic complexity 65, above the 80-line hard limit. After the
split, `parseWorkspaceFlags` is 15 lines with complexity 3. Every
new or changed workspace-flag function is within the 80-line hard
limit, the preferred 40-line target, and complexity 10.

| Function                           | Before span | After span | After complexity |
| ---------------------------------- | ----------: | ---------: | ---------------: |
| `parseWorkspaceFlags`              |         141 |         15 |                3 |
| `parseAnswerJson`                  |           7 |          7 |                2 |
| `parseBlueprintTierFlag`           |          16 |         16 |                4 |
| `createWorkspaceFlagParseState`    |           — |         19 |                1 |
| `applyWorkspaceBooleanFlag`        |           — |         20 |                5 |
| `applyWorkspaceIdentityFlag`       |           — |         14 |                3 |
| `applyWorkspaceConstraintFlag`     |           — |         24 |                6 |
| `parseWorkspaceEffort`             |           — |          6 |                4 |
| `parseWorkspaceTurnIndex`          |           — |          7 |                3 |
| `applyWorkspaceEffortFlag`         |           — |         10 |                2 |
| `applyWorkspaceTurnIndexFlag`      |           — |         10 |                2 |
| `applyWorkspaceTierFlag`           |           — |         17 |                4 |
| `isIdentityFlag`                   |           — |          3 |                1 |
| `readWorkspaceFlagValue`           |           — |         12 |                4 |
| `consumeWorkspaceValueFlag`        |           — |         15 |                4 |
| `optionalWorkspaceIdentityFlags`   |           — |         14 |                7 |
| `optionalWorkspaceConstraintFlags` |           — |         15 |                8 |
| `assembleParsedWorkspaceFlags`     |           — |         10 |                1 |

| File                                                | Before                | After                 |
| --------------------------------------------------- | --------------------- | --------------------- |
| `arguments/arguments-workspace-flags.ts`            | 179 / 184             | 27 / 31               |
| `arguments/arguments-workspace-flags-contracts.ts`  | —                     | 55 / 58               |
| `arguments/arguments-workspace-boolean-parse.ts`    | —                     | 21 / 22               |
| `arguments/arguments-workspace-identity-parse.ts`   | —                     | 29 / 33               |
| `arguments/arguments-workspace-constraint-parse.ts` | —                     | 79 / 85               |
| `arguments/arguments-workspace-value-parse.ts`      | —                     | 45 / 48               |
| `arguments/arguments-workspace-result.ts`           | —                     | 43 / 46               |
| `arguments/arguments-workspace-tier-parse.ts`       | —                     | 17 / 18               |
| CLI `src` files / effective / physical              | 120 / 10,970 / 11,634 | 127 / 11,107 / 11,791 |

CLI functions above 80 lines went from 19 to 18. No new quality
exception was added. No context barrel was added.

### 21.2 Change summary

- Supported flags, defaults, duplicate detection, and validation
  precedence stay the same: unknown option, then missing value, then
  duplicate, then constrained-value checks.
- Exact error messages stay unchanged, including usage prefixes from
  foundation and inception commands.
- `--turn-index` still uses `Number.parseInt(value, 10)` and still
  accepts values such as `10abc`, `1.9`, `+3`, `08`, and `0x10`.
- Optional result fields stay omitted when unset, and returned
  property order stays `json`, `pendingOnly`, then the previous
  optional keys.
- `parseAnswerJson` still returns `JSON.parse` output and still maps
  invalid JSON to `--json-input must be valid JSON`.
- `tests/cli-workspace-flags.characterization.test.ts` locks defaults,
  supported flags, property order, duplicates, missing values,
  precedence, `Number.parseInt` edge cases, JSON parsing, and
  foundation or inception command error bytes.

### 21.3 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                       | File                                                    |
| ---: | ------------------------------ | ------------------------------------------------------- |
|  194 | `runMemoryCommand`             | `commands/memory/memory-command.ts`                     |
|  169 | `runSecurityOperationsCommand` | `commands/security/security-operations-command.ts`      |
|  159 | `runWorkspaceCommand`          | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`           | `commands/proposal/proposal-command.ts`                 |
|  137 | `runSessionCommand`            | `commands/session/session-command.ts`                   |
|  131 | `runSecurityFindingsCommand`   | `commands/security/security-findings-command.ts`        |
|  124 | `runAdoptCommand`              | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`        | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`           | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`             | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`          | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`            | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`         | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags`   | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`       | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze`   | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`       | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`               | `commands/rank/rank-command.ts`                         |

### 21.4 Validation on this C4.3 branch

Environment: macOS arm64, Node v22.23.2, pnpm 10.12.4. Branch
`refactor/p4-cli-workspace-flags`, based on `c550abd9`.

| Check                                                       | Result                                                      |
| ----------------------------------------------------------- | ----------------------------------------------------------- |
| Workspace flag parser characterization                      | PASS on the unmodified baseline, then unchanged after split |
| Foundation, inception, and workspace presentation tests     | PASS unchanged                                              |
| Packed foundation, inception, schema, and CLI process tests | PASS                                                        |
| Architecture checks                                         | PASS                                                        |
| `pnpm deps:check`                                           | PASS. 1 grandfathered cycle, 0 layer violations             |
| Standard `pnpm verify`                                      | PASS on `3b96e8f7`: 536 files, 4221 tests passed, 3 skipped |
| `pnpm docs:build`                                           | PASS                                                        |
| `pnpm verify:staged`                                        | PASS. Commit hooks checked 9 staged files                   |
| `git diff --check`                                          | PASS on `3b96e8f7`                                          |

### 21.5 What C4.3 does not do

C4.3 does not split the remaining 18 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 22. C4.4 memory command decomposition evidence

C4.4 splits `runMemoryCommand` in
`packages/cli/src/commands/memory/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `2fefbe88ac4529d124800450c0ee92bf35176c73`, the merge of
PR #811.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52868181436](https://github.com/vitala89/Intentloom/actions/runs/52868181436)),
Documentation
([52868181432](https://github.com/vitala89/Intentloom/actions/runs/52868181432)),
CodeQL
([52868181499](https://github.com/vitala89/Intentloom/actions/runs/52868181499)),
and Desktop Rust
([52868181431](https://github.com/vitala89/Intentloom/actions/runs/52868181431)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 22.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runMemoryCommand` was 194 lines with
cyclomatic complexity 25, above the 80-line hard limit. After the
split and the await-boundary correction, `runMemoryCommand` is 22
lines with complexity 3. Every new or changed memory-command
function is within the 80-line hard limit, the preferred 40-line
target, and complexity 10. `parseMemoryArguments` stays 50 lines
and is unchanged C4 work outside this family.

| Function                         | Before span | After span | After complexity |
| -------------------------------- | ----------: | ---------: | ---------------: |
| `runMemoryCommand`               |         194 |         22 |                3 |
| `routeProceduralMemoryCommand`   |           — |          9 |                3 |
| `routeLifecycleMemoryCommand`    |           — |         11 |                6 |
| `routeScopedMemoryCommand`       |           — |         11 |                5 |
| `runMemorySummaryCommand`        |           — |         14 |                1 |
| `runMemoryInspectCommand`        |           — |         14 |                1 |
| `formatMemoryInspectText`        |           — |         16 |                1 |
| `resolveMemoryItemId`            |           — |          5 |                1 |
| `runMemoryListCommand`           |           — |         19 |                1 |
| `runMemoryReviewCommand`         |           — |         18 |                3 |
| `runMemoryProposeCommand`        |           — |         18 |                2 |
| `runMemoryAcceptCommand`         |           — |         23 |                2 |
| `runMemoryForgetCommand`         |           — |         17 |                2 |
| `runMemoryExportCommand`         |           — |         13 |                2 |
| `runMemoryImportCommand`         |           — |         21 |                2 |
| `runMemorySearchOrRenderCommand` |           — |         14 |                3 |
| `runMemorySearchCommand`         |           — |         18 |                1 |
| `runMemoryRenderCommand`         |           — |         20 |                2 |
| `runMemoryIndexCommand`          |           — |         25 |                3 |

| File                                           | Before                | After                 |
| ---------------------------------------------- | --------------------- | --------------------- |
| `commands/memory/memory-command.ts`            | 225 / 230             | 83 / 87               |
| `commands/memory/memory-contracts.ts`          | —                     | 18 / 22               |
| `commands/memory/memory-procedural-command.ts` | —                     | 52 / 55               |
| `commands/memory/memory-lifecycle-command.ts`  | —                     | 112 / 118             |
| `commands/memory/memory-transfer-command.ts`   | —                     | 43 / 45               |
| `commands/memory/memory-query-command.ts`      | —                     | 61 / 64               |
| `commands/memory/memory-index-command.ts`      | —                     | 34 / 35               |
| CLI `src` files / effective / physical         | 127 / 11,107 / 11,791 | 133 / 11,285 / 11,987 |

CLI functions above 80 lines went from 18 to 17. No new quality
exception was added. No context barrel was added.

### 22.2 Change summary

- Command routing, parse-then-catalog validation order, and
  required-flag checks after catalog bootstrap stay the same.
- After catalog validation, filesystem is resolved before root,
  matching the original initialization order.
- Procedural and lifecycle route helpers return `undefined`
  synchronously when unmatched, so a later memory route starts in
  the same turn as the original dispatcher. `runMemoryCommand`
  awaits only a matched route.
- `tests/cli-memory-route-timing.characterization.test.ts` fails
  when unmatched route groups add extra microtasks.
- `--id` still wins over `args[2]`. When `--id` is absent, review,
  accept, and forget still fall back to `args[2]`, including the
  existing `--root` token case.
- Accept still requires `--id`, `--approved-by`, and `--evidence`.
- Export and search still print JSON regardless of `--json`.
- Search and render still require `--project-id` and `--query`
  before render checks `--target`.
- Index `--clear` still wins over a missing or present
  `--project-id`.
- Review of a missing item still returns silent exit 3.
- Forget still redacts content. List still prints classification.
- `tests/cli-memory-command.characterization.test.ts` and
  `tests/cli-memory-query.characterization.test.ts` lock exact
  procedural, lifecycle, query, index, and validation-order bytes.

### 22.3 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                       | File                                                    |
| ---: | ------------------------------ | ------------------------------------------------------- |
|  169 | `runSecurityOperationsCommand` | `commands/security/security-operations-command.ts`      |
|  159 | `runWorkspaceCommand`          | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`           | `commands/proposal/proposal-command.ts`                 |
|  137 | `runSessionCommand`            | `commands/session/session-command.ts`                   |
|  131 | `runSecurityFindingsCommand`   | `commands/security/security-findings-command.ts`        |
|  124 | `runAdoptCommand`              | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`        | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`           | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`             | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`          | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`            | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`         | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags`   | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`       | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze`   | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`       | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`               | `commands/rank/rank-command.ts`                         |

### 22.4 Validation on this C4.4 branch

Environment: macOS arm64, Node v22.23.2, pnpm 10.12.4. Branch
`refactor/p4-cli-memory-decomposition`, based on `2fefbe88`.

| Check                                                    | Result                                                                     |
| -------------------------------------------------------- | -------------------------------------------------------------------------- |
| Memory command characterization                          | PASS on the unmodified baseline, then unchanged after split                |
| Memory route timing                                      | PASS. Timing test fails on the pre-correction await groups                 |
| Memory lifecycle, privacy, import/export, index, and CLI | PASS unchanged                                                             |
| Architecture checks                                      | PASS                                                                       |
| `pnpm deps:check`                                        | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                   | PASS on `290fdf82` and `2e288bc3`: 539 files, 4231 tests passed, 3 skipped |
| `pnpm docs:build`                                        | PASS                                                                       |
| `pnpm verify:staged`                                     | PASS. Commit hooks checked 2 staged files                                  |
| `git diff --check`                                       | PASS on `290fdf82` and `2e288bc3`                                          |

### 22.5 What C4.4 does not do

C4.4 does not split the remaining 17 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 23. C4.5 security command decomposition evidence

C4.5 splits `runSecurityOperationsCommand` and
`runSecurityFindingsCommand` in
`packages/cli/src/commands/security/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `65a7947d2bdc0929959c6c924cf3fc676046ade5`, the merge of
PR #812.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52876423904](https://github.com/vitala89/Intentloom/actions/runs/52876423904)),
Documentation
([52876423800](https://github.com/vitala89/Intentloom/actions/runs/52876423800)),
CodeQL
([52876423722](https://github.com/vitala89/Intentloom/actions/runs/52876423722)),
and Desktop Rust
([52876423739](https://github.com/vitala89/Intentloom/actions/runs/52876423739)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 23.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runSecurityOperationsCommand` was 169 lines
with cyclomatic complexity 36, and `runSecurityFindingsCommand` was
131 lines with complexity 35, both above the 80-line hard limit.
After the split, those routers are 14 and 15 lines with complexity 7. Every new or changed security-command function is within the
80-line hard limit. `runSecurityAcceptRiskCommand` is complexity 12,
above the preferred 10 and below the review threshold 15.
`parseSecurityArguments` stays 56 lines and is unchanged C4 work
outside this family.

| Function                              | Before span | After span | After complexity |
| ------------------------------------- | ----------: | ---------: | ---------------: |
| `runSecurityOperationsCommand`        |         169 |         14 |                7 |
| `runSecurityFindingsCommand`          |         131 |         15 |                7 |
| `runSecurityScanCommand`              |           — |         31 |                4 |
| `runSecurityBaselineCommand`          |           — |         37 |                8 |
| `runSecurityPolicyCommand`            |           — |         18 |                3 |
| `runSecuritySandboxCommand`           |           — |         10 |                7 |
| `runSecuritySandboxPolicyCommand`     |           — |         27 |                3 |
| `runSecuritySandboxEvaluationCommand` |           — |         26 |                6 |
| `runSecurityAuditCommand`             |           — |         30 |                5 |
| `runSecurityImportCommand`            |           — |         28 |                4 |
| `runSecurityCoverageCommand`          |           — |         22 |                4 |
| `runSecurityDismissCommand`           |           — |         25 |                9 |
| `runSecurityAcceptRiskCommand`        |           — |         26 |               12 |
| `runSecurityListCommand`              |           — |         32 |                4 |

| File                                                       | Before                | After                 |
| ---------------------------------------------------------- | --------------------- | --------------------- |
| `commands/security/security-operations-command.ts`         | 186 / 196             | 22 / 26               |
| `commands/security/security-findings-command.ts`           | 149 / 159             | 24 / 28               |
| `commands/security/security-contracts.ts`                  | 3 / 5                 | 14 / 17               |
| `commands/security/security-scan-command.ts`               | —                     | 38 / 40               |
| `commands/security/security-baseline-command.ts`           | —                     | 45 / 46               |
| `commands/security/security-policy-command.ts`             | —                     | 23 / 24               |
| `commands/security/security-sandbox-command.ts`            | —                     | 16 / 17               |
| `commands/security/security-sandbox-policy-command.ts`     | —                     | 32 / 33               |
| `commands/security/security-sandbox-evaluation-command.ts` | —                     | 31 / 32               |
| `commands/security/security-audit-command.ts`              | —                     | 35 / 36               |
| `commands/security/security-import-command.ts`             | —                     | 35 / 36               |
| `commands/security/security-coverage-command.ts`           | —                     | 27 / 28               |
| `commands/security/security-dismiss-command.ts`            | —                     | 31 / 32               |
| `commands/security/security-accept-risk-command.ts`        | —                     | 32 / 33               |
| `commands/security/security-list-command.ts`               | —                     | 39 / 42               |
| CLI `src` files / effective / physical                     | 133 / 11,285 / 11,987 | 145 / 11,391 / 12,097 |

CLI functions above 80 lines went from 17 to 15. No new quality
exception was added. No context barrel was added.

### 23.2 Change summary

- Command routing, parse-then-catalog validation order, and
  findings-versus-operations dispatch stay the same.
- After catalog validation, filesystem is resolved before root,
  matching the original initialization order.
- Findings and operations routers return the matched handler
  without awaiting an unmatched route.
  `tests/cli-security-route-timing.characterization.test.ts` locks
  that list and scan start in the same turn after catalog
  validation.
- SARIF import still requires `--file`, then `resolveWithin(root,
filePath)`, then existence, read, and application import.
- Baseline `update` still wins over check. Bare baseline remains
  check. Check still returns the application `exitCode`.
- Sandbox `policy` and `check` stay aliases. `validate` and `eval`
  stay aliases and still default `--path` to `src/app.ts`.
  `security sandbox --root PATH` and unknown sandbox actions still
  exit 0 with empty stdout.
- Audit and `verify` stay aliases. Exit 0 still requires health
  score at least 80 and no failed invariant.
- Dismiss and accept-risk still prefer `--id`, still fall back to a
  non-flag `args[2]`, and still apply the existing default reason
  and approver. The parser still rejects a bare positional finding
  ID.
- List still casts `--severity` and `--state` without enum
  validation.
- JSON output remains `JSON.stringify(..., null, 2)`. Human text
  bytes for the characterized routes stay unchanged.
- `tests/cli-security-operations.characterization.test.ts` and
  `tests/cli-security-findings.characterization.test.ts` lock exact
  human bytes, pretty JSON, aliases, defaults, and failure paths.

### 23.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: SARIF import still confines `--file` with
  `resolveWithin` before any read. Traversal still fails closed
  with `path escapes the supplied root`.
- Application and Core stay the owners of finding storage, baseline
  updates, dismissal, risk acceptance, sandbox evaluation, and
  continuous audit. The CLI still renders and maps exit codes.
- No permission, policy, or public-contract change.
- Residual: the existing sandbox `--root` silent-success quirk,
  unknown sandbox action success, and unvalidated list filters
  remain as characterized compatibility behavior.

### 23.4 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  159 | `runWorkspaceCommand`        | `commands/workspace/workspace-command.ts`               |
|  153 | `runProposalCommand`         | `commands/proposal/proposal-command.ts`                 |
|  137 | `runSessionCommand`          | `commands/session/session-command.ts`                   |
|  124 | `runAdoptCommand`            | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`      | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 23.5 Validation on this C4.5 branch

Environment: macOS arm64, Node v22.23.4, pnpm 10.12.4. Branch
`refactor/p4-cli-security-decomposition`, based on `65a7947d`.
Implementation SHA `d8900e512677c7c8b5ca7579ec6abdd1a4be305e`.
Evidence SHA `9aec3fd6704816e6b0c703855bcaf1b230d2e4aa`.

| Check                                                 | Result                                                                                  |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Security command characterization                     | PASS on the unmodified baseline, then unchanged after split                             |
| Security route timing                                 | PASS                                                                                    |
| Security lifecycle, SARIF, CLI, and adapter structure | PASS                                                                                    |
| Architecture checks                                   | PASS                                                                                    |
| `pnpm deps:check`                                     | PASS. 1 grandfathered cycle, 0 layer violations                                         |
| Standard `pnpm verify`                                | PASS on `d8900e51`, `9aec3fd6`, and `8270fc83`: 542 files, 4246 tests passed, 3 skipped |
| `pnpm docs:build`                                     | PASS on `d8900e51`, `9aec3fd6`, and `8270fc83`                                          |
| `pnpm verify:staged`                                  | PASS. Commit hooks checked 3, 16, 7, then 2 staged files                                |
| `git diff --check`                                    | PASS on `d8900e51`, `9aec3fd6`, and `8270fc83`                                          |

### 23.6 What C4.5 does not do

C4.5 does not split the remaining 15 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 24. C4.6 workspace command decomposition evidence

C4.6 splits `runWorkspaceCommand` in
`packages/cli/src/commands/workspace/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `1fdfa2a43dcb9095b8292a582374d53d026eda3a`, the merge of
PR #813.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52880935084](https://github.com/vitala89/Intentloom/actions/runs/52880935084)),
Documentation
([52880935333](https://github.com/vitala89/Intentloom/actions/runs/52880935333)),
CodeQL
([52880935190](https://github.com/vitala89/Intentloom/actions/runs/52880935190)),
and Desktop Rust
([52880935133](https://github.com/vitala89/Intentloom/actions/runs/52880935133)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 24.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runWorkspaceCommand` was 159 lines with
cyclomatic complexity 51, above the 80-line hard limit. After the
split, `runWorkspaceCommand` is 31 lines with complexity 14, above
the preferred 10 and below the review threshold 15. Every new or
changed workspace-command function is within the 80-line hard
limit. `runWorkspaceApplyCommand` is complexity 11, above the
preferred 10 and below the review threshold 15.
`parseWorkspaceArguments` stays 52 lines and is unchanged.

| Function                     | Before span | After span | After complexity |
| ---------------------------- | ----------: | ---------: | ---------------: |
| `runWorkspaceCommand`        |         159 |         31 |               14 |
| `runWorkspaceStartCommand`   |           — |         16 |                4 |
| `runWorkspaceGetCommand`     |           — |         29 |                6 |
| `runWorkspaceAppendCommand`  |           — |         19 |                6 |
| `runWorkspaceListCommand`    |           — |         19 |                2 |
| `runWorkspacePromoteCommand` |           — |         23 |                7 |
| `runWorkspaceReviewCommand`  |           — |         28 |                8 |
| `runWorkspaceApplyCommand`   |           — |         29 |               11 |

| File                                              | Before                | After                 |
| ------------------------------------------------- | --------------------- | --------------------- |
| `commands/workspace/workspace-command.ts`         | 182 / 187             | 48 / 51               |
| `commands/workspace/workspace-contracts.ts`       | —                     | 19 / 23               |
| `commands/workspace/workspace-start-command.ts`   | —                     | 24 / 25               |
| `commands/workspace/workspace-get-command.ts`     | —                     | 34 / 35               |
| `commands/workspace/workspace-append-command.ts`  | —                     | 24 / 25               |
| `commands/workspace/workspace-list-command.ts`    | —                     | 24 / 25               |
| `commands/workspace/workspace-promote-command.ts` | —                     | 28 / 29               |
| `commands/workspace/workspace-review-command.ts`  | —                     | 33 / 34               |
| `commands/workspace/workspace-apply-command.ts`   | —                     | 34 / 35               |
| CLI `src` files / effective / physical            | 145 / 11,391 / 12,097 | 153 / 11,477 / 12,192 |

CLI functions above 80 lines went from 15 to 14. No new quality
exception was added. No context barrel was added.

### 24.2 Change summary

- Command routing, parse-then-catalog validation order, and
  filesystem-then-root initialization stay the same.
- The workspace router returns the matched handler without awaiting
  an unmatched route.
  `tests/cli-workspace-route-timing.characterization.test.ts` locks
  that list and apply start in the same turn after catalog
  validation.
- Defaults stay `--project-id project-local`, `--mode discuss`,
  empty conversation and proposal identifiers, empty append content,
  empty `--approved-by`, and dry-run off unless `--dry-run` is set.
- Get still writes missing-conversation JSON to stdout and text
  errors to stderr, both with exit 3. A missing `--conversation-id`
  still looks up the empty identifier.
- Promote still omits `proposalId` when `--proposal-id` is absent
  and still prints `default` in that human path.
- Review still forwards `--policy` when present, still maps
  `readyToApply` to exit 0 or 3, and still prints sandbox
  `ALLOWED` or `BLOCKED`.
- Apply still requires `--approved-by`, still forwards `--plan-file`
  and `--dry-run`, and still returns exit 3 when
  `transactionOutcome.status` is `failed`.
- JSON output remains `JSON.stringify(..., null, 2)`. Human text
  bytes for the characterized routes stay unchanged.
- `tests/cli-workspace-command.characterization.test.ts` and
  `tests/cli-workspace-failure.characterization.test.ts` lock exact
  human bytes, pretty JSON, defaults, parser-before-catalog order,
  approval, sandbox review, dry-run apply, and failure paths.

### 24.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: conversation, proposal, review, and apply still
  run through application operations. The CLI still renders and
  maps exit codes.
- Apply still requires human approval evidence through
  `--approved-by`. Review still evaluates sandbox policy before
  reporting readiness. Dry-run still stays a non-mutating apply.
- Append still relies on application secret redaction. The CLI does
  not add a second redaction path.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: missing identifiers still default to empty strings, and
  review of a missing proposal file still synthesizes a dry-run
  adoption proposal, matching characterized compatibility behavior.

### 24.4 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  153 | `runProposalCommand`         | `commands/proposal/proposal-command.ts`                 |
|  137 | `runSessionCommand`          | `commands/session/session-command.ts`                   |
|  124 | `runAdoptCommand`            | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`      | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 24.5 Validation on this C4.6 branch

Environment: macOS arm64, Node v22.23.4, pnpm 10.12.4. Branch
`refactor/p4-cli-workspace-decomposition`, based on `1fdfa2a4`.
Implementation SHA `63114001ae34fbc35ae5b052c1e584bf37a2957a`.
Evidence SHA `7cdb22ae86101c065c2128881f0bb445530a8788`.

| Check                                                 | Result                                                                     |
| ----------------------------------------------------- | -------------------------------------------------------------------------- |
| Workspace command characterization                    | PASS on the unmodified baseline, then unchanged after split                |
| Workspace route timing                                | PASS                                                                       |
| Workspace lifecycle, approval, sandbox, and CLI tests | PASS                                                                       |
| Architecture checks                                   | PASS                                                                       |
| `pnpm deps:check`                                     | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                | PASS on `63114001` and `7cdb22ae`: 545 files, 4255 tests passed, 3 skipped |
| `pnpm docs:build`                                     | PASS on `63114001` and `7cdb22ae`                                          |
| `pnpm verify:staged`                                  | PASS. Commit hooks checked 3, 9, then 7 staged files                       |
| `git diff --check`                                    | PASS on `63114001` and `7cdb22ae`                                          |

### 24.6 What C4.6 does not do

C4.6 does not split the remaining 14 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 25. C4.7 proposal command decomposition evidence

C4.7 splits `runProposalCommand` in
`packages/cli/src/commands/proposal/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `c4bde45d322a4743db6bad70d60fd230a184b8cd`, the merge of
PR #814.

Verify Main on that SHA succeeded for Ubuntu Node 22
([52894397583](https://github.com/vitala89/Intentloom/actions/runs/52894397583)),
Documentation
([52894397543](https://github.com/vitala89/Intentloom/actions/runs/52894397543)),
CodeQL
([52894397605](https://github.com/vitala89/Intentloom/actions/runs/52894397605)),
and Desktop Rust
([52894397619](https://github.com/vitala89/Intentloom/actions/runs/52894397619)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 25.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runProposalCommand` was 153 lines with
cyclomatic complexity 44, above the 80-line hard limit. After the
split, `runProposalCommand` is 29 lines with complexity 11, above
the preferred 10 and below the review threshold 15. Every new or
changed proposal-command function is within the 80-line hard
limit. `runProposalPlanCommand` is complexity 10.
`parseProposalArguments` stays 53 lines and is unchanged.

| Function                    | Before span | After span | After complexity |
| --------------------------- | ----------: | ---------: | ---------------: |
| `runProposalCommand`        |         153 |         29 |               11 |
| `runProposalListCommand`    |           — |         27 |                4 |
| `runProposalGetCommand`     |           — |         18 |                6 |
| `runProposalCreateCommand`  |           — |         28 |                5 |
| `runProposalApproveCommand` |           — |         24 |                6 |
| `runProposalPlanCommand`    |           — |         33 |               10 |
| `runProposalApplyCommand`   |           — |         23 |                8 |

| File                                            | Before                | After                 |
| ----------------------------------------------- | --------------------- | --------------------- |
| `commands/proposal/proposal-command.ts`         | 176 / 181             | 45 / 48               |
| `commands/proposal/proposal-contracts.ts`       | —                     | 18 / 22               |
| `commands/proposal/proposal-list-command.ts`    | —                     | 36 / 37               |
| `commands/proposal/proposal-get-command.ts`     | —                     | 24 / 25               |
| `commands/proposal/proposal-create-command.ts`  | —                     | 35 / 36               |
| `commands/proposal/proposal-approve-command.ts` | —                     | 30 / 31               |
| `commands/proposal/proposal-plan-command.ts`    | —                     | 40 / 41               |
| `commands/proposal/proposal-apply-command.ts`   | —                     | 30 / 31               |
| CLI `src` files / effective / physical          | 153 / 11,477 / 12,192 | 160 / 11,559 / 12,282 |

CLI functions above 80 lines went from 14 to 13. No new quality
exception was added. No context barrel was added.

### 25.2 Change summary

- Command routing, parser validation, and filesystem-then-root
  initialization stay the same.
- The proposal router returns the matched handler without awaiting
  an unmatched route.
  `tests/cli-proposal-route-timing.characterization.test.ts` locks
  that list and apply start in the same turn.
- `--json-input` still wins over `--file`. Plan `--id` still wins
  over `--proposal-id`. Apply `--plan-file` still wins over
  `--file`. Missing `--id` still falls back to `args[2]`.
- Create, plan output, and apply still resolve input and output
  paths with `resolveWithin`.
- Approve still requires `--evidence` and still forwards that
  evidence to application. Evaluation remains an application gate.
- Apply still validates the mutation-plan schema, including a
  non-empty checksum field. Application still owns the state
  change.
- JSON output remains `JSON.stringify(..., null, 2)`. Plan output
  keeps the trailing newline. Human text bytes for the
  characterized routes stay unchanged.
- Characterization tests lock exact human bytes, pretty JSON,
  defaults, flag precedence, approval, containment, and failure
  paths.

### 25.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: list, get, create, approve, plan, and apply still
  run through application operations. The CLI still renders and
  maps exit codes.
- Approve still requires human approval evidence through
  `--evidence`. Apply still reads a contained plan file and still
  asks application to apply it.
- Create, plan, and apply still reject paths that escape `--root`.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: apply still accepts a plan whose checksum field is
  present but not recomputed, matching characterized application
  behavior. Missing `--id` still falls back to `args[2]`, so
  `proposal get --root <path>` looks up the identifier `--root`.
  `--json-input` still skips `--file` containment because the file
  is not read.

### 25.4 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  137 | `runSessionCommand`          | `commands/session/session-command.ts`                   |
|  124 | `runAdoptCommand`            | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`      | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 25.5 Validation on this C4.7 branch

Environment: macOS arm64, Node v22.23.4, pnpm 10.12.4. Branch
`refactor/p4-cli-proposal-decomposition`, based on `c4bde45d`.
Characterization SHA `c59f8971417588aba719da5f8bf251b3912b2942`.
Implementation SHA `4f0191a1d1a5d94986d26a95bffcd19c62a3a5cf`.
Evidence SHA `2672ca579b007becdf29f230408082aa1e0bcd08`.

| Check                                                 | Result                                                                     |
| ----------------------------------------------------- | -------------------------------------------------------------------------- |
| Proposal command characterization                     | PASS on the unmodified baseline, then unchanged after split                |
| Proposal route timing                                 | PASS                                                                       |
| Proposal lifecycle, approval, mutation, and CLI tests | PASS                                                                       |
| Architecture checks                                   | PASS                                                                       |
| `pnpm deps:check`                                     | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                | PASS on `4f0191a1` and `2672ca57`: 549 files, 4262 tests passed, 3 skipped |
| `pnpm docs:build`                                     | PASS on `4f0191a1` and `2672ca57`                                          |
| `pnpm verify:staged`                                  | PASS. Commit hooks checked 4, 8, then 7 staged files                       |
| `git diff --check`                                    | PASS on `4f0191a1` and `2672ca57`                                          |

### 25.6 What C4.7 does not do

C4.7 does not split the remaining 13 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 26. C4.8 session command decomposition evidence

C4.8 splits `runSessionCommand` in
`packages/cli/src/commands/session/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `f67798f183451a17e0df3b842d696ee7233907aa`, the merge of
PR #817.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53034414537](https://github.com/vitala89/Intentloom/actions/runs/53034414537)),
Documentation
([53034414557](https://github.com/vitala89/Intentloom/actions/runs/53034414557)),
CodeQL
([53034414526](https://github.com/vitala89/Intentloom/actions/runs/53034414526)),
and Desktop Rust
([53034414550](https://github.com/vitala89/Intentloom/actions/runs/53034414550)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 26.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runSessionCommand` was 137 lines with
cyclomatic complexity 32, above the 80-line hard limit. After the
split, `runSessionCommand` is 33 lines with complexity 14, above
the preferred 10 and below the review threshold 15. Every new or
changed session-command function is within the 80-line hard
limit. `parseSessionArguments` stays 52 lines and is unchanged.

| Function                  | Before span | After span | After complexity |
| ------------------------- | ----------: | ---------: | ---------------: |
| `runSessionCommand`       |         137 |         33 |               14 |
| `runSessionStartCommand`  |           — |         23 |                4 |
| `runSessionCloseCommand`  |           — |         16 |                3 |
| `runSessionListCommand`   |           — |         24 |                3 |
| `runSessionGetCommand`    |           — |         27 |                5 |
| `runSessionDeleteCommand` |           — |         16 |                3 |
| `runSessionExportCommand` |           — |         27 |                6 |

| File                                         | Before                | After                 |
| -------------------------------------------- | --------------------- | --------------------- |
| `commands/session/session-command.ts`        | 161 / 167             | 52 / 55               |
| `commands/session/session-contracts.ts`      | —                     | 20 / 24               |
| `commands/session/session-start-command.ts`  | —                     | 28 / 29               |
| `commands/session/session-close-command.ts`  | —                     | 22 / 23               |
| `commands/session/session-list-command.ts`   | —                     | 32 / 33               |
| `commands/session/session-get-command.ts`    | —                     | 33 / 34               |
| `commands/session/session-delete-command.ts` | —                     | 22 / 23               |
| `commands/session/session-export-command.ts` | —                     | 33 / 34               |
| CLI `src` files / effective / physical       | 160 / 11,559 / 12,282 | 167 / 11,640 / 12,370 |

CLI functions above 80 lines went from 13 to 12. No new quality
exception was added. No context barrel was added.

### 26.2 Change summary

- Command routing, parser validation, and catalog-then-root
  initialization stay the same. Parser errors still win over a
  broken schema catalog.
- The session router returns the matched handler without awaiting
  an unmatched route.
  `tests/cli-session-route-timing.characterization.test.ts` locks
  that list, start, and export start after catalog validation in
  the same turn.
- `--id` still wins over `args[2]`. A positional identifier after
  the subcommand is still rejected as an unexpected argument.
  Repeated `--id`, `--task`, and `--project-id` still keep the last
  value. Missing `--id` still does not treat `--root` as a session
  identifier.
- Start still defaults `projectId` to `project-local` and
  `activeTask` to `unspecified-task`. Export still defaults
  `projectId` to `project-local`.
- Sessions stay isolated by `--root`. Delete of a missing session
  still succeeds. Export `--output` and escaping session
  identifiers still fail closed through application path checks.
- JSON output remains `JSON.stringify(..., null, 2)`. Human text
  bytes for the characterized routes stay unchanged.
- Characterization tests lock exact human bytes, pretty JSON,
  defaults, flag precedence, isolation, deletion, export
  containment, and failure paths.

### 26.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: start, close, list, get, delete, and export still
  run through application operations. The CLI still renders and
  maps exit codes.
- Delete still requires an explicit session identifier. Export
  still asks application to write a contained `--output` path.
- Session file paths and export targets still reject identifiers
  and destinations that escape `--root`.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: parser still rejects a positional session identifier
  while missing-ID messages still mention a positional argument.
  `get` still treats a missing or unreadable session file as not
  found. Delete of a missing session still succeeds. Application
  `inside()` still resolves a session identifier such as
  `../escape` under the project root.

### 26.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Session records stay local to the project root. The split does
  not add collection, retention, telemetry, or a new export
  destination.
- List, get, and export still print the stored session task and
  metadata that current tests already characterize.
- No new personal-data field is introduced.

### 26.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  124 | `runAdoptCommand`            | `commands/adopt/adopt-command.ts`                       |
|  123 | `parseHarnessArguments`      | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 26.6 Validation on this C4.8 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-session-decomposition`, based on `f67798f1`.
Characterization SHA `9974d274f677ed8b991df2972db605f150e2c17b`.
Implementation SHA `901df171c29d845dbfe4cd978743f4ef78b4a7b8`.
Evidence SHA `5a3524a30ead5b707ab54a182b2aad89113b3e1a`.

| Check                                                  | Result                                                                     |
| ------------------------------------------------------ | -------------------------------------------------------------------------- |
| Session command characterization                       | PASS on the unmodified baseline, then unchanged after split                |
| Session route timing                                   | PASS                                                                       |
| Session lifecycle, export, failure-path, and CLI tests | PASS                                                                       |
| Architecture checks                                    | PASS                                                                       |
| `pnpm deps:check`                                      | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                 | PASS on `901df171` and `5a3524a3`: 554 files, 4278 tests passed, 3 skipped |
| `pnpm docs:build`                                      | PASS on `901df171` and `5a3524a3`                                          |
| `pnpm verify:staged`                                   | PASS. Commit hooks checked 4, 8, then 7 staged files                       |
| `git diff --check`                                     | PASS on `901df171` and `5a3524a3`                                          |

### 26.7 What C4.8 does not do

C4.8 does not split the remaining 12 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 27. C4.9 adopt command decomposition evidence

C4.9 splits `runAdoptCommand` in
`packages/cli/src/commands/adopt/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `c27a6e29f523ad97a910538d243d937fd968fb89`, the merge of
PR #818.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53044014193](https://github.com/vitala89/Intentloom/actions/runs/53044014193)),
Documentation
([53044014270](https://github.com/vitala89/Intentloom/actions/runs/53044014270)),
CodeQL
([53044014252](https://github.com/vitala89/Intentloom/actions/runs/53044014252)),
and Desktop Rust
([53044014302](https://github.com/vitala89/Intentloom/actions/runs/53044014302)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 27.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runAdoptCommand` was 124 lines with
cyclomatic complexity 31, above the 80-line hard limit. After the
split, `runAdoptCommand` is 32 lines with complexity 8. Every new
or changed adopt-command function is within the 80-line hard
limit. `parseAdoptArguments` stays 46 lines and is unchanged.

| Function                  | Before span | After span | After complexity |
| ------------------------- | ----------: | ---------: | ---------------: |
| `runAdoptCommand`         |         124 |         32 |                8 |
| `runAdoptPlanCommand`     |           — |         19 |                5 |
| `runAdoptApplyCommand`    |           — |         47 |                9 |
| `runAdoptStandardCommand` |           — |         37 |                2 |
| `planFailsStrictMode`     |           — |          9 |                3 |
| `adoptStandardExitCode`   |           — |         13 |               10 |

| File                                       | Before                | After                 |
| ------------------------------------------ | --------------------- | --------------------- |
| `commands/adopt/adopt-command.ts`          | 155 / 162             | 46 / 49               |
| `commands/adopt/adopt-contracts.ts`        | —                     | 26 / 30               |
| `commands/adopt/adopt-plan-command.ts`     | —                     | 36 / 38               |
| `commands/adopt/adopt-apply-command.ts`    | —                     | 57 / 58               |
| `commands/adopt/adopt-standard-command.ts` | —                     | 57 / 59               |
| CLI `src` files / effective / physical     | 167 / 11,640 / 12,370 | 171 / 11,707 / 12,442 |

CLI functions above 80 lines went from 12 to 11. No new quality
exception was added. No context barrel was added.

### 27.2 Change summary

- Command routing, parser validation, and catalog-then-metadata
  initialization stay the same. Parser errors still win over a
  broken schema catalog. Catalog failure still wins over a missing
  apply plan.
- `--plan` still wins over `--apply`. Repeated `--apply` still
  keeps the last value. `--strict` still applies only to the plan
  branch.
- Plan JSON remains compact `stableStringify` output with a
  trailing newline. Apply and standard JSON remain
  `JSON.stringify(..., null, 2)`. Standard human and JSON output
  still omit an extra trailing newline.
- Plan `--output` still writes the rendered text without a
  trailing newline and still rejects paths that escape `--root`.
  Apply still resolves the plan file through `resolveWithin`.
  After the plan file is read, parse and `applyProjectAdoption`
  still run in the same turn as the original implementation.
- Strict plan mode still prints the plan and exits 3 when
  automatic apply is disallowed or findings are ambiguous or
  conflicting. Apply dry-run still reports `no-op` without writes.
  Stale hashes still exit 3. Governance apply rollback still
  exits 4. Standard adoption still maps restored rollback to 4
  and incomplete rollback to 5, and still honors injected
  `transactionOptions`.
- `--plan` still succeeds when project metadata is invalid.
  Standard adopt still returns the proposal and exits 3 without
  printing malformed config contents.
- Characterization tests lock exact human bytes, JSON contracts,
  branch precedence, path containment, stale-plan handling,
  rollback outcomes, catalog-before-operation timing, and
  apply start in the same turn after the plan file is read.

### 27.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: plan, apply, and standard adoption still run
  through application operations. The CLI still renders and maps
  exit codes.
- Apply still requires an explicit plan file. Writes still go
  through application adoption and transaction boundaries.
- Plan `--output` and apply plan paths still reject destinations
  that escape `--root`.
- Injected filesystem and transaction options stay in force.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: `--plan` still succeeds when `.aif/config.yaml` is
  malformed. Apply `failed` remains mapped to exit 3 even though
  current `applyProjectAdoption` returns `rolled-back` instead.
  Path-escape errors still exit 2.

### 27.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Adoption plans and proposals stay local to the project root.
  The split does not add collection, retention, telemetry, or a
  new export destination.
- Standard adopt still omits malformed config contents from JSON
  diagnostics.
- No new personal-data field is introduced.

### 27.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  123 | `parseHarnessArguments`      | `commands/harness/harness-parse.ts`                     |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 27.6 Validation on this C4.9 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-adopt-decomposition`, based on `c27a6e29`.
Characterization SHA `99833605265a953771898f6affdd5f028af4776e`.
Implementation SHA `b04e645276ea123cfeb5abbb310757b4416556ec`.
Evidence SHA `fab5aba1a281083342bacfc7f75f5d380e9fe016`.
Correction SHA `fd198a11b2be2dffa21bdd038008a584bddeb6b4`.

| Check                                                   | Result                                                                                       |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Adopt command characterization                          | PASS on the unmodified baseline, then unchanged after split                                  |
| Adopt route timing                                      | PASS. Apply-read timing failed on the extra helper, then passed on `c27a6e29` and `fd198a11` |
| Adoption, packed CLI, rollback, failure-path, CLI tests | PASS                                                                                         |
| Architecture checks                                     | PASS                                                                                         |
| `pnpm deps:check`                                       | PASS. 1 grandfathered cycle, 0 layer violations                                              |
| Standard `pnpm verify`                                  | PASS on `b04e6452`, `fab5aba1`, and `fd198a11`: 558 files, 4295 tests passed, 3 skipped      |
| `pnpm docs:build`                                       | PASS on `b04e6452`, `fab5aba1`, and `fd198a11`                                               |
| `pnpm verify:staged`                                    | PASS. Commit hooks checked 4, 5, then 5 staged files                                         |
| `git diff --check`                                      | PASS on `b04e6452`, `fab5aba1`, and `fd198a11`                                               |

### 27.7 What C4.9 does not do

C4.9 does not split the remaining 11 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 28. C4.10 harness argument parser decomposition evidence

C4.10 splits `parseHarnessArguments` in
`packages/cli/src/commands/harness/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `43fd8084bbefcd308151e42080563dd5e4b84293`, the merge of
PR #819.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53057420802](https://github.com/vitala89/Intentloom/actions/runs/53057420802)),
Documentation
([53057420757](https://github.com/vitala89/Intentloom/actions/runs/53057420757)),
CodeQL
([53057420759](https://github.com/vitala89/Intentloom/actions/runs/53057420759)),
and Desktop Rust
([53057420804](https://github.com/vitala89/Intentloom/actions/runs/53057420804)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 28.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseHarnessArguments` was 123 lines with
cyclomatic complexity 42, above the 80-line hard limit. After the
split, `parseHarnessArguments` is 7 lines with complexity 1. Every
new or changed harness-parser function is within the 80-line hard
limit, the preferred 40-line target, and complexity 10.

| Function                     | Before span | After span | After complexity |
| ---------------------------- | ----------: | ---------: | ---------------: |
| `parseHarnessArguments`      |         123 |          7 |                1 |
| `parseNonNegativeInteger`    |           6 |          6 |                3 |
| `parseBenchmarkProfile`      |          13 |         13 |                4 |
| `parseHarnessSubcommand`     |           — |         11 |                4 |
| `createHarnessParseState`    |           — |         20 |                1 |
| `scanHarnessArguments`       |           — |         11 |                4 |
| `applyHarnessJsonFlag`       |           — |          9 |                3 |
| `readHarnessFlagValue`       |           — |         10 |                4 |
| `applyHarnessRootFlag`       |           — |          6 |                2 |
| `applyHarnessFileFlag`       |           — |          7 |                3 |
| `applyHarnessModeFlag`       |           — |         10 |                5 |
| `applyHarnessProfileFlag`    |           — |         11 |                3 |
| `applyHarnessWarmupFlag`     |           — |          8 |                3 |
| `applyHarnessSamplesFlag`    |           — |         14 |                3 |
| `applyHarnessOutputFlag`     |           — |          7 |                3 |
| `consumeHarnessValueFlag`    |           — |         17 |                9 |
| `assembleBenchmarkArguments` |           — |         19 |                3 |
| `assembleScorecardArguments` |           — |         16 |                2 |
| `assembleHarnessArguments`   |           — |          7 |                2 |

| File                                          | Before                | After                 |
| --------------------------------------------- | --------------------- | --------------------- |
| `commands/harness/harness-parse.ts`           | 157 / 163             | 14 / 15               |
| `commands/harness/harness-parse-contracts.ts` | —                     | 64 / 70               |
| `commands/harness/harness-scan.ts`            | —                     | 16 / 17               |
| `commands/harness/harness-option-parse.ts`    | —                     | 129 / 142             |
| `commands/harness/harness-result.ts`          | —                     | 46 / 49               |
| CLI `src` files / effective / physical        | 171 / 11,707 / 12,442 | 175 / 11,819 / 12,572 |

CLI functions above 80 lines went from 11 to 10. No new quality
exception was added. No context barrel was added.

### 28.2 Change summary

- Argument scanning, option validation, and result construction are
  separate. Subcommand rejection still throws the two-line harness
  usage text.
- Inspect, replay, and benchmark defaults stay the same: `cwd()`
  root, `simulate` mode, warmup 3, samples 10, and inspect or replay
  `profile` `local-repeat`. Benchmark still returns `file: ""` and
  omits unset `output`.
- Duplicate detection, missing-value checks, and validation
  precedence stay the same: `--json` duplicate, then unknown option,
  then missing value, then subcommand support, duplicate, and
  constrained-value checks.
- `--warmup` and `--samples` still use `Number(value)` and still
  accept `+3`, `08`, `0x10`, `1e2`, `1.0`, a leading space, and an
  empty string as `0`.
- `--profile matrix-observation` is still accepted even though usage
  and the missing-profile error still name only `calibration` and
  `local-repeat`.
- Exact error messages stay unchanged. Parser failures still exit 2
  with the thrown message on stderr.
- Characterization tests lock defaults, property order, accepted
  profiles, numeric quirks, duplicates, precedence, exact errors, and
  CLI exit mapping.

### 28.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  inspect, replay, or benchmark operations run.
- Scorecard and benchmark output paths still go through
  `resolveWithin` in the unchanged command handlers.
- No permission, policy, public-contract, or authorization boundary
  change.
- Residual: usage still omits `matrix-observation`. Empty `--warmup`
  or `--samples` still parse as `0`. Path-escape errors still exit 2.

### 28.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- The parser does not read scorecards, write files, or export data.
- Inspect and replay still omit scorecard event payloads.
- No new personal-data field, collection, retention, or telemetry is
  introduced.

### 28.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  120 | `parseScaffoldFlags`         | `commands/foundation/foundation-scaffold-parse.ts`      |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 28.6 Validation on this C4.10 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-harness-parse`, based on `43fd8084`.
Characterization SHA `3459a7fdf1a75e5880ba597cb0c5b646ea025e7e`.
Implementation SHA `61ce7b4ae9a0e438c20574630296f5fc3df32bc0`.
Evidence SHA `64dfeb567c43a62db7a89f72dc40bae408407000`.

| Check                                             | Result                                                                     |
| ------------------------------------------------- | -------------------------------------------------------------------------- |
| Harness parser characterization                   | PASS on the unmodified baseline, then unchanged after split                |
| Harness CLI, replay surfaces, and benchmark tests | PASS                                                                       |
| Architecture checks                               | PASS                                                                       |
| `pnpm deps:check`                                 | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                            | PASS on `61ce7b4a` and `64dfeb56`: 560 files, 4337 tests passed, 3 skipped |
| `pnpm docs:build`                                 | PASS on `61ce7b4a` and `64dfeb56`                                          |
| `git diff --check`                                | PASS on `61ce7b4a` and `64dfeb56`                                          |

### 28.7 What C4.10 does not do

C4.10 does not split the remaining 10 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 29. C4.11 foundation scaffold parser decomposition evidence

C4.11 splits `parseScaffoldFlags` in
`packages/cli/src/commands/foundation/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `d9035a44c0fb9dd22a2625c80ac4fee0698f82a5`, the merge of
PR #820.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53067236505](https://github.com/vitala89/Intentloom/actions/runs/53067236505)),
Documentation
([53067236542](https://github.com/vitala89/Intentloom/actions/runs/53067236542)),
CodeQL
([53067236582](https://github.com/vitala89/Intentloom/actions/runs/53067236582)),
and Desktop Rust
([53067236639](https://github.com/vitala89/Intentloom/actions/runs/53067236639)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 29.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseScaffoldFlags` was 120 lines with
cyclomatic complexity 30, above the 80-line hard limit. After the
split, `parseScaffoldFlags` is 7 lines with complexity 1. Every
new or changed scaffold-parser function is within the 80-line hard
limit. `consumeScaffoldValueFlag` is 40 lines, at the preferred
target.

| Function                         | Before span | After span | After complexity |
| -------------------------------- | ----------: | ---------: | ---------------: |
| `parseScaffoldFlags`             |         120 |          7 |                1 |
| `isFoundationScaffoldSubcommand` |           8 |          8 |                2 |
| `createScaffoldParseState`       |           — |         10 |                1 |
| `scanScaffoldFlags`              |           — |         12 |                4 |
| `applyScaffoldJsonFlag`          |           — |         11 |                3 |
| `readScaffoldFlagValue`          |           — |         11 |                4 |
| `applyScaffoldStringFlag`        |           — |         10 |                2 |
| `applyScaffoldListFlag`          |           — |         10 |                2 |
| `parseScaffoldList`              |           — |          6 |                1 |
| `consumeScaffoldValueFlag`       |           — |         40 |                7 |
| `assembleParsedScaffoldFlags`    |           — |         16 |                1 |
| `scaffoldFlagError`              |           — |          3 |                1 |

| File                                                         | Before                | After                 |
| ------------------------------------------------------------ | --------------------- | --------------------- |
| `commands/foundation/foundation-scaffold-parse.ts`           | 146 / 153             | 32 / 36               |
| `commands/foundation/foundation-scaffold-parse-contracts.ts` | —                     | 29 / 32               |
| `commands/foundation/foundation-scaffold-scan.ts`            | —                     | 17 / 18               |
| `commands/foundation/foundation-scaffold-option-parse.ts`    | —                     | 97 / 104              |
| `commands/foundation/foundation-scaffold-list-parse.ts`      | —                     | 6 / 6                 |
| `commands/foundation/foundation-scaffold-result.ts`          | —                     | 20 / 21               |
| CLI `src` files / effective / physical                       | 175 / 11,819 / 12,572 | 180 / 11,874 / 12,636 |

CLI functions above 80 lines went from 10 to 9. No new quality
exception was added. No context barrel was added.

### 29.2 Change summary

- Flag scanning, value validation, list parsing, and result
  construction are separate. The six scaffold subcommands stay
  `scaffold-prepare`, `scaffold-get`, `scaffold-compare`,
  `scaffold-validate`, `scaffold-apply`, and `scaffold-rollback`.
- Empty argv still returns `{ json: false }`. Optional fields stay
  omitted when unset. Returned property order stays `json`,
  `workshopId`, `root`, `planId`, `existingPaths`,
  `grantedCapabilities`.
- Duplicate detection, missing-value checks, and validation
  precedence stay the same: scan order, missing value before
  duplicate, and unexpected argument for unknown tokens.
- `--existing-paths` and `--granted-capabilities` still split on
  commas, trim entries, drop empty entries, and keep an empty
  array when the flag is present.
- Empty string values for `--workshop-id`, `--root`, and
  `--plan-id` stay accepted. Exact error messages stay unchanged,
  including the scaffold usage prefix. Parser failures still exit 2
  with the thrown message on stderr.
- Characterization tests lock the six subcommands, defaults,
  property order, list normalization, empty values, duplicates,
  precedence, exact errors, and CLI exit mapping.

### 29.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  prepare, get, compare, validate, apply, or rollback run.
- Apply still defaults omitted `--granted-capabilities` in the
  unchanged command handler, and application still fails closed
  when a required grant is missing.
- Rollback, compare, and validate stay behind the same workshop
  and plan identifiers. No permission, policy, public-contract, or
  authorization boundary change.
- Residual: omitted apply grants still default to
  `filesystem.write` and `scaffold.apply` in the command handler.

### 29.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- The parser does not read workshop records, write files, or export
  data.
- Scaffold JSON and human output stay in the unchanged command
  handlers.
- No new personal-data field, collection, retention, or telemetry is
  introduced.

### 29.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  114 | `runUpdateCommand`           | `commands/update/update-command.ts`                     |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 29.6 Validation on this C4.11 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-scaffold-parse`, based on `d9035a44`.
Characterization SHA `52c3e4e0f0e36a0637ec03d901a5369f079ccc12`.
Implementation SHA `57df429a6648d82356737a1dcab906b8cb6ba1c6`.
Evidence SHA `94294b9958d76b46b5f8840d83f695a3fb69fcfe`.

| Check                                                   | Result                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Scaffold parser characterization                        | PASS on the unmodified baseline, then unchanged after split                |
| Foundation, scaffold, CLI, security, architecture tests | PASS                                                                       |
| `pnpm deps:check`                                       | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                  | PASS on `57df429a` and `94294b99`: 562 files, 4359 tests passed, 3 skipped |
| `pnpm docs:build`                                       | PASS on `57df429a` and `94294b99`                                          |
| `git diff --check`                                      | PASS on `57df429a` and `94294b99`                                          |

### 29.7 What C4.11 does not do

C4.11 does not split the remaining 9 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 30. C4.12 update command decomposition evidence

C4.12 splits `runUpdateCommand` in
`packages/cli/src/commands/update/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `000f14600df966b878d484b54a088aa403e793a2`, the merge of
PR #821.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53186095937](https://github.com/vitala89/Intentloom/actions/runs/53186095937)),
Documentation
([53186096000](https://github.com/vitala89/Intentloom/actions/runs/53186096000)),
CodeQL
([53186095921](https://github.com/vitala89/Intentloom/actions/runs/53186095921)),
and Desktop Rust
([53186095990](https://github.com/vitala89/Intentloom/actions/runs/53186095990)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 30.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runUpdateCommand` was 114 lines with
cyclomatic complexity 26, above the 80-line hard limit. After the
split, `runUpdateCommand` is 29 lines with complexity 7. Every new
or changed update-command function is within the 80-line hard
limit. `parseUpdateArguments` stays 50 lines and is unchanged.

| Function                     | Before span | After span | After complexity |
| ---------------------------- | ----------: | ---------: | ---------------: |
| `runUpdateCommand`           |         114 |         29 |                7 |
| `runUpdatePlanCommand`       |           — |         19 |                5 |
| `runUpdateApplyCommand`      |           — |         47 |                8 |
| `runUpdateStandardCommand`   |           — |         27 |                3 |
| `planFailsStrictMode`        |           — |          9 |                3 |
| `formatUpdateStandardResult` |           — |          7 |                3 |
| `updateStandardExitCode`     |           — |          3 |                3 |

| File                                         | Before                | After                 |
| -------------------------------------------- | --------------------- | --------------------- |
| `commands/update/update-command.ts`          | 145 / 152             | 43 / 46               |
| `commands/update/update-contracts.ts`        | —                     | 25 / 29               |
| `commands/update/update-plan-command.ts`     | —                     | 36 / 38               |
| `commands/update/update-apply-command.ts`    | —                     | 57 / 58               |
| `commands/update/update-standard-command.ts` | —                     | 45 / 48               |
| CLI `src` files / effective / physical       | 180 / 11,874 / 12,636 | 184 / 11,935 / 12,703 |

CLI functions above 80 lines went from 9 to 8. No new quality
exception was added. No context barrel was added.

### 30.2 Change summary

- Command routing, parser validation, and catalog-then-metadata
  initialization stay the same. Parser errors still win over a
  broken schema catalog. Catalog failure still wins over a missing
  apply plan.
- `--plan` still wins over `--apply`. Repeated `--apply` still
  keeps the last value. `--strict` still applies only to the plan
  branch.
- Plan JSON remains compact `stableStringify` output with a
  trailing newline. Apply JSON remains `JSON.stringify(..., null, 2)`
  with a trailing newline. Standard human output remains the
  `planFeature` JSON string without an extra trailing newline.
  Standard `--json` still JSON-encodes that string payload.
- Plan `--output` still writes the rendered text without a
  trailing newline and still rejects paths that escape `--root`.
  Apply still resolves the plan file through `resolveWithin`.
  After the plan file is read, parse and `applyProjectAdoption`
  still run in the same turn as the original implementation.
- Strict plan mode still prints the plan and exits 3 when
  automatic apply is disallowed or findings are ambiguous or
  conflicting. Apply dry-run still reports `no-op` without writes.
  Stale hashes still exit 3. Pack-update apply rollback still
  exits 4. Standard feature planning still maps a conflicted
  `Plan` to exit 3.
- `--plan` and standard update still succeed when
  `.aif/config.yaml` is malformed. Update still ignores injected
  `transactionOptions`. Invalid `--adapters` still exits 2.
- Characterization tests lock exact human bytes, JSON contracts,
  branch precedence, path containment, stale-plan handling,
  rollback outcomes, catalog-before-operation timing, and
  apply start in the same turn after the plan file is read.

### 30.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: plan, apply, and standard feature planning still
  run through application operations. The CLI still renders and
  maps exit codes.
- Apply still requires an explicit plan file. Writes still go
  through application adoption and transaction boundaries.
- Plan `--output` and apply plan paths still reject destinations
  that escape `--root`.
- Injected filesystem stays in force. Injected
  `transactionOptions` remain unused, matching the previous
  update command.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: `--plan` and standard update still succeed when
  `.aif/config.yaml` is malformed. Apply `failed` remains mapped
  to exit 3 even though current `applyProjectAdoption` returns
  `rolled-back` instead. Path-escape errors still exit 2.

### 30.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Pack-update plans and feature briefs stay local to the project
  root. The split does not add collection, retention, telemetry,
  or a new export destination.
- Standard update still omits malformed config contents from
  output. Plan and standard JSON still do not print
  `private-value` from a malformed config.
- No new personal-data field is introduced.

### 30.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  114 | `parseBlueprintFlags`        | `commands/blueprint/blueprint-parse.ts`                 |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 30.6 Validation on this C4.12 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-update-command`, based on `000f1460`.
Characterization SHA `ec9b9136e5fb407df7443e62e7f1795e65784de7`.
Implementation SHA `9f294b63fec17fa7b6a6b14c7bdce733468f730c`.
Evidence SHA `76189ce9360d23b42d3b2ed6f6028985da0c4220`.

| Check                                                   | Result                                                                     |
| ------------------------------------------------------- | -------------------------------------------------------------------------- |
| Update command characterization                         | PASS on the unmodified baseline, then unchanged after split                |
| Update, adoption, rollback, CLI, security, architecture | PASS                                                                       |
| `pnpm deps:check`                                       | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                  | PASS on `9f294b63` and `76189ce9`: 566 files, 4377 tests passed, 3 skipped |
| `pnpm docs:build`                                       | PASS on `9f294b63` and `76189ce9`                                          |
| `git diff --check`                                      | PASS on `9f294b63` and `76189ce9`                                          |

### 30.7 What C4.12 does not do

C4.12 does not split the remaining 8 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 31. C4.13 blueprint parser decomposition evidence

C4.13 splits `parseBlueprintFlags` in
`packages/cli/src/commands/blueprint/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `cf76cdbe4451551057d6aa1f0384a62f8a989134`, the merge of
PR #822.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53191436566](https://github.com/vitala89/Intentloom/actions/runs/53191436566)),
Documentation
([53191436494](https://github.com/vitala89/Intentloom/actions/runs/53191436494)),
CodeQL
([53191436419](https://github.com/vitala89/Intentloom/actions/runs/53191436419)),
and Desktop Rust
([53191436527](https://github.com/vitala89/Intentloom/actions/runs/53191436527)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 31.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseBlueprintFlags` was 114 lines with
cyclomatic complexity 39, above the 80-line hard limit. After the
split, `parseBlueprintFlags` is 8 lines with complexity 1. Every
new or changed blueprint-parser function is within the 80-line hard
limit, the preferred 40-line target, and complexity 10.
`parseBlueprintTier` stays 12 lines and keeps the previous
`parseTier` checks. `blueprint-command.ts` is unchanged.

| Function                           | Before span | After span | After complexity |
| ---------------------------------- | ----------: | ---------: | ---------------: |
| `parseBlueprintFlags`              |         114 |          8 |                1 |
| `isBlueprintSubcommand`            |           8 |          8 |                2 |
| `parseTier` / `parseBlueprintTier` |          12 |         12 |                4 |
| `createBlueprintParseState`        |           — |         11 |                1 |
| `blueprintFlagError`               |           — |          3 |                1 |
| `scanBlueprintFlags`               |           — |         22 |                6 |
| `applyBlueprintJsonFlag`           |           — |         11 |                3 |
| `readBlueprintFlagValue`           |           — |         11 |                4 |
| `applyBlueprintStringFlag`         |           — |         10 |                2 |
| `consumeBlueprintValueFlag`        |           — |         30 |                6 |
| `resolveBlueprintPositionalTiers`  |           — |         12 |                4 |
| `assembleParsedBlueprintFlags`     |           — |         12 |                6 |

| File                                               | Before                | After                 |
| -------------------------------------------------- | --------------------- | --------------------- |
| `commands/blueprint/blueprint-parse.ts`            | 152 / 162             | 28 / 31               |
| `commands/blueprint/blueprint-parse-contracts.ts`  | —                     | 44 / 51               |
| `commands/blueprint/blueprint-option-parse.ts`     | —                     | 74 / 79               |
| `commands/blueprint/blueprint-scan.ts`             | —                     | 30 / 31               |
| `commands/blueprint/blueprint-tier-parse.ts`       | —                     | 16 / 17               |
| `commands/blueprint/blueprint-positional-parse.ts` | —                     | 14 / 15               |
| `commands/blueprint/blueprint-result.ts`           | —                     | 16 / 17               |
| `commands/blueprint/blueprint-command.ts`          | 65 / 68               | 65 / 68               |
| CLI `src` files / effective / physical             | 184 / 11,935 / 12,703 | 190 / 12,005 / 12,782 |

CLI functions above 80 lines went from 8 to 7. No new quality
exception was added. No context barrel was added.

### 31.2 Change summary

- Flag scanning, tier validation, positional argument resolution,
  and result construction are separate. The four blueprint
  subcommands stay `propose`, `compare`, `approve`, and `revoke`.
- Empty argv still returns `{ json: false }`. Optional fields stay
  omitted when unset. Returned property order stays `json`,
  `workshopId`, `tier`, `leftTier`, `rightTier`, `approver`.
- Duplicate detection, missing-value checks, and validation
  precedence stay the same: scan order, missing value before
  duplicate, duplicate before tier validation, and unknown option
  for tokens that start with `--`.
- Compare still accepts positional tiers only when both
  `--left-tier` and `--right-tier` are unset and at least two
  positionals remain. A single positional stays ignored. Extra
  positionals after the first two stay ignored. Invalid positional
  names still report `--left-tier` or `--right-tier`.
- Empty and single-dash identity values stay accepted. Exact error
  messages stay unchanged, including the blueprint usage prefix.
  Parser failures still exit 2 with the thrown message on stderr.
- Propose, compare, approve, and revoke keep the same required
  fields and human bytes. Approve still requires `--tier` and still
  defaults an omitted `--approver` to `local-user`. Revoke still
  requires an existing approval record.
- Characterization tests lock the four subcommands, defaults,
  property order, positional compatibility, duplicates, precedence,
  exact errors, CLI exit mapping, and approval or revocation
  boundaries.

### 31.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  propose, compare, approve, or revoke run.
- Approve still requires an explicit `--tier`. The parser does not
  grant approval. Application still records the approval.
- Revoke still fails closed when no approval record exists.
- No permission, policy, public-contract, or authorization
  boundary change.
- Residual: omitted `--approver` still defaults to `local-user`.
  Unused blueprint flags on propose still succeed. Two unknown
  positionals are still treated as compare tiers.

### 31.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- The parser does not read workshop records, write files, or export
  data.
- `--approver` remains the existing CLI identity flag. JSON and
  human output stay in the unchanged command handlers.
- No new personal-data field, collection, retention, or telemetry is
  introduced.

### 31.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  102 | `runNeutronCommand`          | `commands/neutron/neutron-command.ts`                   |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 31.6 Validation on this C4.13 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-blueprint-parse`, based on `cf76cdbe`.
Characterization SHA `1b8fe6e2585b2f76cefe8afd9aa109966a85b303`.
Implementation SHA `feb4b297f64fab140846ba11147497b551c2eef6`.
Evidence SHA `36a56e11480ec4a1203802ae694694ce89094bc6`.

| Check                                                        | Result                                                                     |
| ------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Blueprint parser characterization                            | PASS on the unmodified baseline, then unchanged after split                |
| Blueprint, Foundation, CLI, approval, security, architecture | PASS                                                                       |
| `pnpm deps:check`                                            | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                       | PASS on `feb4b297` and `36a56e11`: 569 files, 4409 tests passed, 3 skipped |
| `pnpm docs:build`                                            | PASS on `feb4b297` and `36a56e11`                                          |
| `git diff --check`                                           | PASS on `feb4b297` and `36a56e11`                                          |

### 31.7 What C4.13 does not do

C4.13 does not split the remaining 7 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 32. C4.14 Neutron command decomposition evidence

C4.14 splits `runNeutronCommand` in
`packages/cli/src/commands/neutron/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `7d1b3160ea39d4c7aa72f6f5f3adb06ba820f367`, the merge of
PR #823.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53203501409](https://github.com/vitala89/Intentloom/actions/runs/53203501409)),
Documentation
([53203501424](https://github.com/vitala89/Intentloom/actions/runs/53203501424)),
CodeQL
([53203501259](https://github.com/vitala89/Intentloom/actions/runs/53203501259)),
and Desktop Rust
([53203501420](https://github.com/vitala89/Intentloom/actions/runs/53203501420)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 32.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runNeutronCommand` was 102 lines with
cyclomatic complexity 22, above the 80-line hard limit. After the
split, `runNeutronCommand` is 28 lines with complexity 8. Every
new or changed Neutron-command function is within the 80-line hard
limit, the preferred 40-line target, and complexity 10.
`parseNeutronArguments` stays 57 lines and is unchanged.

| Function                         | Before span | After span | After complexity |
| -------------------------------- | ----------: | ---------: | ---------------: |
| `runNeutronCommand`              |         102 |         28 |                8 |
| `parseNeutronArguments`          |          57 |         57 |               22 |
| `runNeutronSyncCommand`          |           — |         20 |                3 |
| `runNeutronSubagentSpawnCommand` |           — |         27 |                6 |
| `runNeutronSubagentGetCommand`   |           — |         19 |                6 |
| `runNeutronSubagentListCommand`  |           — |         26 |                3 |

| File                                                 | Before                | After                 |
| ---------------------------------------------------- | --------------------- | --------------------- |
| `commands/neutron/neutron-command.ts`                | 120 / 127             | 41 / 45               |
| `commands/neutron/neutron-contracts.ts`              | —                     | 17 / 21               |
| `commands/neutron/neutron-sync-command.ts`           | —                     | 25 / 26               |
| `commands/neutron/neutron-subagent-spawn-command.ts` | —                     | 35 / 36               |
| `commands/neutron/neutron-subagent-get-command.ts`   | —                     | 24 / 25               |
| `commands/neutron/neutron-subagent-list-command.ts`  | —                     | 31 / 32               |
| `commands/neutron/neutron-parse.ts`                  | 126 / 134             | 126 / 134             |
| CLI `src` files / effective / physical               | 190 / 12,005 / 12,782 | 195 / 12,058 / 12,840 |

CLI functions above 80 lines went from 7 to 6. No new quality
exception was added. No context barrel was added.

### 32.2 Change summary

- Command routing, parser validation, and catalog-then-root
  initialization stay the same. Parser errors still win over a
  broken schema catalog. Catalog failure still wins over a missing
  or unknown nested action.
- Sync still runs before the subagent branch. Nested actions stay
  `spawn`, `get`, and `list`. A missing or unknown nested action
  still throws `task identifier is required` and exits 2.
- Spawn still defaults `--role` to `research` and task input to
  `General research task`. `--input` still wins over `--content`.
  `--task-id` still wins over `--id`. Omitted conversation id stays
  omitted from the application call.
- Spawn still hard-codes `projectId` to `project-local` and still
  ignores `--project-id`. `--dry-run` still persists the spawned
  task.
- JSON remains `JSON.stringify(..., null, 2)` without a trailing
  newline. Human sync, spawn, get, and list bytes stay unchanged,
  including the empty-list line and the missing-task stderr newline.
- Get of a missing task still exits 3 with empty stdout. Invalid
  roles still exit 2 with the application message. Tasks stay
  isolated by `--root`. List still filters by `--conversation-id`.
- Characterization tests lock exact human bytes, pretty JSON, key
  order, defaults, identifier and input precedence, isolation,
  conversation filtering, injected filesystem writes, parser and
  catalog precedence, and catalog-before-operation sequencing.

### 32.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  catalog validation or any Neutron operation.
- Sync, spawn, get, and list still run through application
  operations. The CLI still renders and maps exit codes.
- Spawn still does not start autonomous agent execution. It still
  records a completed application task under the project root.
- Get and list still read only the selected `--root`. Application
  path checks still contain task files under that root.
- No permission, policy, parser, public-contract, or authorization
  boundary change.
- Residual: `--dry-run` still does not prevent spawn writes.
  `--project-id` is still ignored. Get with an omitted identifier
  still looks up an empty task id and exits 3.

### 32.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Task records stay local to the project root. The split does not
  add collection, retention, telemetry, or a new export
  destination.
- Get and list still print stored `taskInput` and `resultOutput`.
  Conversation filtering stays local to `--root`.
- Injected filesystem stays in force. No new personal-data field
  is introduced.

### 32.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed and
are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|  101 | `runCheckpointCommand`       | `commands/checkpoint/checkpoint-command.ts`             |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 32.6 Validation on this C4.14 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-neutron-command`, based on `7d1b3160`.
Characterization SHA `8902226a7c5fbfdb4422075c4bd0560cca841e45`.
Implementation SHA `268abb901fa70fd4a9045136d6d5fa3a5a7ce1b4`.
Evidence SHA `4a7b708ee7367ea8f00483a2f2f932e803cfcbf4`.

| Check                                                          | Result                                                                     |
| -------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Neutron command characterization                               | PASS on the unmodified baseline, then unchanged after split                |
| Neutron, subagent, workspace sync, CLI, security, architecture | PASS                                                                       |
| `pnpm deps:check`                                              | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                         | PASS on `268abb90` and `4a7b708e`: 572 files, 4419 tests passed, 3 skipped |
| `pnpm docs:build`                                              | PASS on `268abb90` and `4a7b708e`                                          |
| `git diff --check`                                             | PASS on `268abb90` and `4a7b708e`                                          |

### 32.7 What C4.14 does not do

C4.14 does not split the remaining 6 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 33. C4.15 checkpoint command decomposition evidence

C4.15 splits `runCheckpointCommand` in
`packages/cli/src/commands/checkpoint/`. It does not refactor other
command families, start C5, change CI, or complete P4. Baseline is
`main` `f925b60e49b1b496fb3447470a6dfea47506a180`, the merge of
PR #824.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53210042838](https://github.com/vitala89/Intentloom/actions/runs/53210042838)),
Documentation
([53210042731](https://github.com/vitala89/Intentloom/actions/runs/53210042731)),
CodeQL
([53210042793](https://github.com/vitala89/Intentloom/actions/runs/53210042793)),
and Desktop Rust
([53210042959](https://github.com/vitala89/Intentloom/actions/runs/53210042959)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 33.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `runCheckpointCommand` was 101 lines with
cyclomatic complexity 24, above the 80-line hard limit. After the
split, `runCheckpointCommand` is 31 lines with complexity 8. Every
new or changed checkpoint-command function is within the 80-line
hard limit, the preferred 40-line target, and complexity 10.
`parseCheckpointArguments` stays 53 lines and is unchanged.

| Function                       | Before span | After span | After complexity |
| ------------------------------ | ----------: | ---------: | ---------------: |
| `runCheckpointCommand`         |         101 |         31 |                8 |
| `parseCheckpointArguments`     |          53 |         53 |               16 |
| `runCheckpointCreateCommand`   |           — |         19 |                4 |
| `runCheckpointPauseCommand`    |           — |         17 |                3 |
| `runCheckpointCancelCommand`   |           — |         17 |                3 |
| `runCheckpointRedirectCommand` |           — |         23 |                4 |
| `runCheckpointResumeCommand`   |           — |         17 |                3 |
| `runCheckpointListCommand`     |           — |         22 |                3 |
| `runCheckpointDeleteCommand`   |           — |         17 |                3 |

| File                                                 | Before                | After                 |
| ---------------------------------------------------- | --------------------- | --------------------- |
| `commands/checkpoint/checkpoint-command.ts`          | 122 / 127             | 52 / 55               |
| `commands/checkpoint/checkpoint-contracts.ts`        | —                     | 17 / 21               |
| `commands/checkpoint/checkpoint-create-command.ts`   | —                     | 25 / 26               |
| `commands/checkpoint/checkpoint-pause-command.ts`    | —                     | 23 / 24               |
| `commands/checkpoint/checkpoint-cancel-command.ts`   | —                     | 23 / 24               |
| `commands/checkpoint/checkpoint-redirect-command.ts` | —                     | 29 / 30               |
| `commands/checkpoint/checkpoint-resume-command.ts`   | —                     | 23 / 24               |
| `commands/checkpoint/checkpoint-list-command.ts`     | —                     | 27 / 28               |
| `commands/checkpoint/checkpoint-delete-command.ts`   | —                     | 23 / 24               |
| `commands/checkpoint/checkpoint-parse.ts`            | 131 / 139             | 131 / 139             |
| CLI `src` files / effective / physical               | 195 / 12,058 / 12,840 | 203 / 12,178 / 12,969 |

CLI functions above 80 lines went from 6 to 5. No new quality
exception was added. No context barrel was added.

### 33.2 Change summary

- Command routing and parser validation stay the same. Parser
  errors still win over identifier checks. Checkpoint still does
  not validate the schema catalog.
- Subcommand order stays create, pause, cancel, redirect, resume,
  list, then delete. An unsupported subcommand still throws after
  parse, which the parser already rejects.
- Create still prefers `--task-id` over `args[2]`. Pause, cancel,
  redirect, resume, and delete still prefer `--id` over `args[2]`.
  List still filters only by `--task-id` and does not use the
  `args[2]` fallback. Repeated value flags still keep the last
  value.
- When `args[2]` is a flag, the fallback still treats that flag
  token as the identifier. `checkpoint create --root <path>` still
  creates task `--root`. `checkpoint pause --root <path>` still
  looks up `--root`.
- Pretty JSON remains `JSON.stringify(..., null, 2)` without a
  trailing newline, except delete JSON, which stays compact
  `{"id":...,"deleted":...}`. Human bytes stay unchanged,
  including the empty-list empty string and the resume stale-plan
  count.
- Redirect still appends `Redirected: <intent>` and a
  `plan-invalidated-*` entry. Resume still reports
  `invalidatedCount` from the stored plans. Cancelled resume
  still exits 2. Missing pause still exits 2. Missing delete
  still exits 0 with `deleted: false`.
- Checkpoints stay isolated by `--root`. `--dry-run` still writes.
  Injected filesystem stays in force. Characterization tests lock
  exact human bytes, JSON contracts, identifier fallback,
  isolation, lifecycle transitions, stale-plan counts, and
  parse-before-operation sequencing.

### 33.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  any checkpoint operation.
- Create, pause, cancel, redirect, resume, list, and delete still
  run through application operations. The CLI still renders and
  maps exit codes. Lifecycle rules stay in Application.
- Application `inside()` still contains checkpoint files under
  `--root`. A checkpoint created under one root is still not
  found under another root.
- No permission, policy, parser, public-contract, or
  authorization boundary change.
- Residual: the `args[2]` fallback still treats a flag token as
  an identifier. `--dry-run` still does not prevent writes.
  Checkpoint still ignores a broken schema catalog. `--task-id`
  is still ignored by pause, cancel, resume, and delete.

### 33.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Checkpoint records stay local to the project root. The split
  does not add collection, retention, telemetry, or a new export
  destination.
- List, redirect, and resume still print stored task ids, states,
  and redirect intent text. Isolation stays local to `--root`.
- Injected filesystem stays in force. No new personal-data field
  is introduced.

### 33.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed
and are not approved exceptions:

| Span | Function                     | File                                                    |
| ---: | ---------------------------- | ------------------------------------------------------- |
|   92 | `parseSpecializedPacksFlags` | `commands/specialized-packs/specialized-packs-parse.ts` |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`                   |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`                 |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts`                |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`                         |

### 33.6 Validation on this C4.15 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-checkpoint-command`, based on `f925b60e`.
Characterization SHA `95d798e0557d812d230b585529ebfe1080d5f533`.
Implementation SHA `d4dd2a7c35acd24e763e8f5371acf916659cc0cd`.
Evidence SHA `c90ffff6eade02e217177880dfad86e1eca8740a`.

| Check                                                                           | Result                                                                     |
| ------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Checkpoint command characterization                                             | PASS on the unmodified baseline, then unchanged after split                |
| Checkpoint lifecycle, state transition, stale-plan, CLI, security, architecture | PASS                                                                       |
| `pnpm deps:check`                                                               | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                                          | PASS on `d4dd2a7c` and `c90ffff6`: 575 files, 4429 tests passed, 3 skipped |
| `pnpm docs:build`                                                               | PASS on `d4dd2a7c` and `c90ffff6`                                          |
| `git diff --check`                                                              | PASS on `d4dd2a7c` and `c90ffff6`                                          |

### 33.7 What C4.15 does not do

C4.15 does not split the remaining 5 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 34. C4.16 specialized packs parser decomposition evidence

C4.16 splits `parseSpecializedPacksFlags` in
`packages/cli/src/commands/specialized-packs/`. It does not refactor
other command families, start C5, change CI, or complete P4. Baseline
is `main` `8f0f7eba91a4635612a91a8b182bff5087bf3281`, the merge of
PR #825.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53215799227](https://github.com/vitala89/Intentloom/actions/runs/53215799227)),
Documentation
([53215799282](https://github.com/vitala89/Intentloom/actions/runs/53215799282)),
CodeQL
([53215799390](https://github.com/vitala89/Intentloom/actions/runs/53215799390)),
and Desktop Rust
([53215799311](https://github.com/vitala89/Intentloom/actions/runs/53215799311)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 34.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseSpecializedPacksFlags` was 92 lines with
cyclomatic complexity 28, above the 80-line hard limit. After the
split, `parseSpecializedPacksFlags` is 8 lines with complexity 1. Every
new or changed specialized-packs parser function is within the 80-line
hard limit. `specialized-packs-command.ts` is unchanged.

| Function                              | Before span | After span | After complexity |
| ------------------------------------- | ----------: | ---------: | ---------------: |
| `parseSpecializedPacksFlags`          |          92 |          8 |                1 |
| `isFirstPartySubcommand`              |           8 |          8 |                2 |
| `isExternalSubcommand`                |           8 |          8 |                2 |
| `createSpecializedPacksParseState`    |           — |         18 |                1 |
| `specializedPacksFlagError`           |           — |          6 |                1 |
| `scanSpecializedPacksFlags`           |           — |         12 |                4 |
| `applySpecializedPacksJsonFlag`       |           — |         14 |                3 |
| `readSpecializedPacksFlagValue`       |           — |         12 |                4 |
| `isSpecializedPacksStringFlag`        |           — |          5 |                1 |
| `applySpecializedPacksStringFlag`     |           — |          8 |                2 |
| `consumeSpecializedPacksValueFlag`    |           — |         16 |                4 |
| `parseSpecializedPacksList`           |           — |          6 |                1 |
| `assembleParsedSpecializedPacksFlags` |           — |         29 |               11 |

| File                                                              | Before                | After                 |
| ----------------------------------------------------------------- | --------------------- | --------------------- |
| `commands/specialized-packs/specialized-packs-parse.ts`           | 140 / 150             | 47 / 53               |
| `commands/specialized-packs/specialized-packs-parse-contracts.ts` | —                     | 59 / 64               |
| `commands/specialized-packs/specialized-packs-option-parse.ts`    | —                     | 71 / 77               |
| `commands/specialized-packs/specialized-packs-scan.ts`            | —                     | 17 / 18               |
| `commands/specialized-packs/specialized-packs-list-parse.ts`      | —                     | 6 / 6                 |
| `commands/specialized-packs/specialized-packs-result.ts`          | —                     | 33 / 34               |
| `commands/specialized-packs/specialized-packs-command.ts`         | 47 / 52               | 47 / 52               |
| CLI `src` files / effective / physical                            | 203 / 12,178 / 12,969 | 208 / 12,271 / 13,071 |

CLI functions above 80 lines went from 5 to 4. No new quality
exception was added. No context barrel was added.

### 34.2 Change summary

- Flag scanning, value validation, list normalization, and result
  construction are separate. First-party subcommands stay `list`,
  `detect`, `explain`, `compatibility`, and `checks`. External
  subcommands stay `preview` and `activate`.
- Empty argv still returns `{ json: false }`. Optional fields stay
  omitted when unset. Returned property order stays `json`, `root`,
  `packId`, `packIds`, `manifestFile`, `manifestJson`, `sourceJson`,
  `approvalFile`, `approvalJson`, `declaredPublisher`,
  `declaredLicense`.
- Duplicate `--json` is still rejected. Other value flags still keep
  last-value-wins. Missing-value checks still run before a later
  unknown token, and scan order still decides which error wins.
- `--pack-ids` still splits on commas, trims entries, drops empty
  entries, and keeps an empty array when the flag is present.
- Empty and single-dash values stay accepted. Exact error messages
  stay unchanged, including the caller usage prefix. Parser failures
  still reject from the CLI instead of mapping to exit 2.
- The shared parser still accepts external flags on first-party
  commands and still accepts both manifest flags. Command handlers
  still enforce manifest exclusivity, required source, publisher,
  license, root, and approval.
- Characterization tests lock defaults, property order, list
  normalization, last-value-wins, duplicate JSON rejection,
  precedence, exact errors, first-party commands, and external
  preview or activate input contracts.

### 34.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  first-party catalog work or external preview and activate.
- Preview still requires a manifest, source, publisher, and license.
  Activate still requires those inputs plus `--root` and an approval
  record. Dual manifest or approval flags still fail closed in the
  unchanged command handlers.
- A tampered approval digest still returns `denied` and does not
  write `.aif/extension-lock.json`. Preview still writes nothing.
- No permission, policy, public-contract, or authorization boundary
  change.
- Residual: parser failures still reject from `runCliEntry`. The
  shared parser still accepts unused external flags on first-party
  commands. Parse still accepts both `--manifest-file` and
  `--manifest-json`.

### 34.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- The parser does not read pack files, write files, or export data.
- Manifest, source, publisher, license, and approval values stay
  command-handler inputs. Approval `reviewerId` remains an existing
  approval-record field.
- No new personal-data field, collection, retention, or telemetry is
  introduced.

### 34.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed
and are not approved exceptions:

| Span | Function                     | File                                     |
| ---: | ---------------------------- | ---------------------------------------- |
|   89 | `parseEvidenceArguments`     | `commands/evidence/evidence-parse.ts`    |
|   86 | `runEvidenceImportOrAnalyze` | `commands/evidence/evidence-command.ts`  |
|   82 | `runInceptionCliCommand`     | `inception/inception-session-command.ts` |
|   81 | `runRankCommand`             | `commands/rank/rank-command.ts`          |

### 34.6 Validation on this C4.16 branch

Environment: Linux x86_64, Node v24.24.0, pnpm 10.12.4. Branch
`refactor/p4-cli-specialized-packs-parse`, based on `8f0f7eba`.
Characterization SHA `59f0cdbd8ade6197b6cf26e9e8b6cc822bbbf89d`.
Implementation SHA `4d236fecd79bbd10334c64fde2cb2ca406f63486`.
Evidence SHA `a500c2d76be80bef3b1eb7cb9a4327c61f27b3dc`.

| Check                                                                        | Result                                                                     |
| ---------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Specialized packs parser characterization                                    | PASS on the unmodified baseline, then unchanged after split                |
| Specialized pack, external activation, approval, CLI, security, architecture | PASS                                                                       |
| `pnpm deps:check`                                                            | PASS. 1 grandfathered cycle, 0 layer violations                            |
| Standard `pnpm verify`                                                       | PASS on `4d236fec` and `a500c2d7`: 578 files, 4460 tests passed, 3 skipped |
| `pnpm docs:build`                                                            | PASS on `4d236fec` and `a500c2d7`                                          |
| `git diff --check`                                                           | PASS on `4d236fec` and `a500c2d7`                                          |

### 34.7 What C4.16 does not do

C4.16 does not split the remaining 4 functions above 80 lines, start
C5, change CI policy, publish, or complete P4.

## 35. C4.17 evidence command decomposition evidence

C4.17 splits `parseEvidenceArguments` and
`runEvidenceImportOrAnalyze` in `packages/cli/src/commands/evidence/`.
It does not refactor other command families, start C5, change CI, or
complete P4. Baseline is `main`
`74fcb7c71999db79e23adb154aef0fdd359b4ab8`, the merge of PR #826.

Verify Main on that SHA succeeded for Ubuntu Node 22
([53224583412](https://github.com/vitala89/Intentloom/actions/runs/53224583412)),
Documentation
([53224583353](https://github.com/vitala89/Intentloom/actions/runs/53224583353)),
CodeQL
([53224583523](https://github.com/vitala89/Intentloom/actions/runs/53224583523)),
and Desktop Rust
([53224583454](https://github.com/vitala89/Intentloom/actions/runs/53224583454)).
Governance runs on pull requests, not on the merge commit. Automatic
Compatibility did not start and is not treated as passed.

### 35.1 Before and after metrics

The same physical-span scan used in section 2 remeasured the
implementation base. `parseEvidenceArguments` was 89 lines with
cyclomatic complexity 23, and `runEvidenceImportOrAnalyze` was 86
lines with complexity 6, both above the 80-line hard limit. After
the split, `parseEvidenceArguments` is 8 lines with complexity 1.
After the export-timing correction, `runEvidenceImportOrAnalyze` is
27 lines with complexity 5. Every new or changed evidence function
is within the 80-line hard limit.

| Function                      | Before span | After span | After complexity |
| ----------------------------- | ----------: | ---------: | ---------------: |
| `parseEvidenceArguments`      |          89 |          8 |                1 |
| `runEvidenceImportOrAnalyze`  |          86 |         27 |                5 |
| `runEvidenceCommand`          |          27 |         17 |                3 |
| `parseEvidenceSubcommand`     |           — |          8 |                2 |
| `createEvidenceParseState`    |           — |         11 |                1 |
| `scanEvidenceFlags`           |           — |         11 |                3 |
| `applyEvidenceJsonFlag`       |           — |          9 |                3 |
| `isEvidenceValueFlag`         |           — |         18 |                3 |
| `readEvidenceFlagValue`       |           — |         11 |                3 |
| `assignUniqueEvidenceValue`   |           — |          8 |                2 |
| `consumeEvidenceValueFlag`    |           — |         43 |                9 |
| `assembleEvidenceArguments`   |           — |         22 |                3 |
| `requireEvidenceExportFile`   |           — |          8 |                2 |
| `unreadableEvidenceExport`    |           — |         14 |                1 |
| `readEvidenceExportText`      |           — |          3 |                1 |
| `writeProviderEvidenceResult` |           — |         12 |                1 |
| `importEvidenceExport`        |           — |         10 |                1 |
| `runEvidenceFetch`            |           — |         11 |                1 |
| `runEvidenceAnalyze`          |           — |         39 |                1 |

| File                                            | Before                | After                 |
| ----------------------------------------------- | --------------------- | --------------------- |
| `commands/evidence/evidence-parse.ts`           | 97 / 103              | 16 / 18               |
| `commands/evidence/evidence-command.ts`         | 134 / 145             | 61 / 71               |
| `commands/evidence/evidence-parse-contracts.ts` | —                     | 41 / 46               |
| `commands/evidence/evidence-option-parse.ts`    | —                     | 90 / 95               |
| `commands/evidence/evidence-scan.ts`            | —                     | 16 / 17               |
| `commands/evidence/evidence-result.ts`          | —                     | 26 / 28               |
| `commands/evidence/evidence-contracts.ts`       | —                     | 5 / 6                 |
| `commands/evidence/evidence-export-read.ts`     | —                     | 29 / 32               |
| `commands/evidence/evidence-import-command.ts`  | —                     | 32 / 34               |
| `commands/evidence/evidence-fetch-command.ts`   | —                     | 18 / 19               |
| `commands/evidence/evidence-analyze-command.ts` | —                     | 51 / 52               |
| CLI `src` files / effective / physical          | 208 / 12,271 / 13,071 | 217 / 12,425 / 13,241 |

CLI functions above 80 lines went from 4 to 2. No new quality
exception was added. No context barrel was added.

### 35.2 Change summary

- Flag scanning, value validation, result construction, export
  reading, fetch, import, and analyze are separate. Subcommands stay
  `fetch`, `import`, and `analyze`.
- Default `root` stays `cwd()`, `json` stays false, and unset
  optional fields stay omitted. Returned property order stays
  `subcommand`, `provider`, `projectKey`, `root`, `json`, `file`,
  `caseId`, `token`.
- `--root` still keeps last-value-wins. Duplicate `--json`,
  `--provider`, `--project-key`, `--file`, `--case-id`, and `--token`
  are still rejected. Scan order still decides which parse error
  wins.
- Exact error messages stay unchanged, including
  `evidence <subcommand> requires --file and --project-key`. Parser
  and command failures still map to stderr and exit 2 through the
  existing try/catch boundary.
- Unreadable or malformed exports still become
  `export-file-unreadable` with trust
  `provider-supplied-unverified`. Import still exits 3. Analyze still
  continues with that invalid provider result.
- Export reading returns the file text. JSON parse, the unreadable
  fallback, provider import, and Git collection stay in the original
  order after that read. Parser and command failures still map
  through the existing try/catch boundary.
- `tests/cli-evidence-export-timing.characterization.test.ts` failed
  on the extra `readEvidenceExportPayload` helper and passed on
  `74fcb7c7` and the correction.
- Fetch still uses an explicit `--token` or environment credentials
  and still omits an empty token so environment credentials can
  apply. Characterization stubs `fetch` and does not make live
  provider requests.
- Characterization tests lock defaults, property order, duplicate
  handling, exact errors, JSON contracts, exit codes, fallback
  behavior, credential headers, token omission from output, and
  post-read import and Git timing for readable and unreadable
  exports.

### 35.3 Security review

`aif-security-review` of this behavior-preserving CLI split:

- Trust boundary: the parser still rejects malformed argv before
  fetch, import, or analyze. Provider results stay
  `provider-supplied-unverified`.
- Fetch still sends an explicit token or environment credential as a
  request header. Import and analyze still read the local `--file`
  path with `resolve()`. Unreadable and malformed exports still fail
  closed for import.
- Analyze still continues after an unreadable export, matching the
  characterized fallback. The timing correction still reads `--file`
  with `resolve()` and still treats unreadable or malformed exports
  as invalid. No permission, policy, public-contract, or
  authorization boundary change.
- Residual: `--file` is still not contained to `--root`. The parser
  still accepts unused flags on each subcommand. An empty `--token`
  still falls through to environment credentials.

### 35.4 Privacy review

`aif-privacy-review` of this behavior-preserving CLI split:

- Tokens remain command inputs and provider request headers. They
  are still omitted from stdout and stderr.
- Local export files are still read only when `--file` is present.
  Fetch characterization uses mocked responses.
- No new personal-data field, collection, retention, or telemetry is
  introduced.

### 35.5 Remaining C4 functions

These functions remain scheduled C4 work. They are not completed
and are not approved exceptions:

| Span | Function                 | File                                     |
| ---: | ------------------------ | ---------------------------------------- |
|   82 | `runInceptionCliCommand` | `inception/inception-session-command.ts` |
|   81 | `runRankCommand`         | `commands/rank/rank-command.ts`          |

### 35.6 Validation on this C4.17 branch

Environment: Darwin arm64, Node v22.23.2, pnpm 10.12.4. Branch
`refactor/p4-cli-evidence-decomposition`, based on `74fcb7c7`.
Characterization SHA `a1b21052a4dfaaf9be657057a6c791310b664b57`.
Implementation SHA `68e74a9a817270d3e84a9b899677e907491d7744`.
Evidence SHA `31778007e6f55529f13adbc280a863e38124997c`.
Validation SHA `1e24b3038446099f0a407b3c52d0d0da522050a0`.
PR SHA `c89cd07ec687059b169ab282629214831c219162`.
Correction SHA `4c7579a48fcb3d6146031db962ba5d721c3a9d7d`.
Pull request
[PR #827](https://github.com/vitala89/Intentloom/pull/827).

| Check                                                         | Result                                                                                                                                                |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Evidence parser and command characterization                  | PASS on the unmodified baseline, then unchanged after split and the timing correction                                                                 |
| Evidence export timing                                        | FAIL on `6a58a9e9` with the extra helper. PASS on `74fcb7c7` and `4c7579a4`                                                                           |
| Evidence, provider, Git analysis, CLI, security, architecture | PASS                                                                                                                                                  |
| `pnpm deps:check`                                             | PASS. 1 grandfathered cycle, 0 layer violations                                                                                                       |
| Standard `pnpm verify`                                        | PASS on `68e74a9a`, `31778007`, `1e24b303`, and `c89cd07e`: 583 files, 4481 tests, 3 skipped. Correction `4c7579a4`: 584 files, 4485 tests, 3 skipped |
| `pnpm docs:build`                                             | PASS on `68e74a9a`, `31778007`, `1e24b303`, `c89cd07e`, and `4c7579a4`                                                                                |
| `git diff --check`                                            | PASS on `68e74a9a`, `31778007`, `1e24b303`, `c89cd07e`, and `4c7579a4`                                                                                |

### 35.7 What C4.17 does not do

C4.17 does not split the remaining 2 functions above 80 lines, start
Inception, Rank, C5, change CI policy, publish, or complete P4.
