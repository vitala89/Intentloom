# P1K.11 Feature Planning Extraction — System Design

This Design First gate was section 26 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 26.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 26. P1K.11 Feature Planning Extraction — Design First gate

Status: **accepted 2026-11-29 13:31:01 Europe/Berlin**, before PR #649
merged. Parent design PR #627 remains the architectural roadmap. This
section records behavior verified on `main` at
`39ee6e847c3c0053710f9726519b1769b458bd80` (P1K.10 test-quality closure,
PR #648) and the extraction contract for slice P1K.11 only. The design
text did not accept itself. A pull request merge, green CI, or the parent
roadmap does not accept the matrix in section 26.17.

The Project Owner accepted all eleven section 26.17 rows at 2026-11-29
13:31:01 Europe/Berlin in
[PR #649 comment 7255868443](https://github.com/vitala89/Intentloom/pull/649#issuecomment-7255868443),
reviewing design HEAD `2efd8b8ef9c5bb5afde0d92ca800ceb07708bbff`. That
comment authorizes the design merge and says implementation needs a
separate authorization after successful main verification. PR #649 merged
at 2026-11-29 13:31:23 Europe/Berlin
(`c72168aacb806acca05270d4720d45d7586a1b4e`). The merge tree is identical
to that design HEAD. GitHub reviews on PR #649 were empty. This record
does not add or backdate a review.

Main verification of `c72168a` succeeded. Documentation run
[46262718191](https://github.com/vitala89/Intentloom/actions/runs/46262718191)
succeeded at 2026-11-29 13:32 Europe/Berlin. CodeQL run
[46262718240](https://github.com/vitala89/Intentloom/actions/runs/46262718240)
succeeded at 2026-11-29 13:33 Europe/Berlin. Compatibility run
[46262718209](https://github.com/vitala89/Intentloom/actions/runs/46262718209)
succeeded at 2026-11-29 13:39 Europe/Berlin. All six jobs succeeded,
including `windows-latest` Node 22 and Node 24. `pnpm test` succeeded on
both Windows jobs.

On 2026-11-29 13:46 Europe/Berlin the Project Owner separately authorized
P1K.11 implementation according to the approved section 26.17. That
statement is later than the design acceptance and the main verification.
It is not inferred from the design comment or the merge, and it is not
backdated. Stage A is commit
`081e22776fe2e0b15876afb61f8c2119de383032`, recorded before the production
move.

P1K.9 and P1K.10 process deviations stay historical facts in sections 24
and 25 and in `DUTY_WATCH.md`. This section does not repeat them and does
not treat them as approval of P1K.11.

### 26.1 Problem and scope

P1K.11 moves only `planFeature` from `packages/application/src/index.ts`
into `packages/application/src/feature-intent/plan-feature.ts`, then
re-exports that function from the public application barrel.

The move is behavior-preserving. The function stays a deterministic stub.
It keeps building one feature brief and one context pack, optionally
validating both, and returning one formatted JSON string.

| Item                                  | This slice                                                |
| ------------------------------------- | --------------------------------------------------------- |
| Responsibility                        | `planFeature` only                                        |
| Target                                | `packages/application/src/feature-intent/plan-feature.ts` |
| Public surface                        | direct re-export from `index.ts`                          |
| Error class                           | existing `ArtifactValidationFailure`                      |
| Compatibility tests already on `main` | `tests/cli-plan.test.ts`                                  |
| Estimated body removal                | about 66 effective lines                                  |
| Estimated glue                        | about 3 effective lines                                   |
| Estimated net barrel reduction        | about 63 effective lines                                  |
| Cyclic components                     | unchanged                                                 |

Out of this slice: `planPackUpdate`, Feature Intent workspace preparation,
W10 and W11 behavior, repository analysis, model execution, file
persistence, schema changes, CLI quirk fixes, package export changes, and
any Neutron, Daemon, or Desktop edit.

### 26.2 Verified signature and JSON contract

Verified from `packages/application/src/index.ts` lines 367–432 on
`39ee6e8`, and by executing that function. The temporary Vitest probe was
deleted before this design commit. It is not a repository test.

```ts
export async function planFeature(
  taskId: string,
  validator?: ArtifactValidator,
): Promise<string>;
```

The function is `async` and returns a `Promise`. The body has no `await`.
A thrown `Error` or `ArtifactValidationFailure` rejects that promise. The
success value is a string, not an object.

A falsy `taskId` throws `Error("task identifier is required")` before
either object is built and before any validator call. The guard is
`if (!taskId)`. This slice adds no trim, normalization, sanitization, or
extra validation.

Executed on Node v22.23.4:

| `taskId`            | Result                                                                |
| ------------------- | --------------------------------------------------------------------- |
| `""`                | throws `Error("task identifier is required")`                         |
| runtime `undefined` | same error; the guard is falsy, the type remains `string`             |
| runtime `null`      | same error                                                            |
| `" "`               | resolves; `id` and `title` are one space; path `plans/ -context.json` |
| `"\t"`              | resolves; the tab character is copied through                         |
| `"\n"`              | resolves; the newline is copied through                               |
| `"0"`               | resolves; the identifier is the character zero                        |
| `"a/b"`             | resolves; path `plans/a/b-context.json`                               |
| `"../x"`            | resolves; path `plans/../x-context.json`                              |
| `"say \"hi\""`      | resolves; the quote characters stay in the identifier                 |
| `"  spaced  "`      | resolves; leading and trailing spaces stay                            |

The returned document has two keys, in this order: `featureBrief`, then
`contextPack`. Serialization is `JSON.stringify({ featureBrief, contextPack }, null, 2)`.
The string has no trailing newline. For `task-1` its length is 1210
characters. `plan-command.ts` writes that string to stdout without adding
a newline.

Feature brief fields, in literal order. `taskId` means the argument
unchanged:

| Field                    | Value                                                         |
| ------------------------ | ------------------------------------------------------------- |
| `schemaVersion`          | `"1"`                                                         |
| `id`                     | `taskId`                                                      |
| `title`                  | `taskId`                                                      |
| `status`                 | `"draft"`                                                     |
| `priority`               | `"medium"`                                                    |
| `effort`                 | `"m"`                                                         |
| `risk`                   | `"medium"`                                                    |
| `impact`                 | `"To be assessed"`                                            |
| `ownerMode`              | `"unassigned"`                                                |
| `problem`                | `"To be defined"`                                             |
| `userValue`              | `"To be defined"`                                             |
| `goal`                   | `"Create an approved bounded implementation brief"`           |
| `scope`                  | `[]`                                                          |
| `outOfScope`             | `[]`                                                          |
| `acceptanceCriteria`     | `["Acceptance criteria must be completed before approval"]`   |
| `architectureBoundaries` | `[]`                                                          |
| `reuseCandidates`        | `[]`                                                          |
| `contextPack`            | `plans/${taskId}-context.json`                                |
| `allowedFiles`           | `[]`                                                          |
| `forbiddenFiles`         | `[]`                                                          |
| `edgeCases`              | `[]`                                                          |
| `verification`           | `["Define proportionate verification before implementation"]` |
| `liveVerification`       | `false`                                                       |
| `technicalDebtDecision`  | `"none"`                                                      |
| `stopCondition`          | `"Stop before implementation until the brief is approved"`    |

Context pack fields, in literal order:

| Field                 | Value       |
| --------------------- | ----------- |
| `schemaVersion`       | `"1"`       |
| `taskId`              | `taskId`    |
| `mustRead`            | `[]`        |
| `readIfNeeded`        | `[]`        |
| `excluded`            | `[]`        |
| `forbiddenToChange`   | `[]`        |
| `relevantSourceAreas` | `[]`        |
| `contextMode`         | `"minimal"` |
| `expansionReasons`    | `[]`        |
| `fileBudget`          | `20`        |

`fileBudget` is the number 20. `liveVerification` is boolean false. Empty
arrays stay empty. The two singleton string arrays stay those exact
sentences. No repository inspection, model call, file read, or file write
occurs inside the function. The `plans/...` strings are document metadata.

Exact serialized string for `planFeature("task-1")`. The fence is `text`,
the same convention `docs/designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md`
uses for an exact body. A `json` fence is reformatted by Prettier: the
singleton `verification` array collapses onto one line, and that form is
1198 characters. `JSON.stringify(value, null, 2)` is 1210 characters and
has no trailing newline. The text below is that 1210-character string.
Stage A compares it with strict string equality to an expected value built
independently of the returned string.

```text
{
  "featureBrief": {
    "schemaVersion": "1",
    "id": "task-1",
    "title": "task-1",
    "status": "draft",
    "priority": "medium",
    "effort": "m",
    "risk": "medium",
    "impact": "To be assessed",
    "ownerMode": "unassigned",
    "problem": "To be defined",
    "userValue": "To be defined",
    "goal": "Create an approved bounded implementation brief",
    "scope": [],
    "outOfScope": [],
    "acceptanceCriteria": [
      "Acceptance criteria must be completed before approval"
    ],
    "architectureBoundaries": [],
    "reuseCandidates": [],
    "contextPack": "plans/task-1-context.json",
    "allowedFiles": [],
    "forbiddenFiles": [],
    "edgeCases": [],
    "verification": [
      "Define proportionate verification before implementation"
    ],
    "liveVerification": false,
    "technicalDebtDecision": "none",
    "stopCondition": "Stop before implementation until the brief is approved"
  },
  "contextPack": {
    "schemaVersion": "1",
    "taskId": "task-1",
    "mustRead": [],
    "readIfNeeded": [],
    "excluded": [],
    "forbiddenToChange": [],
    "relevantSourceAreas": [],
    "contextMode": "minimal",
    "expansionReasons": [],
    "fileBudget": 20
  }
}
```

### 26.3 Validator behavior and error contract

`ArtifactValidator` is an optional caller-supplied dependency. The barrel
imports it as a type from `@intentloom/validator` and does not re-export
that type. `packages/validator/src/index.ts` defines:

```ts
export interface ArtifactValidator {
  validate(input: ArtifactValidationInput): ArtifactValidationResult;
}
```

`validate` is synchronous. `planFeature` does not await it. A returned
promise would be an ordinary object whose `status` is not `"invalid"`.
This slice keeps that call shape.

`ArtifactValidationResult.status` is `"valid"` or `"invalid"`. The result
also carries `artifactType`, `schemaId`, `schemaVersion`, `documentPath`,
`structuralErrors`, `semanticErrors`, `warnings`, and an optional
`document`. `planFeature` reads only `status`.

When `validator` is truthy, the function evaluates this array from left
to right:

1. `artifactType: "feature-brief"`, `documentPath: plans/${taskId}.json`,
   `format: "json"`, `source: JSON.stringify(featureBrief)`.
2. `artifactType: "context-pack"`,
   `documentPath: plans/${taskId}-context.json`, `format: "json"`,
   `source: JSON.stringify(contextPack)`.

Each `source` is the compact JSON of that artifact alone. It is not the
pretty combined document. For `task-1` the probe recorded those two
argument objects and no other fields (`skillPolicy` and `semanticContext`
are absent).

Both results are collected before `results.filter((result) => result.status === "invalid")`,
unless a `validate` call throws. Only `"invalid"` enters the failure
array. A `"valid"` result is dropped even if `warnings` is non-empty.
Any non-empty invalid array throws `new ArtifactValidationFailure(invalid)`.
The filtered array keeps original order and object identity.

`packages/application/src/artifact-validation-failure.ts` is the only
error class:

```ts
export class ArtifactValidationFailure extends Error {
  constructor(readonly results: readonly ArtifactValidationResult[]) {
    super("project artifact validation failed");
  }
}
```

The public barrel export and this class are the same function identity
today (`tests/project-lifecycle-p1i2.test.ts`, and the same comparison in
the deleted probe). This slice creates no second error class. The barrel
keeps exposing that class.

A throw from `validate` propagates unchanged. It does not become
`ArtifactValidationFailure`. If the feature-brief call throws, the
context-pack call is not reached, because the array element is never
evaluated. If the context-pack call throws, the feature-brief call has
already returned and that result is discarded with the unfinished array.
The probe rejected with the same `Error` object in both throw cases, and
the second-throw case observed both artifact types before the rejection.

With no validator, the `if (validator)` branch is skipped. Zero
`validate` calls. The function still returns the pretty JSON string.

### 26.4 Proposed module ownership

Target file: `packages/application/src/feature-intent/plan-feature.ts`.

Leaf imports, and no others:

- `import type { ArtifactValidator } from "@intentloom/validator"`
- `import { ArtifactValidationFailure } from "../artifact-validation-failure.js"`

The leaf does not import `../index.js` or `@intentloom/application`.

The barrel exposes a direct re-export:

```ts
export { planFeature } from "./feature-intent/plan-feature.js";
```

No forwarding wrapper. Source audit found no composition that wraps
`planFeature` before the CLI calls it.

Import cleanup on `index.ts`, and nothing else:

- Delete `import type { ArtifactValidator } from "@intentloom/validator"`.
  On `39ee6e8` that import is used only by the `planFeature` signature.
- After the move, the local `ArtifactValidationFailure` binding is unused.
  Replace the value import on line 29 and `export { ArtifactValidationFailure }`
  on line 254 with one direct re-export:
  `export { ArtifactValidationFailure } from "./artifact-validation-failure.js"`.
  That preserves the class identity tests compare with `toBe`.

Do not add a `package.json` export. `@intentloom/application` keeps
`"."` as `./src/index.ts` for this symbol. Do not add
`feature-intent/index.ts` or any other directory barrel. Do not add
`planFeature` to `feature-intent-w10.ts`.

`CODE_QUALITY_STANDARDS.md` prefers functions at or below 40 lines and
sets a hard limit of 80. `measureProductionSource` on the current
function text reports 66 effective lines and 66 physical lines, with no
blank or comment lines. The length is the two object literals. Complexity
is the falsy guard, the validator guard, and the invalid-length guard.
The function has two parameters. Splitting the literals would be a
refactor of the stub. This slice moves the function intact and does not
edit `quality-exceptions.json`. The new file is the function plus two
import lines, under the 250-line preferred file budget.

### 26.5 Existing Feature Intent boundary

`packages/application/src/feature-intent/` already holds a separate
planning flow. `feature-intent-w10.ts` star-exports create, scope, impact,
plan, workspace, view model, CLI view, and fixtures. `foundation-flow.ts`
star-exports `feature-intent-w10.ts`. That chain is how the richer Feature
Intent API reaches the barrel. It does not call `planFeature`.

Three responsibilities stay separate:

| Flow                           | What it does today                                                                                                                                                                                                                                     | P1K.11                  |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------- |
| Legacy stub                    | `planFeature` builds fixed draft JSON and optionally validates it                                                                                                                                                                                      | move this function only |
| Feature Intent plan            | `prepareImplementationAlternatives` and `prepareImplementationPlan` in `feature-intent-plan.ts` turn a `FeatureIntent` into alternatives and a plan whose `executionGate` is `"w11-blocked"`, `reviewRequired` is true, and `mutationAllowed` is false | leave in place          |
| Workspace review and execution | `prepareFeatureIntentWorkspace` reads a project root, resolves scope, analyzes impact, and returns a read-only workspace overview                                                                                                                      | leave in place          |

Workspace preparation takes a filesystem and a root. The stub takes a
task identifier and an optional validator. Merging them would couple a
deterministic draft to repository analysis. This slice does not do that,
and it does not introduce W10 execution, W11 execution, AI planning, or
autonomous implementation.

Desktop and Daemon do not import `planFeature`. Their Feature Intent
modules, where those exist, are not evidence of a `planFeature` consumer.

### 26.6 Consumer audit

Repository search for `planFeature` on `39ee6e8`:

| Location                               | Kind          | What it does                                                                                                   |
| -------------------------------------- | ------------- | -------------------------------------------------------------------------------------------------------------- |
| `packages/application/src/index.ts`    | definition    | the function this slice moves                                                                                  |
| `packages/cli/src/plan-command.ts`     | source import | `import { planFeature } from "@intentloom/application"`; calls it after argument parsing and catalog bootstrap |
| `packages/cli/src/update-command.ts`   | source import | same package import; calls it only on the bare-update fallthrough                                              |
| `packages/cli/src/command.ts`          | CLI dispatch  | `plan` calls `runPlanCommand`; `update` calls `runUpdateCommand`; the outer `catch` maps errors to exit codes  |
| `tests/cli-plan.test.ts`               | CLI test      | plan success, errors, parser precedence, catalog failure, `--json`, read-only project, and bare `update`       |
| `tests/cli-update.test.ts`             | CLI test      | bare `update` fallthrough                                                                                      |
| `tests/cli-init.test.ts`               | CLI test      | bare `update` fallthrough                                                                                      |
| `tests/cli-sync.test.ts`               | CLI test      | bare `update` fallthrough                                                                                      |
| `tests/project-lifecycle-p1i2.test.ts` | direct call   | class identity and both-invalid `results: [invalid, invalid]`                                                  |

Documentation mentions in `DUTY_WATCH.md`, `PROJECT_STATE.md`,
`docs/architecture/PACKAGES_STABILIZATION_PLAN.md`,
`docs/archive/roadmap/CLI_COMMAND_TS_DECOMPOSITION.md`, and earlier design
documents are references, not runtime callers.

No import exists under `apps/`, `packages/daemon/`, or
`packages/application/src/neutron/`.

### 26.7 CLI compatibility

`runPlanCommand` order:

1. `parsePlanArguments`. A `CliUsageError` throws here, before catalog
   bootstrap and before `planFeature`.
2. `createCliArtifactValidator(catalogRoot)`. A broken catalog throws
   `SchemaCatalogError` here. `planFeature` is not called.
3. `planFeature(parsed.values.get("--task") ?? "", validator)`.
4. stdout is the returned string, or `JSON.stringify(result, null, 2)`
   when `--json` is set. The command returns 0.

`runCli` maps `SchemaCatalogError` and `ArtifactValidationFailure` to
exit 3. Other `Error` values, including the missing-task error and
parser errors, print `error.message` and return 2. `runPlanCommand`
itself returns only 0. Exits 2 and 3 come from that outer catch.

Preserved plan behavior, already covered by `tests/cli-plan.test.ts`:

| Case                                                                                                                | Exit | Output                                                                                               |
| ------------------------------------------------------------------------------------------------------------------- | ---- | ---------------------------------------------------------------------------------------------------- |
| `plan --task <nonempty>`                                                                                            | 0    | pretty JSON document with `featureBrief` and `contextPack`                                           |
| `plan` with no `--task`                                                                                             | 2    | stderr `task identifier is required`                                                                 |
| `plan --task ""`                                                                                                    | 2    | same stderr message                                                                                  |
| positional path, unknown option, missing option value, `--force`, `--cache`, adoption mappings, paired daemon flags | 2    | the existing parser message; catalog text is absent                                                  |
| unknown option against a broken catalog                                                                             | 2    | parser message wins; schema-catalog text is absent                                                   |
| valid parse against a broken catalog                                                                                | 3    | stderr contains `Intentloom schema catalog validation failed`                                        |
| that catalog failure with `--json`                                                                                  | 3    | stderr JSON has `status`, `errorCode`, and `schemaFile`                                              |
| `--strict` or `--profile <value>` with `--task`                                                                     | 0    | flags are parsed and ignored by `planFeature`                                                        |
| `--root` with `--task`                                                                                              | 0    | root does not change the JSON; `planFeature` never receives it                                       |
| `--json`                                                                                                            | 0    | stdout is a JSON encoding of the string payload; `JSON.parse(stdout)` equals the plain stdout string |
| project files present                                                                                               | 0    | `planFeature` and `runPlanCommand` do not write them                                                 |

`runPlanCommand` does not take a filesystem. The memory filesystem in
the plan tests is unused by this command. Catalog bootstrap reads the
catalog directory with Node `readdir`.

`runUpdateCommand` reaches `planFeature` only when `--plan` and `--apply`
are both absent. Order on that path:

1. `parseUpdateArguments`. Parser errors throw first. A positional token
   becomes `--root` when `--root` is not already set. That parser rule
   stays. `plan` rejects a positional token instead.
2. `createCliArtifactValidator`.
3. `loadInvalidProjectMetadata("update", ...)`. `readsProjectMetadata`
   is true only for `sync`, `adopt`, and `diff`, so this call returns
   `[]` without reading the project.
4. `buildProjectMutationOptions` for command `"update"`. Because the
   command does not read project metadata, this call does not read or
   write project files. The returned options object is discarded.
5. `planFeature(parsed.values.get("--task") ?? "", validator)`.
6. The same `--json` string encoding as plan. A string result selects
   exit 0 through `typeof result === "string"`.

Bare `update` therefore still calls `planFeature("")` after those
metadata helpers, prints `task identifier is required`, and exits 2.
`tests/cli-plan.test.ts`, `tests/cli-update.test.ts`,
`tests/cli-init.test.ts`, and `tests/cli-sync.test.ts` lock that
fallthrough. `--plan` and `--apply` return before `planFeature`. This
slice does not remove the fallthrough and does not fix the `--json`
double encoding. Both are compatibility contracts.

### 26.8 Dependency direction

```mermaid
flowchart TB
  command["CLI command.ts"]
  planCli["CLI plan-command.ts"]
  updateCli["CLI update-command.ts"]
  barrel["application index.ts"]
  leaf["feature-intent/plan-feature.ts"]
  failure["artifact-validation-failure.ts"]
  validator["@intentloom/validator ArtifactValidator"]
  inception["inception-flow.ts"]
  foundation["foundation-flow.ts"]
  w10["feature-intent-w10.ts"]
  intentPlan["feature-intent-plan.ts"]

  command -->|"source import and runtime dispatch"| planCli
  command -->|"source import and runtime dispatch"| updateCli
  planCli -->|"source import and runtime call"| barrel
  updateCli -->|"source import and runtime call"| barrel
  barrel -->|"direct re-export, no wrapper call"| leaf
  leaf -->|"source import"| failure
  leaf -.->|"type-only import"| validator
  barrel -->|"export star"| inception
  inception -->|"export star"| foundation
  foundation -->|"export star"| w10
  w10 -->|"export star"| intentPlan
```

Source: `feature-planning-dependencies.mmd`.

This is a scoped module view. It shows the `planFeature` consumers and the
existing public Feature Intent re-export chain. It is not every export from
`inception-flow.ts` or `foundation-flow.ts`.

Edge labels name the relationship. `command.ts` source-imports
`plan-command.ts` and `update-command.ts` and calls them at runtime. Those
commands source-import `planFeature` from the barrel and call it at runtime.
The barrel line into `plan-feature.ts` is a direct re-export, not a wrapper
call. The leaf source-imports `ArtifactValidationFailure`. The dotted edge is
a type-only import. The `export star` edges are the current public path:
`index.ts` to `inception-flow.ts` to `foundation-flow.ts` to
`feature-intent-w10.ts` to `feature-intent-plan.ts`. `planFeature` is not on
that path, and this slice does not add it there.

### 26.9 Sequence

```mermaid
sequenceDiagram
  participant Caller
  participant Plan as planFeature
  participant Validator as ArtifactValidator

  Caller->>Plan: planFeature taskId and optional validator
  alt taskId is falsy
    Plan-->>Caller: rejected Promise, Error task identifier is required
  else taskId is nonempty
    Plan->>Plan: create featureBrief and contextPack
    alt validator is absent
      Plan-->>Caller: resolved Promise, formatted JSON string
    else validator is present
      Plan->>Validator: validate feature-brief compact JSON
      alt feature-brief validate throws
        Validator-->>Plan: throw original exception
        Note over Plan: context-pack validate is not called
        Plan-->>Caller: rejected Promise, same exception
      else feature-brief result returned
        Validator-->>Plan: feature-brief result
        Plan->>Validator: validate context-pack compact JSON
        alt context-pack validate throws
          Validator-->>Plan: throw original exception
          Note over Plan: no ArtifactValidationFailure
          Plan-->>Caller: rejected Promise, same exception
        else context-pack result returned
          Validator-->>Plan: context-pack result
          Plan->>Plan: collect both results, then keep status invalid
          alt any collected status is invalid
            Plan->>Plan: construct ArtifactValidationFailure
            Plan-->>Caller: rejected Promise with that error
          else no invalid status
            Plan-->>Caller: resolved Promise, formatted JSON string
          end
        end
      end
    end
  end
```

Source: `feature-planning-validation-sequence.mmd`.

`validate` returns its result to `planFeature`, or throws to `planFeature`.
`planFeature` rejects its `Promise` with that same exception. A throw from
the feature-brief call does not call context-pack validation. A throw from
the context-pack call happens after the feature-brief call has returned.
That path does not construct `ArtifactValidationFailure`. When both calls
return, `planFeature` collects both results and then filters
`status === "invalid"`. It constructs `ArtifactValidationFailure` with the
invalid results and rejects with that error. The error class does not throw
on its own. A successful call resolves with the formatted JSON string.

Mermaid is enough for this scoped dependency view and this sequence.
Excalidraw and draw.io are not required: the diagrams are labeled graphs of
existing modules and one call order, and a freehand canvas would not add a
reviewable fact. Each fence in this section is the same text as its `.mmd`
source. This repository's documentation build does not render Mermaid, so
source equality is not a rendering check.

### 26.10 Error and failure matrix

Executed or read from the current control flow on `39ee6e8`. "Later"
means the next step inside `planFeature` or, for the CLI rows, the call
to `planFeature`.

| Case                                                             | Order                                                                     | Result                                                                               | Later steps                                                          |
| ---------------------------------------------------------------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| Empty `taskId` `""`                                              | guard throws immediately                                                  | `Error("task identifier is required")`                                               | objects and `validate` are not reached                               |
| Nonempty `taskId`, no validator                                  | objects, then return                                                      | pretty JSON `Promise`                                                                | no `validate`                                                        |
| Whitespace-only `" "`, tab, or newline                           | treated as nonempty                                                       | pretty JSON with the raw character in `id`, `title`, `taskId`, and both path strings | no trim                                                              |
| Unusual ids `"0"`, `"a/b"`, `"../x"`, quotes, surrounding spaces | same nonempty path                                                        | characters copied into fields and path strings                                       | no sanitization                                                      |
| No validator argument                                            | `if (validator)` is false                                                 | pretty JSON                                                                          | zero `validate` calls                                                |
| Both results `status: "valid"`                                   | feature-brief, then context-pack                                          | pretty JSON                                                                          | both calls happen; filter keeps nothing                              |
| First invalid, second valid                                      | both calls, then filter                                                   | `ArtifactValidationFailure` whose `results` is `[first]` and `results[0] === first`  | second call still happens                                            |
| First valid, second invalid                                      | both calls, then filter                                                   | `results` is `[second]` with that object identity                                    | failure is thrown after both calls                                   |
| Both invalid                                                     | both calls, then filter                                                   | `results` is `[first, second]` with both identities                                  | same objects and order; message `project artifact validation failed` |
| First `validate` throws                                          | feature-brief call throws                                                 | the same thrown object                                                               | context-pack is not called; no `ArtifactValidationFailure`           |
| Second `validate` throws                                         | feature-brief returns, context-pack throws                                | the same thrown object                                                               | no `ArtifactValidationFailure`; the first result is discarded        |
| CLI catalog bootstrap failure                                    | parser succeeds, `createCliArtifactValidator` throws `SchemaCatalogError` | exit 3 and the existing catalog stderr                                               | `planFeature` is not called                                          |
| CLI `--json`                                                     | `planFeature` returns a string                                            | exit 0; stdout is `JSON.stringify` of that string                                    | the string is encoded again; this stays                              |

### 26.11 Architecture metrics and cycles

`measureProductionSource` on `39ee6e8`:

| File                                                         | Effective | Physical |
| ------------------------------------------------------------ | --------- | -------- |
| `packages/application/src/index.ts`                          | 742       | 777      |
| `packages/application/src/project-lifecycle/project-root.ts` | 64        | 69       |
| `planFeature` lines 367–432                                  | 66        | 66       |

`project-root.ts` is the P1K.10 leaf. P1K.11 does not edit it. The
parent inventory's old range 426–491 is the pre-extraction line range.
Section 3.3 now records 367–432. The 66 / 66 counts are unchanged.

Parent roadmap forecast, still a forecast:

| Quantity             | Figure                           |
| -------------------- | -------------------------------- |
| Body lines removed   | about 66 effective               |
| Re-export glue       | about 3 effective                |
| Net barrel reduction | about 63 effective               |
| Forecast `index.ts`  | about 679 effective (`742 - 63`) |

Section 15's running cell of 655 assumed a post-P1K.10 barrel near 718.
The measured barrel is 742, so 679 is the forecast from this baseline.
Deleting the unused type import, or collapsing the error-class
import-plus-export into one re-export line, can move the result by a
line or two inside that "about". The implementation remeasures. This
design does not claim 679 as an observed size. Physical lines start at
777; the same net is about 714 physical lines, also a forecast.

Observed with `measureProductionSource` after the move: `index.ts` is
675 effective lines and 710 physical lines. The leaf
`feature-intent/plan-feature.ts` is 68 effective lines and 69 physical
lines. `planFeature` remains 66 effective lines and 66 physical lines.
That is 67 effective lines below the 742 baseline. The forecast of about
679 counted about 3 lines of glue against a 66-line removal. The move
also deletes the unused `ArtifactValidator` type import and replaces the
value import plus separate export of `ArtifactValidationFailure` with one
direct re-export, which accounts for the further reduction. The 66-line
function exceeds the preferred 40-line budget and stays within the hard
80-line limit. It is not split, and `quality-exceptions.json` is not
edited.

`applicationCycles` on `39ee6e8` returned the same components as section
8.1:

| Graph               | Sizes        | Members                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------------- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Import-only         | `[3]`        | `neutron/mutation/apply/neutron-mutation-apply-durable-record.ts`, `neutron/mutation/apply/neutron-mutation-apply-store.ts`, `neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts`                                                                                                                                                                                                 |
| Re-export-inclusive | `[4, 27, 3]` | size 4: `apply-extension-update.ts`, `discover-and-apply-extension-update.ts`, `extension-update-files.ts`, `propose-and-apply-extension-adoption.ts`. Size 27: the `index.ts` component named in section 8.1, including `approved-apply-engine.ts`, `foundation-flow.ts`, `inception-flow.ts`, the harness files, the engineering-quality files, and the existing-project files. Size 3: the same Neutron trio |

No feature-intent file is in those components. `artifact-validation-failure.ts`
is outside them. The new leaf must stay outside all of them. Expected
topology after the move: the same sizes and the same members. The new
edges are barrel re-export to the leaf, and leaf value import to
`artifact-validation-failure.ts`. Neither edge loops back to `index.ts`.

These structure tests locked the barrel at 742 effective and 777 physical
lines before this extraction. The implementation updates those locks to
the measured 675 effective and 710 physical lines. It does not change
their other assertions:

- `tests/bounded-project-context-p1k6-structure.test.ts`
- `tests/generated-file-transaction-p1i1-structure.test.ts`
- `tests/legacy-subagent-task-record-p1j-structure.test.ts`
- `tests/profile-store-p1k1-structure.test.ts`
- `tests/project-adoption-p1i3-structure.test.ts`
- `tests/project-lifecycle-p1i2-structure.test.ts`
- `tests/project-root-p1k10-structure.test.ts`
- `tests/role-delegation-p1k2-structure.test.ts`
- `tests/security-adapter-p1k7-structure.test.ts`
- `tests/security-audit-structure-p1h6.test.ts`
- `tests/semantic-ranking-p1k5-structure.test.ts`
- `tests/task-checkpoint-store-p1k4-structure.test.ts`
- `tests/task-session-summary-store-p1k3-structure.test.ts`
- `tests/workspace-conversation-p1k8-structure.test.ts`
- `tests/workspace-read-model-p1h7-structure.test.ts`

### 26.12 Security and trust boundaries

The task identifier is copied into feature-brief `id` and `title`,
context-pack `taskId`, the brief's `contextPack` string, and the two
`documentPath` strings passed to `validate`. The current function does
not open or write those paths.

Keeping that behavior is not a claim that an arbitrary task identifier
is safe for a future writer of `plans/${taskId}.json`. Path segments,
`..`, quotes, and whitespace already pass through. A later persistence
slice needs its own path policy. This slice adds no sanitizer, no
authorization check, and no new trust boundary.

Technical-debt candidate, separate from P1K.11: if a future command
persists those generated paths, it must decide how untrusted task
identifiers are confined. That decision is not part of this extraction.

Accessibility: **NOT APPLICABLE**. No user interface change.
AI evaluation: **NOT APPLICABLE**. No model behavior.
Product discovery: **NOT APPLICABLE**. No new product capability.

### 26.13 Alternatives, planning, and RAID

| Alternative                                                       | Decision                                                                                                                                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Leave `planFeature` in `index.ts`                                 | Rejected by the parent roadmap. The barrel stays 66 effective lines larger and still owns a stub                                                                                                  |
| Move it to `feature-intent/plan-feature.ts` and re-export it      | Selected proposal. One leaf, no new port, public identity preserved                                                                                                                               |
| Merge it into `feature-intent-plan.ts` or `feature-intent-w10.ts` | Rejected. That file prepares Feature Intent alternatives and a W11-blocked plan. The stub is a different contract. A star export through `foundation-flow.ts` would also mix the two public paths |
| Add a planning service or port                                    | Rejected. The parent roadmap asks for a leaf without a new abstraction, and the function has no second implementation                                                                             |

The selected row was **PROPOSED** until section 26.17 was accepted on
2026-11-29 13:31:01 Europe/Berlin.

**SWOT:** Strengths — one function, one leaf, existing CLI tests, and a
direct re-export. Weaknesses — the function is a 66-line stub over the
preferred 40-line budget, and the task identifier is copied into
path-shaped strings. Opportunities — Stage A can lock the JSON and
validator contract before the file move. Threats — a wrapper that breaks
function or error-class identity, a star export that merges this stub
into Feature Intent workspace planning, or a leaf import of the barrel
that joins the size-27 component.

**RACI:** Responsible — the design author of this section. Accountable —
the Project Owner, for section 26.17. Consulted — the independent design
reviewer. Informed — the next watch, which does not implement until the
owner authorizes that separate task.

**RAID:**

- Risk — behavior drift while moving the function. Mitigation — Stage A
  on the original implementation, then the move, then Stage B. The
  implementation keeps the Stage A assertions.
- Risk — the leaf imports `index.ts` and enters the size-27 component.
  Mitigation — Stage B forbids `../index.js` and `@intentloom/application`
  from the leaf, and compares `applicationCycles` to section 8.1.
- Risk — a design merge is treated as owner acceptance. Mitigation —
  section 26.17 stayed **PROPOSED** until the dated Project Owner
  statement at 2026-11-29 13:31:01 Europe/Berlin. Implementation waited
  for the separate 13:46 Europe/Berlin authorization.
- Assumption — `if (!taskId)` and synchronous `validate` remain the
  contract. Empty, whitespace, and unusual identifiers stay as section
  26.2 records them.
- Assumption — CLI `--json` double encoding and bare `update`
  fallthrough stay, including the metadata helpers that return without
  project I/O for command `"update"`.
- Issue — generated `plans/${taskId}` strings are not a filesystem
  policy. Recorded in section 26.12. No fix in this slice.
- Dependency — P1K.10 implementation is on `main` at `fecace86`. P1K.10
  test-quality closure is on `main` at `39ee6e8`. P1K.11 implementation
  waited for owner acceptance of this section and a separate
  authorization. Both are recorded above.
- Dependency — `ArtifactValidationFailure` remains the class in
  `artifact-validation-failure.ts`. CLI `instanceof` checks use the
  barrel export of that same class.

**Implementation sequence, after acceptance:**

1. This Design PR.
2. Independent design review.
3. Explicit Project Owner acceptance of section 26.17.
4. Owner merges the Design PR.
5. Main verification of that merge.
6. Separate implementation authorization.
7. Stage A characterization tests, committed on their own, against the
   original `index.ts` function.
8. Production extraction.
9. Stage B structure tests, and updates to the barrel-size locks listed
   in section 26.11.
10. Independent implementation review.
11. Owner merge.

**Testing strategy:** section 26.14. This Design PR adds no test.

**Security assessment:** section 26.12. No new authorization mechanism.

**Design-stage estimates** for this Design First task. They are planning
figures, not observed durations for this watch or for a future
implementation.

| Measure                   | Estimate      |
| ------------------------- | ------------- |
| Human active effort       | 5–10 minutes  |
| AI agent execution effort | 30–60 minutes |
| Calendar duration         | 1–2 hours     |

### 26.14 Two-stage test plan

This Design PR does not add tests.

Existing tests that must stay green, unchanged in assertion strength:

- `tests/cli-plan.test.ts`
- `tests/cli-update.test.ts`
- `tests/cli-init.test.ts`
- `tests/cli-sync.test.ts`
- `tests/project-lifecycle-p1i2.test.ts`

#### Stage A — characterization before extraction

File: `tests/plan-feature-p1k11-characterization.test.ts`.

Commit this file and run it against the original `planFeature` in
`index.ts` before any production move. Use a test double that implements
`ArtifactValidator`. Do not add a production injection hook. Keep the
real catalog validator on the existing CLI tests; do not replace those
with the double.

Cover:

- The public signature remains callable as `(taskId, validator?)` and
  the resolved success value is a string.
- Build the expected feature brief and context pack in the test, apart
  from the returned string. Assert every default in section 26.2, key
  order, and the exact serialized string, including indentation and the
  absence of a trailing newline. For `task-1`, that string is the
  1210-character `text` block in section 26.2. Do not parse the output
  and compare it with itself.
- Identifier interpolation, including whitespace, `"0"`, a slash, `..`,
  quotes, and surrounding spaces.
- `""` rejects with `Error("task identifier is required")` and the
  validator double is not called.
- Call `planFeature` with no validator and no project filesystem. The
  JSON still returns. That assertion is about `planFeature` itself. A
  caller-supplied validator may perform its own I/O; the test double
  used here must not, and the no-validator call must not touch a project
  directory. Returned paths exist only as strings in the JSON.
- Successful validation: exactly two `validate` calls, feature-brief
  then context-pack. Each captured argument is strictly equal to an
  expected object that owns only `artifactType`, `documentPath`,
  `format`, and `source`. `skillPolicy` and `semanticContext` are absent.
  `source` equals the compact `JSON.stringify` of that artifact.
- First invalid, second invalid, and both invalid: exactly two calls in
  each case. Use a distinct result object for each call. Assert
  `ArtifactValidationFailure`, the barrel class identity, message
  `project artifact validation failed`, and `results` holding those
  original objects in order (`results[0] === first`, and
  `results[1] === second` when both are invalid).
- A `"valid"` result with a nonempty `warnings` array does not reject.
- Use two distinct thrown errors. The rejection is that same object
  (`rejects.toBe`). A throw from the first call performs no second call.
  A throw from the second call performs exactly two calls. When the
  first result is invalid and the second call throws, the rejection is
  the original second-call exception and is not an
  `ArtifactValidationFailure`.

#### Stage B — architecture after extraction

File: `tests/plan-feature-p1k11-structure.test.ts`.

Run after the production move. Keep every Stage A assertion. Verify:

- One implementation, in `feature-intent/plan-feature.ts`.
- `index.ts` re-exports it directly. `index.ts` no longer contains
  `function planFeature`.
- The barrel function and the leaf function are the same reference.
- The TypeScript signature stays compatible with section 26.2.
- `ArtifactValidationFailure` from the barrel and from
  `artifact-validation-failure.ts` are the same reference.
- The leaf source does not import `../index.js` or
  `@intentloom/application`.
- The leaf's relative imports are only
  `../artifact-validation-failure.js`.
- `packages/application/package.json` gains no export.
- `feature-intent/` gains no `index.ts`, and `feature-intent-w10.ts`
  does not export `planFeature`.
- `applicationCycles(false)` and `applicationCycles(true)` still report
  sizes `[3]` and `[4, 27, 3]` with the section 8.1 members. The new
  leaf is in neither component.
- `measureProductionSource` on `index.ts` and on the new leaf. Record
  the measured numbers. Do not assert the forecast 679 as if it were
  known before the move; assert the measured post-move size, and fail
  if the barrel still contains the function body.
- Existing CLI tests still pass without edited expectations.

Avoid assertions that only repeat a string the test itself wrote.
Update the fifteen barrel-size locks in section 26.11 to the measured
post-move size in the implementation pull request.

### 26.15 Mandatory sequence

1. Design PR.
2. Independent design review.
3. Explicit Project Owner acceptance.
4. Owner merges the Design PR.
5. Main verification.
6. Separate implementation authorization.
7. Stage A tests.
8. Production extraction.
9. Stage B tests.
10. Independent implementation review.
11. Owner merge.

This design pull request stops at step 2. Steps 3 through 11 are not
authorized by publishing this section.

### 26.16 Non-goals

P1K.12 through P1K.17, Engineering Quality retarget, Approved Apply
changes, Undo U4, Desktop Undo U5, Neutron edits, Daemon edits, CLI
behavior changes, validator or schema contract changes, new package
dependencies, `quality-exceptions.json`, CI changes, and any rewrite of
published Git history.

### 26.17 Design First acceptance matrix

The parent roadmap, green CI, and the merge of the Design PR do not check
these rows. The Project Owner accepted all eleven rows at 2026-11-29
13:31:01 Europe/Berlin in PR #649 comment 7255868443, before that pull
request merged at 13:31:23. A separate implementation authorization
followed at 2026-11-29 13:46 Europe/Berlin, after main verification of
`c72168a` succeeded. Neither statement is backdated.

| #   | Proposed decision                                                                               | Status   |
| --- | ----------------------------------------------------------------------------------------------- | -------- |
| 1   | Section 26 records the current signature and behavior on `39ee6e8`                              | accepted |
| 2   | Every JSON field and default in section 26.2 stays                                              | accepted |
| 3   | Validator order, argument objects, compact `source`, and the absent-validator path stay         | accepted |
| 4   | `ArtifactValidationFailure` keeps its class identity, message, and result objects               | accepted |
| 5   | Exceptions thrown by `validate` propagate unchanged, including first-call short-circuit         | accepted |
| 6   | CLI `plan` and `update` behavior in section 26.7 stays, including `--json` and bare `update`    | accepted |
| 7   | The target module and the dependency direction in sections 26.4 and 26.8 are the approved shape | accepted |
| 8   | The stub stays separate from `feature-intent-plan.ts` and workspace preparation                 | accepted |
| 9   | Cyclic-component membership stays section 8.1, and the new leaf stays outside it                | accepted |
| 10  | Stage A characterization is committed before the production extraction                          | accepted |
| 11  | The implementation adds no unrelated runtime, schema, security, or product change               | accepted |
