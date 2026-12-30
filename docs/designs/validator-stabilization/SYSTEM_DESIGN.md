# Validator package stabilization

**Status.** Accepted. Merged as
[PR #790](https://github.com/vitala89/Intentloom/pull/790) on
`65b65216`. Implementation slices B0 through L5 are merged.
The P3 gate audit is [section 15](#15-p3-gate--final-stabilization-audit).

**Baseline.** `main` at `3a2a2e4a76e8fd718c645f90472cae53a5862627`
(2026-12-27, Europe/Berlin), the squash of
[PR #789](https://github.com/vitala89/Intentloom/pull/789). Line counts
come from `measureProductionSource` in
`scripts/production-file-metrics.mjs`. Cycles and layers come from
`cyclesForRoot` and `collectDependencyReport` in
`scripts/check-dependencies.mjs`.

## Classification

This is a behavior-preserving package stabilization, not a new feature.
[Design First](../../governance/DESIGN_FIRST_POLICY.md) still requires a
separate design pull request because the work changes the public module
layout and the package export map. Validation results, diagnostic codes,
error messages, rejection precedence, and public export names do not
change.
[Architecture](../../architecture/ARCHITECTURE.md#agent-and-neutron-boundary)
keeps Neutron's validator tree as R4C. Names follow
[Naming conventions](../../governance/NAMING_CONVENTIONS.md) and
[Domain modeling](../../governance/DOMAIN_MODELING.md). Budgets are
[Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md)
sections 3 to 5. The program row is
[P3](../../architecture/packages-stabilization/ratchets-and-completion.md#13-other-packages-not-modified-in-p1a).

P2 protocol stabilization is recorded separately. This design does not
reopen P2 slices. P2 closure evidence stays in the
[protocol design](../protocol-stabilization/SYSTEM_DESIGN.md). On
`main` at `3a2a2e4a`, Verify Main passed CodeQL, Ubuntu Node 22,
Documentation, Desktop Rust, and local `pnpm verify`. Automatic
Compatibility did not start and is not treated as passed. Desktop SEA
macOS on [PR #789](https://github.com/vitala89/Intentloom/pull/789)
cancelled with `runner_id` 0 and is not treated as passed.

## 1. Problem, scope, and acceptance

`packages/validator/src/index.ts` is still a god module. It owns schema
catalog loading, artifact parsing, structural and semantic validation,
generated-file diagnostics, and then star-exports fifteen other modules.
The package root holds 41 tracked files besides `index.ts`. Application
code and tests still reach 23 validator files by relative path into
`src/`, past the ten public export keys. One of those relative targets
is the private Neutron helper module.

P3 makes the root barrel a re-export surface within the hard file
budget, splits `createArtifactValidator` so the extracted leaf stays
inside the function budget, gives each public cross-package relative
target a stable subpath, retargets those relative imports, and moves
loose root files into domain directories. Neutron's directory shape,
allowlists, and six subpath targets stay as they are.

| ID    | Acceptance criterion                                                                                                                                                                                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VR-01 | `packages/validator/src/index.ts` is at or below 400 effective lines and 700 physical lines. The set of root export names equals the 229-name baseline exactly: no name added, no name removed, no rename.                                                                                              |
| VR-02 | At most eight tracked files sit directly under `src/` besides `index.ts`. The files that remain are exactly the ones named in section 4. No slice adds a new root file while the loose-file count is above eight, and no new file-name or quality exception is added.                                   |
| VR-03 | `tests/validator-neutron.topology.test.ts` still passes without editing frozen Neutron invariants. Directory lists, mutation-stage files, cross-subfeature edges, mutation-stage edges, private helper names, and the ten current export keys stay. After S1 the export-map assertion equals section 6. |
| VR-04 | There is no `packages/validator/src/neutron/index.ts`. No new `index.ts` appears under any context. The two existing context barrels, `engineering-assessment/index.ts` and `engineering-quality/index.ts`, stay.                                                                                       |
| VR-05 | `pnpm deps:check` reports no cycle and no layer violation in `packages/validator/src`. `docs/governance/dependency-exceptions.json` gains no validator entry. No extracted module imports `index.ts`.                                                                                                   |
| VR-06 | Diagnostic codes, `SchemaCatalogError` and `ArtifactValidationError` messages, rejection precedence, and validation result shapes stay byte-for-byte with the baseline for every Stage A fixture.                                                                                                       |
| VR-07 | Every file outside the package that imports a public `packages/validator/src/**` module by a relative path imports a package subpath from section 6 instead. Private helpers stay private.                                                                                                              |
| VR-08 | `pnpm verify` passes on each implementation pull request. Undo U4, Desktop Undo U5, P4 through P6, and AFS-6 stay unstarted. No new dependency is added.                                                                                                                                                |
| VR-09 | `packages/validator/package.json` `exports` equals the exact map in section 6. Existing keys and Neutron targets stay. Non-Neutron target paths change only in the same commit as a layout move.                                                                                                        |

### Non-goals

- No production edit in this design pull request.
- No new runtime dependency, no publish, and no public npm API.
- No second Neutron topology, no `neutron/index.ts`, and no move of a
  file that already lives under `packages/validator/src/neutron/`.
- No change to Ajv options, schema URNs, diagnostic codes, or
  fail-closed rejection.
- No P4 through P6, Undo U4, Desktop Undo U5, or AFS-6.
- No split of Neutron validators that sit inside the frozen tree.

## 2. Revalidated measurements

P1A recorded `@intentloom/validator` as 107 files, 15,471 effective
lines, and 16,342 physical lines, with `src/index.ts` at 844 / 878.
The same checkers, run on this baseline, give:

| Measure                              | P1A record | This baseline |
| ------------------------------------ | ---------: | ------------: |
| Files under `packages/validator/src` |        107 |           108 |
| Effective lines                      |     15,471 |        15,484 |
| Physical lines                       |     16,342 |        16,356 |
| `src/index.ts` effective / physical  |  844 / 878 |     787 / 815 |
| Root export names                    |          — |           229 |
| `package.json` export keys           |         10 |            10 |

The barrel matches the grandfathered baseline in
`docs/governance/quality-exceptions.json` exactly: 787 effective and
815 physical lines. The extra file since P1A is
`artifact-validation/artifact-validation-contracts.ts`.

Directory totals on this baseline:

| Directory                  | Files | Effective | Physical |
| -------------------------- | ----: | --------: | -------: |
| root, including `index.ts` |    42 |     6,428 |    6,855 |
| `artifact-validation/`     |     1 |        68 |       75 |
| `engineering-assessment/`  |     9 |     1,117 |    1,172 |
| `engineering-quality/`     |    30 |     4,475 |    4,710 |
| `neutron/`                 |    26 |     3,396 |    3,544 |

### Relative imports

Cross-package relative imports that resolve into
`packages/validator/src` (145 sites, 23 targets):

| From                   | Sites |
| ---------------------- | ----: |
| `packages/application` |    73 |
| `tests`                |    72 |

Desktop, CLI, daemon, MCP, and the evidence packages use
`@intentloom/validator`. They do not import validator `src` by a
relative path, except tests that still do.

| Relative target                                                         | Sites | Already a public subpath              |
| ----------------------------------------------------------------------- | ----: | ------------------------------------- |
| `neutron/runtime/neutron-runtime.ts`                                    |    25 | `./neutron-runtime`                   |
| `neutron/mutation/neutron-mutation.ts`                                  |    23 | `./neutron-mutation`                  |
| `neutron/runtime/neutron-runtime-ollama-capability.ts`                  |    17 | `./neutron-runtime-ollama-capability` |
| `neutron/mutation/neutron-mutation-canonical.ts`                        |    16 | no                                    |
| `model-adapter.ts`                                                      |    12 | `./model-adapter`                     |
| `index.ts`                                                              |     9 | `.`                                   |
| `neutron/mutation/neutron-mutation-path-set.ts`                         |     8 | no                                    |
| `neutron/mutation/review/neutron-mutation-review-digest.ts`             |     7 | no                                    |
| `neutron/mutation/neutron-mutation-digest.ts`                           |     5 | no                                    |
| `engineering-assessment.ts`                                             |     4 | `./engineering-assessment`            |
| `neutron/mutation/review/neutron-mutation-review-artifact.ts`           |     3 | no                                    |
| `neutron/mutation/approval/neutron-mutation-approval-intent.ts`         |     3 | no                                    |
| `neutron/mutation/approval/neutron-mutation-approval.ts`                |     2 | no                                    |
| `neutron/graph/neutron-graph.ts`                                        |     2 | `./neutron-graph`                     |
| `neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts`      |     1 | no                                    |
| `neutron/mutation/neutron-mutation-transaction-record.ts`               |     1 | no                                    |
| `neutron/mutation/apply/neutron-mutation-apply.ts`                      |     1 | no                                    |
| `neutron/mutation/verification/neutron-mutation-verification-digest.ts` |     1 | no                                    |
| `neutron/mutation/verification/neutron-mutation-verification.ts`        |     1 | no                                    |
| `neutron/runtime/neutron-runtime-helpers.ts`                            |     1 | no. Private. Do not publish.          |
| `engineering-quality/checker-execution.ts`                              |     1 | covered by `./engineering-quality`    |
| `markdown-links.ts`                                                     |     1 | no. Private helper. Do not publish.   |
| `neutron/session/neutron-session-rpc.ts`                                |     1 | `./neutron-session`                   |

Package-specifier import sites on this baseline all use
`@intentloom/validator` (162 sites): application 87, tests 68, CLI 6,
daemon 1. Neutron validator subpaths already exist and are used inside
the package; cross-package consumers still prefer relative paths or the
root barrel.

### Cycles and layers

`cyclesForRoot` on `packages/validator/src`, for import edges and for
import plus re-export edges, returns no component. Exact SCC membership
is empty. `collectDependencyReport` records zero layer violations.
`docs/governance/dependency-exceptions.json` lists one cycle, and it is
the application Neutron mutation cycle, not a validator cycle. Later
slices must not recreate an edge from a context module back to
`index.ts`.

The validator package imports only `@intentloom/core` and
`@intentloom/protocol` among workspace packages. Protocol imports use
the root specifier (80 sites) and approved subpaths. Neutron validator
modules do not import application, daemon, CLI, Desktop, React, Tauri,
or a provider SDK, and they do not read the filesystem or the network.
`index.ts` is the only validator module that reads the filesystem: it
loads schema files from the caller-supplied `schemaRoot`.

### File budgets

Only `src/index.ts` is over the 400 / 700 hard ceiling. It is
grandfathered at 787 / 815.

Files over the 250-line preference, all still inside the hard ceiling:

| File                                                              | Effective | Physical |
| ----------------------------------------------------------------- | --------: | -------: |
| `src/index.ts`                                                    |       787 |      815 |
| `src/engineering-quality/curated-catalog.ts`                      |       350 |      368 |
| `src/extension-inspection.ts`                                     |       342 |      385 |
| `src/neutron/graph/neutron-graph-fields.ts`                       |       313 |      328 |
| `src/desktop-extension.ts`                                        |       281 |      289 |
| `src/neutron/runtime/neutron-runtime-records.ts`                  |       275 |      283 |
| `src/model-adapter.ts`                                            |       268 |      282 |
| `src/foundation-scaffold-contracts.ts`                            |       264 |      275 |
| `src/neutron/mutation/review/neutron-mutation-review-artifact.ts` |       256 |      263 |

The root holds 41 tracked files besides `index.ts`. The source-layout
limit is eight. All 41 are on the `loose-file` exception list.
`engineering-assessment/common.ts` and `engineering-quality/common.ts`
are `dumping-ground` exceptions. No validator path is over the
three-level depth limit. No milestone-code segment appears.

### Function budgets

`createArtifactValidator` is 395 effective lines. That is the only
function in `index.ts` over the 80-line hard limit. Other `index.ts`
functions stay at or below 51 lines.

Sixteen functions in the package exceed 80 lines. Four of them sit in
the frozen Neutron tree and stay residual:

| File                                                             | Function                                      | Lines |
| ---------------------------------------------------------------- | --------------------------------------------- | ----: |
| `engineering-quality/graph-provider.ts`                          | `validateEngineeringGraphSnapshot`            |   169 |
| `engineering-quality/pack.ts`                                    | `validateEngineeringQualityPack`              |   131 |
| `engineering-assessment/envelope-report.ts`                      | `validateAssessmentEnvelope`                  |   129 |
| `engineering-quality/nx-graph.ts`                                | `validateNxWorkspaceMetadata`                 |   118 |
| `extension-inspection.ts`                                        | `inspectExtensionManifestDocument`            |   114 |
| `engineering-quality/baseline-item.ts`                           | `validateEngineeringQualityBaselineItem`      |   111 |
| `engineering-quality/pack-entry.ts`                              | `validateEngineeringQualityPackEntry`         |   102 |
| `engineering-assessment/finding-debt.ts`                         | `validateAssessmentFindingProjection`         |    99 |
| `neutron/mutation/review/neutron-mutation-review-artifact.ts`    | `validateNeutronMutationReviewArtifact`       |    95 |
| `engineering-assessment/evidence.ts`                             | `validateAssessmentEvidenceReference`         |    94 |
| `neutron/mutation/apply/neutron-mutation-apply.ts`               | `validateNeutronMutationApplyResult`          |    94 |
| `neutron/mutation/approval/neutron-mutation-approval.ts`         | `validateNeutronMutationApproval`             |    92 |
| `harness-benchmark.ts`                                           | `validateHarnessBenchmarkResult`              |    88 |
| `engineering-quality/evidence-finding.ts`                        | `validateEngineeringQualityFinding`           |    86 |
| `neutron/mutation/verification/neutron-mutation-verification.ts` | `validateNeutronMutationVerificationEvidence` |    82 |
| `engineering-quality/curated-catalog.ts`                         | `validateCatalogEntry`                        |    81 |

A slice splits a function only when that function currently lives in
`index.ts`, because the extracted file would otherwise ship a function
over the hard limit. That function is `createArtifactValidator`. The
other fifteen stay as residuals unless a later Owner-approved slice
splits them. Neutron functions stay frozen with the R4C tree.

## 3. What the root barrel owns today

`index.ts` currently owns:

- schema catalog constants, `SchemaCatalogError`, and
  `ArtifactValidationError`;
- private parsers and issue helpers from line 48 through line 195;
- `createArtifactValidator`, including schema load, structural
  validation, and semantic checks;
- `validateSkillSet`, `Diagnostic`, `validateSkillDocuments`,
  `validateConfigDocument`, `validateGeneratedFiles`,
  `validateManifest`, `validateCanonicalReferences`, and
  `validateExtensionCapabilityGrant`;
- `export type *` from
  `artifact-validation/artifact-validation-contracts.ts`;
- fifteen `export *` lines, from `extension.ts`,
  `desktop-extension.ts`, `harness.ts`, `harness-scenarios.ts`,
  `inception.ts`, `task-routing.ts`, `external-skill-import.ts`,
  `harness-adoption-gate.ts`, `extension-inspection.ts`,
  `extension-resolution.ts`, `knowledge-provider.ts`,
  `approved-apply.ts`, `model-adapter.ts`,
  `engineering-assessment.ts`, and `engineering-quality-entry.ts`.

`inception.ts` star-exports `foundation.ts`, which itself star-exports
the foundation, existing-project, feature-intent, bounded-execution, and
continuous-loop contract modules. `engineering-assessment.ts` and
`engineering-quality.ts` are package subpath targets and re-export their
context barrels. `engineering-quality-entry.ts` is the root re-export
entry. Both quality entry files stay. P3 does not merge them.

The root barrel does not re-export Neutron. That rule stays.

Helper names such as `isObject`, `stringArray`, `assertArr`, `isObj`,
`assertStr`, and `assertNum` are public today because star re-exports
publish them. VR-01 keeps those names. P3 does not hide a currently
public helper.

### Current rejection precedence in `index.ts`

Artifact `validate()` checks run in this order:

1. Parse: `document-too-large`, then JSON, YAML, or skill frontmatter
   failure, then `document-too-deep`. Parse failures return
   `document could not be parsed safely`.
2. `document-object-required`.
3. `schema-version-missing`.
4. `schema-version-unsupported`.
5. Ajv structural errors, sorted by `fieldPath:keyword`, mapped to
   `schema-unknown-property`, `schema-required-property`,
   `schema-type-mismatch`, or `schema-constraint-failed`.
6. Semantic checks in source order: aif-config profile, adapters, and
   workflows; metadata duplicate destinations; manifest duplicate
   adapters and source hashes; context-pack path-set overlap; lifecycle
   transitions; feature-brief context pack; related feature; related
   files; skill directory name; aif-catalog required sections and
   non-trigger; skill reference escape.

`validateGeneratedFiles` checks each file in this order:
`path-traversal`, `conflicting-destination`,
`missing-source-attribution`, `stale-generated-checksum`.

`createArtifactValidator` fails closed on a missing or invalid schema
catalog. A missing, unreadable, or invalid schema file currently
throws `schema-catalog-invalid`. A non-local `$ref` throws
`schema-reference-not-local`. `schema-catalog-missing` is declared on
`SchemaCatalogError` and is not thrown on this baseline. Schema `$ref`
values that are not local are rejected before compile.

## 4. Domain ownership and source layout

Validator owns deterministic validation of catalog artifacts, generated
files, extension documents, harness and inception payloads, engineering
assessment and quality contracts, and Neutron protocol shapes. It does
not orchestrate sessions, issue approval, mutate a project, dispatch
daemon requests, or call providers.

Neutron validation stays under `src/neutron/` exactly as R4C specifies.
Do not move a file that already lives under `neutron/`.

### Frozen Neutron R4C invariants

`tests/validator-neutron.topology.test.ts` locks:

- top directories `graph`, `mutation`, `runtime`, `session`;
- mutation directories `apply`, `approval`, `proposal`, `review`,
  `verification`;
- mutation-root files `neutron-mutation-canonical.ts`,
  `neutron-mutation-digest.ts`, `neutron-mutation-path-set.ts`,
  `neutron-mutation-transaction-record.ts`, `neutron-mutation.ts`;
- private helpers `runtime/neutron-runtime-helpers.ts` and
  `mutation/review/neutron-mutation-review-rpc-helpers.ts`;
- the recorded cross-subfeature and mutation-stage import allowlists;
- no Neutron `index.ts` and no dumping-ground module;
- runtime imports only `runtime/` modules;
- Neutron modules import only `@intentloom/core` and approved
  `@intentloom/protocol` specifiers;
- the current ten package export keys and the recorded Neutron export
  symbols.

There is no validator `undo/` or `status/` directory. Canonical digest,
exact path-set comparison, and the durable transaction record stay at
the mutation root.

### Final root (four files besides `index.ts`)

```text
packages/validator/src/
  index.ts                      re-export barrel
  model-adapter.ts              existing subpath target
  engineering-assessment.ts     existing subpath target
  engineering-quality.ts        existing subpath target
  engineering-quality-entry.ts  root re-export of the quality context
```

Those four files are package entrypoints. After layout, the root count
is four, which is within the eight-file limit, so every validator
`loose-file` exception is removed, including the four files that stay.

### Proposed directories

Directories stay at most three levels under `src/`. No new `index.ts`
besides the two existing engineering context barrels.

| Directory              | Files moved or extracted                                                             |
| ---------------------- | ------------------------------------------------------------------------------------ |
| `artifact-validation/` | Current `index.ts` implementation, plus `markdown-links.ts`                          |
| `foundation/`          | `foundation*.ts` and `foundation-validation-helpers.ts`                              |
| `existing-project/`    | `existing-project-contracts.ts`                                                      |
| `feature-intent/`      | `feature-intent-contracts.ts`                                                        |
| `bounded-execution/`   | `bounded-execution-contracts.ts`                                                     |
| `continuous-loop/`     | `continuous-loop-contracts.ts`                                                       |
| `inception/`           | `inception*.ts`                                                                      |
| `harness/`             | `harness*.ts`                                                                        |
| `extension/`           | `extension.ts`, `desktop-extension.ts`, `extension-*.ts`, `external-skill-import.ts` |
| `approved-apply/`      | `approved-apply.ts`                                                                  |
| `knowledge-provider/`  | `knowledge-provider.ts`                                                              |
| `task-routing/`        | `task-routing.ts`                                                                    |
| `curated-catalog/`     | `curated-catalog-entry.ts`                                                           |
| `graph-provider/`      | `graph-provider-entry.ts`                                                            |
| `nx-graph/`            | `nx-graph-entry.ts`                                                                  |
| `engineering-quality/` | `engineering-quality-entry.ts` stays a root entry; context files stay                |
| `neutron/`             | unchanged                                                                            |

New kebab-case modules take the context prefix required by Naming
conventions. Existing moved modules keep their current names.

```mermaid
flowchart TB
  subgraph current ["Current validator root"]
    indexNow["index.ts 787/815"]
    loose["41 loose root files"]
    assess["engineering-assessment/"]
    quality["engineering-quality/"]
    neutron["neutron/ R4C frozen"]
    contracts["artifact-validation/contracts"]
  end
  indexNow --> loose
  indexNow --> assess
  indexNow --> quality
  indexNow --> contracts
  loose --> neutron
```

```mermaid
flowchart TB
  subgraph proposed ["Proposed validator layout"]
    indexNext["index.ts re-export barrel"]
    entries["model-adapter, assessment, quality entries"]
    artifact["artifact-validation/"]
    domains["foundation, inception, harness, extension, and singleton contexts"]
    assess2["engineering-assessment/"]
    quality2["engineering-quality/"]
    neutron2["neutron/ unchanged"]
  end
  indexNext --> entries
  indexNext --> artifact
  indexNext --> domains
  indexNext --> assess2
  indexNext --> quality2
  domains --> neutron2
```

## 5. Current and proposed dependencies

Package-level direction is unchanged: validator may import core and
protocol only. Proposed internal direction:

```mermaid
flowchart BT
  index["index.ts barrel"] --> artifact["artifact-validation"]
  index --> domains["domain validators"]
  index --> assess["engineering-assessment"]
  index --> quality["engineering-quality"]
  domains --> artifact
  neutron["neutron/"] --> protocol["@intentloom/protocol subpaths"]
  neutron --> core["@intentloom/core"]
  artifact --> core
  quality --> protocol
  assess --> protocol
```

Application currently imports
`neutron/runtime/neutron-runtime-helpers.ts` from
`packages/application/src/neutron/tools/neutron-tool-authorization.ts`.
That module is private R4C implementation. R1 replaces those four
imports. It does not add a `./neutron-runtime-helpers` key and does
not re-export the private helpers from `./neutron-runtime`.

### Exact replacement for the four private helper imports

Measured on this design branch by importing the live package
surfaces:

| Symbol      | Used for                                                                | Public availability                                                                                                                                   | Exact R1 replacement                                                    |
| ----------- | ----------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `isObject`  | Reject a non-object invocation with `tool invocation must be an object` | Function on `@intentloom/validator` and `@intentloom/validator/engineering-assessment`. Undefined on `./neutron-runtime` and `./engineering-quality`. | Import `isObject` from `@intentloom/validator/engineering-assessment`.  |
| `nonEmpty`  | Require a non-empty string field                                        | Undefined on the root, `./neutron-runtime`, `./engineering-assessment`, and `./engineering-quality`.                                                  | Copy the current helper body into a private application module.         |
| `finiteInt` | Require a non-negative integer `timeoutMs`                              | Same: undefined on those four public surfaces.                                                                                                        | Copy the current helper body into that same private application module. |
| `oneOf`     | Require `toolName` to be one of `NEUTRON_READ_ONLY_TOOLS`               | Same: undefined on those four public surfaces.                                                                                                        | Copy the current helper body into that same private application module. |

`neutron-runtime-helpers.ts` re-exports `isObject` from
`engineering-assessment/common.ts`. Runtime identity checks on this
branch show that the helper `isObject`, the assessment `isObject`, the
assessment-subpath `isObject`, and the root `isObject` are the same
function. The current predicate is
`typeof value === "object" && value !== null && !Array.isArray(value)`.
Objects return `true`. Arrays, `null`, `undefined`, and strings return
`false`.

The three unpublished helpers keep these current bodies and messages.
R1 copies the bodies. It does not rewrite the checks.

```ts
export function nonEmpty(value: unknown, field: string): string {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${field} must be a non-empty string`);
  }
  return value;
}

export function finiteInt(value: unknown, field: string): number {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    throw new Error(`${field} must be a non-negative integer`);
  }
  return value;
}

export function oneOf<T extends string>(
  value: unknown,
  allowed: readonly T[],
  field: string,
): T {
  if (!allowed.includes(value as T)) {
    throw new Error(`${field} must be one of ${allowed.join(", ")}`);
  }
  return value as T;
}
```

Current edge results that R1 must keep: `nonEmpty(" ", field)` returns
`" "`; `finiteInt(0, field)` returns `0`; `oneOf` rejects a non-member
and a non-string with the same `must be one of` message. Whitespace-only
strings stay accepted because the current helper checks only type and
length.

R1 Stage B creates
`packages/application/src/neutron/tools/neutron-tool-invocation-parse.ts`.
The name matches the existing `neutron-tool-*` siblings. That file owns
the private `nonEmpty`, `finiteInt`, and `oneOf` copies above. Forecast:
about 28 effective and 32 physical lines; largest function `oneOf` 8.
The new file imports nothing from `packages/validator/src/index.ts` and
nothing from the private Neutron helper module.
`neutron-tool-authorization.ts` then imports `isObject` from
`@intentloom/validator/engineering-assessment` and the three local
helpers from the new application module.

`validateNeutronToolInvocationRecord` keeps this order: `isObject`, then
`invocationId`, `toolName`, `root`, `sessionId`, `argumentsJson`, and
`timeoutMs`. `routeNeutronToolInvocation` still parses first. A parse
throw still becomes a malformed-invocation failure and still does not
dispatch. After a successful parse, authorization stays: cancel, session
binding, lifecycle, deadline, argument size, read-only tool, and
capabilities. A parse or authorization failure still throws inside the
authorizer and still fails closed at the router.

R1 Stage A keeps
`tests/neutron-tool-router.characterization.test.ts` executable,
including `rejects a malformed invocation envelope` and
`rejects an unknown tool without dispatch`. Stage A also locks the
invocation rejection messages for a non-object value, an empty string
field, a negative `timeoutMs`, and a `toolName` outside
`NEUTRON_READ_ONLY_TOOLS`.

Publishing `nonEmpty`, `finiteInt`, or `oneOf` would change the
229-name root export set and the R4C private-helper rule. Copying
`isObject` into application would duplicate a public function that is
already the same implementation. Both alternatives are rejected.

Tests that import `index.ts` by relative path move to
`@intentloom/validator`. The checker-execution test moves to
`@intentloom/validator/engineering-quality`. Markdown-link tests stay
behavioral; see B0 below.

## 6. Public subpaths

### Exact final `exports` map

This is the complete `package.json` `exports` object after S1 and after
layout path updates. Existing keys stay. New keys exist only for
cross-package relative-import targets that are public modules and are
not already covered. Extracted barrel modules are not given subpaths;
the root barrel re-exports their public names.

```json
{
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-runtime-ollama-capability": "./src/neutron/runtime/neutron-runtime-ollama-capability.ts",
  "./neutron-runtime-context-request": "./src/neutron/runtime/neutron-runtime-context-request.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-mutation-canonical": "./src/neutron/mutation/neutron-mutation-canonical.ts",
  "./neutron-mutation-digest": "./src/neutron/mutation/neutron-mutation-digest.ts",
  "./neutron-mutation-path-set": "./src/neutron/mutation/neutron-mutation-path-set.ts",
  "./neutron-mutation-transaction-record": "./src/neutron/mutation/neutron-mutation-transaction-record.ts",
  "./neutron-mutation-proposal-candidate": "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact": "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-digest": "./src/neutron/mutation/review/neutron-mutation-review-digest.ts",
  "./neutron-mutation-approval": "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent": "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-apply": "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-verification": "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-digest": "./src/neutron/mutation/verification/neutron-mutation-verification-digest.ts"
}
```

Neutron targets never change path. Layout slices update only the four
root entry files if those files move; this design keeps them at the
root.

Keys follow the existing Neutron style. No milestone code. No key
points at a directory or a new barrel. No key for
`neutron-runtime-helpers.ts`, `markdown-links.ts`, or
`engineering-quality/checker-execution.ts`.

## 7. Compatibility

- **Public API.** The root export name set equals the 229-name baseline
  exactly. Star re-exports may become named re-exports only when the
  emitted names are identical. No aliasing rename.
- **Validation results.** `ArtifactValidationResult` and `Diagnostic`
  field names stay. Status values stay `valid` and `invalid`.
- **Errors and rejection precedence.** For every moved or split
  function, Stage A records the ordered sequence of diagnostic codes
  and messages on the baseline fixtures. Stage B must emit the same
  codes and messages in the same order. A split function may not
  reorder checks.
- **Schema catalog.** Ajv stays `Ajv2020` with the current options.
  Schema URNs stay `urn:aif:schema:<type>:1`. Local `$ref` enforcement
  stays.
- **Consumers.** Application, CLI, daemon, and tests keep compiling
  against the root barrel. After R1 and R2, relative imports into
  validator `src` are gone except for intra-package edges.
  `tests/markdown-link-targets.test.ts` may keep a private relative
  import of the unpublished `artifact-validation/markdown-links.ts`
  module. That test-only import is not a public subpath, is not
  re-exported from the root barrel, and is not a consumer API.

## 8. Slices

Each slice is its own pull request after this design is approved.
Stage A lands characterization in that pull request before the
production move, in an earlier commit on the same branch. Stage B is
the move or extraction. A slice that fails its Stage A check does not
proceed.

Shared Stage A for a barrel slice: tests call the moved factories and
validators with the accepted fixture and with one rejected payload per
baseline rejection (code, message, and precedence). Existing tests
count when they already lock that message. Stage B: move the family
into the named files, leave `export ... from` on the root, and lower
the `index.ts` quality baseline in the same commit. The new file stays
within 400 effective and 700 physical lines. Functions over 80 lines
are divided by named checks. The emitted code, message, and check
order stay.

Shared Stage A for a layout slice: record the relative import edges
into the files being moved. Stage B: `git mv`, update those edges and
any root re-export specifiers, and delete the `loose-file` exception
rows for the moved paths. Do not edit function bodies. Do not add a
new root file.

Shared Stage A for a retarget slice: `pnpm typecheck` on the
baseline. Stage B: replace relative `packages/validator/src` imports
with the subpath specifier. R1 also performs the four helper
replacements in section 5. `markdown-links.ts` stays unpublished, so
R2 leaves `tests/markdown-link-targets.test.ts` on a relative import
of the B0 module path and keeps every behavioral assertion. No other
edit.

Every slice runs `cyclesForRoot` (import-only and re-export-inclusive)
and `collectDependencyReport` after Stage B. Any validator SCC or
layer violation blocks the merge.

| Slice | Work                                                                              | Depends on |
| ----- | --------------------------------------------------------------------------------- | ---------- |
| B0    | Extract parse helpers, issue helpers, and `markdown-links.ts`                     | —          |
| B1    | Extract schema-catalog load, `SchemaCatalogError`, and structural mapping         | B0         |
| B2    | Split `createArtifactValidator` semantic checks in current order                  | B0, B1     |
| B3    | Extract remaining `index.ts` diagnostics and capability grant                     | B0, B2     |
| S1    | Set `exports` to the section 6 map and update topology                            | B3         |
| R1    | Retarget application relative imports and replace the four private helper imports | S1         |
| R2    | Retarget test relative imports                                                    | S1         |
| L1    | Move foundation and related contract modules                                      | R1, R2     |
| L2    | Move inception modules                                                            | L1         |
| L3    | Move harness modules                                                              | L2         |
| L4    | Move extension modules                                                            | L3         |
| L5    | Move remaining singleton root modules and drop loose-file rows                    | L4         |

Order: B0 to B3, then S1, R1, R2, L1 to L5.

L1 Stage A on `c04b2117` recorded the twelve foundation and related
contract modules before any production move. The validator root holds
40 tracked TypeScript files besides `index.ts`. All 40 are on the
`loose-file` list, including these twelve:

| File                                | Effective / physical |
| ----------------------------------- | -------------------: |
| `foundation-base.ts`                |            187 / 196 |
| `foundation-blueprint-contracts.ts` |            174 / 182 |
| `foundation-contracts.ts`           |            207 / 217 |
| `foundation-discovery-contracts.ts` |            229 / 238 |
| `foundation-entity-validators.ts`   |            215 / 232 |
| `foundation-scaffold-contracts.ts`  |            264 / 275 |
| `foundation-validation-helpers.ts`  |              21 / 24 |
| `foundation.ts`                     |              10 / 10 |
| `existing-project-contracts.ts`     |            109 / 116 |
| `feature-intent-contracts.ts`       |            138 / 146 |
| `bounded-execution-contracts.ts`    |            143 / 153 |
| `continuous-loop-contracts.ts`      |            125 / 134 |

Incoming edges: `inception.ts` re-exports `./foundation.js`.
`foundation.ts` star-exports the other ten modules. No relative
import from outside `packages/validator/src` targets these files.
Outgoing edges that leave the family: `foundation-blueprint-contracts.ts`
imports `./inception-base.js`, `foundation-scaffold-contracts.ts`
imports `./inception-scaffold.js`, and
`foundation-discovery-contracts.ts` imports `./harness-agent.js`.
Root export names stay 229. Package export keys stay 22.
`cyclesForRoot` on `packages/validator/src` is empty in both modes.
`pnpm deps:check` reports 0 layer violations.

Existing tests already lock the public contracts through
`@intentloom/validator`, including
`tests/validator-root-export-surface.characterization.test.ts`,
`tests/validator-neutron.topology.test.ts`,
`tests/inception-contracts.test.ts`,
`tests/foundation-session-urns.test.ts`,
`tests/foundation-blueprint.test.ts`,
`tests/foundation-discovery.test.ts`,
`tests/foundation-scaffold.test.ts`,
`tests/existing-project-workspace.test.ts`,
`tests/feature-intent-workspace.test.ts`,
`tests/bounded-execution-workspace.test.ts`,
`tests/continuous-loop-workspace.test.ts`,
`tests/parser-security.test.ts`, and
`tests/markdown-link-targets.test.ts`. On this baseline,
`pnpm typecheck` passed and those 14 files passed 105 tests.
L1 Stage B has not started.

L2 Stage A on `20f3f4bd` recorded the four inception modules before
any production move. The validator root holds 28 tracked TypeScript
files besides `index.ts`. The four inception files remain on the
`loose-file` list:

| File                     | Effective / physical |
| ------------------------ | -------------------: |
| `inception-base.ts`      |            194 / 202 |
| `inception-contracts.ts` |            164 / 173 |
| `inception-scaffold.ts`  |            202 / 214 |
| `inception.ts`           |                4 / 4 |

Incoming edges: `index.ts` re-exports `./inception.js`.
`inception.ts` star-exports `./inception-base.js`,
`./inception-scaffold.js`, `./inception-contracts.js`, and
`./foundation/foundation.js`. `inception-contracts.ts` and
`inception-scaffold.ts` import `./inception-base.js`.
`foundation/foundation-blueprint-contracts.ts` imports
`../inception-base.js`. `foundation/foundation-scaffold-contracts.ts`
imports `../inception-scaffold.js`. No relative import from outside
`packages/validator/src` targets these files. Root export names stay 229. Package export keys stay 22. `cyclesForRoot` on
`packages/validator/src` is empty in both modes. `pnpm deps:check`
reports 0 layer violations.

Existing tests already lock the public contracts through
`@intentloom/validator`, including
`tests/inception-contracts.test.ts`,
`tests/inception-session-urns.test.ts`,
`tests/inception-discovery.test.ts`,
`tests/inception-blueprint.test.ts`,
`tests/inception-approval.test.ts`,
`tests/inception-flow.test.ts`,
`tests/inception-templates.test.ts`,
`tests/inception-scaffold-planner.test.ts`,
`tests/inception-scaffold-apply.test.ts`,
`tests/foundation-blueprint.test.ts`,
`tests/foundation-scaffold.test.ts`,
`tests/validator-root-export-surface.characterization.test.ts`,
`tests/validator-neutron.topology.test.ts`,
`tests/parser-security.test.ts`, and
`tests/markdown-link-targets.test.ts`. On this baseline,
`pnpm typecheck` passed and those 15 files passed 91 tests.
The markdown-link suite still holds the 14 equivalence cases and
both ReDoS tests. L2 merged as
[PR #799](https://github.com/vitala89/Intentloom/pull/799) on
`bc614c90`. Verify Main on that SHA succeeded for CodeQL, Ubuntu
Node 22, Documentation, and Desktop Rust. Automatic Compatibility
did not start and is not treated as passed. Desktop SEA macOS on
the L2 pull request cancelled and is not treated as passed.

L3 Stage A on `bc614c90` recorded the six harness modules before
any production move. The validator root holds 24 tracked TypeScript
files besides `index.ts`. The six harness files remain on the
`loose-file` list:

| File                       | Effective / physical |
| -------------------------- | -------------------: |
| `harness-adoption-gate.ts` |            120 / 128 |
| `harness-agent.ts`         |            173 / 183 |
| `harness-benchmark.ts`     |            200 / 220 |
| `harness-scenarios.ts`     |            118 / 127 |
| `harness-voting.ts`        |            215 / 226 |
| `harness.ts`               |            209 / 225 |

Incoming edges: `index.ts` re-exports `./harness.js`,
`./harness-scenarios.js`, and `./harness-adoption-gate.js`.
`harness.ts` star-exports `./harness-agent.js`,
`./harness-voting.js`, and `./harness-benchmark.js`.
`harness-scenarios.ts` and `harness-adoption-gate.ts` import
`./harness.js`. `foundation/foundation-discovery-contracts.ts`
imports `../harness-agent.js`.
`scripts/harness-benchmark-report.mjs` loads
`packages/validator/src/harness-benchmark.ts` and the matching
`dist` path. No relative import from outside
`packages/validator/src` targets these files. Outgoing edges that
leave the family import `@intentloom/protocol` only.
Root export names stay 229. Package export keys stay 22.
`cyclesForRoot` on `packages/validator/src` is empty in both modes.
`pnpm deps:check` reports 0 layer violations.

Existing tests already lock the public contracts through
`@intentloom/validator`, including
`tests/harness-protocol.test.ts`,
`tests/harness-agent.test.ts`,
`tests/harness-voting.test.ts`,
`tests/harness-scenarios.test.ts`,
`tests/harness-benchmark.test.ts`,
`tests/harness-adoption-gate.test.ts`,
`tests/harness-evidence-contract.characterization.test.ts`,
`tests/harness-benchmark-report.test.ts`,
`tests/foundation-discovery.test.ts`,
`tests/validator-root-export-surface.characterization.test.ts`,
`tests/validator-neutron.topology.test.ts`,
`tests/parser-security.test.ts`, and
`tests/markdown-link-targets.test.ts`. On this baseline,
`pnpm typecheck` passed and those 13 files passed 114 tests.
The markdown-link suite still holds the 14 equivalence cases and
both ReDoS tests. `validateHarnessBenchmarkResult` remains the
88-line residual named in section 3.

L3 Stage B moved the six harness modules into
`packages/validator/src/harness/` with `git mv`. The moved files
are byte-identical to the Stage A sources. The root barrel,
Foundation discovery import, and harness benchmark report paths
were retargeted. The six corresponding `loose-file` rows were
removed. Root TypeScript files besides `index.ts` went from 24 to 18. Root names stayed 229. Export keys stayed 22. Neutron R4C
topology stayed frozen. `validateHarnessBenchmarkResult` stayed
the deferred 88-line residual.

L3 merged as
[PR #800](https://github.com/vitala89/Intentloom/pull/800) on
`487bcfa0`. Verify Main on that SHA succeeded for CodeQL, Ubuntu
Node 22, Documentation, and Desktop Rust. Automatic Compatibility
did not start and is not treated as passed. Desktop SEA macOS and
both macOS harness benchmark jobs on the L3 pull request cancelled
with `runner_id` 0 and are not treated as passed.

L4 Stage A on `487bcfa0` recorded the eight extension modules
before any production move. The validator root holds 18 tracked
TypeScript files besides `index.ts`. The eight extension files
remain on the `loose-file` list:

| File                         | Effective / physical |
| ---------------------------- | -------------------: |
| `desktop-extension.ts`       |            281 / 289 |
| `extension-inspection.ts`    |            342 / 385 |
| `extension-resolution.ts`    |            170 / 191 |
| `extension-sandbox.ts`       |            135 / 142 |
| `extension-update-review.ts` |            190 / 199 |
| `extension-update.ts`        |              76 / 80 |
| `extension.ts`               |              28 / 30 |
| `external-skill-import.ts`   |            155 / 165 |

Incoming edges: `index.ts` re-exports `./extension.js`,
`./desktop-extension.js`, `./external-skill-import.js`,
`./extension-inspection.js`, and `./extension-resolution.js`.
`extension-inspection.ts` imports `./extension.js` and star-exports
`./extension-sandbox.js`. `extension-resolution.ts` imports
`./extension-inspection.js` and star-exports `./extension-update.js`.
`extension-update.ts` imports `./extension-inspection.js` and
`./extension-update-review.js`. `extension-update-review.ts`
imports `./extension-inspection.js`. No relative import from
outside `packages/validator/src` targets these files. Outgoing
edges that leave the family: `extension.ts` and
`extension-inspection.ts` import
`./artifact-validation/artifact-validation-contracts.js`.
`extension-inspection.ts`, `extension-resolution.ts`,
`extension-sandbox.ts`, `extension-update-review.ts`,
`extension-update.ts`, and `external-skill-import.ts` import
`@intentloom/protocol`. `desktop-extension.ts` and `extension.ts`
have no protocol import. Package export keys stay
22 and do not name these files. Root export names stay 229.
`cyclesForRoot` on `packages/validator/src` is empty in both
modes. `pnpm deps:check` reports 0 layer violations.

Existing tests already lock the public contracts through
`@intentloom/validator`, including
`tests/extension-inspection.test.ts`,
`tests/extension-resolution.test.ts`,
`tests/extension-sandbox.test.ts`,
`tests/extension-schema.test.ts`,
`tests/extension-update.test.ts`,
`tests/extension-health.test.ts`,
`tests/extension-removal.test.ts`,
`tests/desktop-extension-host.test.ts`,
`tests/unit/desktop/desktop-extension-settings.test.ts`,
`tests/external-skill-import.test.ts`,
`tests/validator-root-export-surface.characterization.test.ts`,
`tests/validator-neutron.topology.test.ts`,
`tests/parser-security.test.ts`, and
`tests/markdown-link-targets.test.ts`. On this baseline,
`pnpm typecheck` passed and those 14 files passed 100 tests.
`tests/validator-capability-grant.characterization.test.ts`
passed 4 tests. The
markdown-link suite still holds the 14 equivalence cases and
both ReDoS tests. `inspectExtensionManifestDocument` remains
the deferred 114-line residual named in section 3.

L4 Stage B moved the eight extension modules into
`packages/validator/src/extension/` with `git mv`. Six of the
moved files are byte-identical to the Stage A sources.
`extension.ts` and `extension-inspection.ts` retargeted their
artifact-validation contract imports. The root barrel was
retargeted. The eight corresponding `loose-file` rows were
removed. Root TypeScript files besides `index.ts` went from 18
to 10. Root names stayed 229. Export keys stayed 22. Neutron R4C
topology stayed frozen. `inspectExtensionManifestDocument` stayed
the deferred 114-line residual.

L4 merged as
[PR #801](https://github.com/vitala89/Intentloom/pull/801) on
`3b57cfb2`. Verify Main on that SHA succeeded for CodeQL, Ubuntu
Node 22, Documentation, and Desktop Rust. Governance and
Desktop SEA Ubuntu, macOS, and Windows succeeded on the L4 pull
request. Automatic Compatibility did not start and is not
treated as passed.

L5 Stage A on `3b57cfb2` recorded the six remaining singleton
root modules before any production move. The validator root
holds 10 tracked TypeScript files besides `index.ts`. All 10
remain on the `loose-file` list, including the four section 4
root files that stay:

| File                           | Effective / physical |
| ------------------------------ | -------------------: |
| `approved-apply.ts`            |            207 / 223 |
| `knowledge-provider.ts`        |            213 / 236 |
| `task-routing.ts`              |            115 / 124 |
| `curated-catalog-entry.ts`     |                1 / 1 |
| `graph-provider-entry.ts`      |                1 / 1 |
| `nx-graph-entry.ts`            |                1 / 1 |
| `model-adapter.ts`             |            268 / 282 |
| `engineering-assessment.ts`    |                1 / 1 |
| `engineering-quality.ts`       |                1 / 1 |
| `engineering-quality-entry.ts` |                1 / 1 |

Incoming edges: `index.ts` re-exports `./task-routing.js`,
`./knowledge-provider.js`, and `./approved-apply.js`.
`neutron/mutation/neutron-mutation.ts` imports
`../../approved-apply.js`.
`tests/validator-neutron.topology.test.ts` names
`packages/validator/src/approved-apply.ts` as the recorded
outside Neutron target. `curated-catalog-entry.ts`,
`graph-provider-entry.ts`, and `nx-graph-entry.ts` have no
incoming validator source edge. No relative import from
outside `packages/validator/src` targets these files.
Outgoing edges that leave the family: `approved-apply.ts`,
`knowledge-provider.ts`, and `task-routing.ts` import
`@intentloom/protocol`. `curated-catalog-entry.ts` star-exports
`./engineering-quality/curated-catalog.js`.
`graph-provider-entry.ts` star-exports
`./engineering-quality/graph-provider.js`. `nx-graph-entry.ts`
star-exports `./engineering-quality/nx-graph.js`. Package
export keys stay 22 and do not name these files. Root export
names stay 229. `index.ts` measures 29 / 29. `cyclesForRoot`
on `packages/validator/src` is empty in both modes.
`pnpm deps:check` reports 0 layer violations. Unrelated
naming exceptions stay: validator `dumping-ground` rows for
`engineering-assessment/common.ts` and
`engineering-quality/common.ts`.

Existing tests already lock the public contracts through
`@intentloom/validator`, including
`tests/task-routing.test.ts`,
`tests/knowledge-provider.test.ts`,
`tests/engineering-quality-curated-catalog.test.ts`,
`tests/engineering-quality-graph-provider.test.ts`,
`tests/engineering-quality-nx-graph.test.ts`,
`tests/approved-apply-gate.test.ts`,
`tests/approved-apply-engine.test.ts`,
`tests/neutron-mutation-contracts.test.ts`,
`tests/neutron-mutation-preflight.test.ts`,
`tests/validator-root-export-surface.characterization.test.ts`,
`tests/validator-neutron.topology.test.ts`,
`tests/parser-security.test.ts`,
`tests/markdown-link-targets.test.ts`, and
`tests/validator-artifact-parse.characterization.test.ts`.
On this baseline, `pnpm typecheck` passed and those 14 files
passed 138 tests. The markdown-link suite still holds the 14
equivalence cases and both ReDoS tests.

L5 Stage B moved the six singleton modules into
`packages/validator/src/approved-apply/`,
`knowledge-provider/`, `task-routing/`, `curated-catalog/`,
`graph-provider/`, and `nx-graph/` with `git mv`.
`approved-apply.ts`, `knowledge-provider.ts`, and
`task-routing.ts` are byte-identical to the Stage A sources.
The three entry files retargeted their engineering-quality
re-exports. The root barrel, Neutron mutation import, and
topology outside-target path were retargeted. All ten remaining
validator `loose-file` rows were removed. Unrelated
`dumping-ground` rows stay. Root TypeScript files besides
`index.ts` went from 10 to 4 and are exactly the section 4
files. Root names stayed 229. Export keys stayed 22. Neutron
R4C directory lists, mutation-stage files, cross-subfeature
edges, mutation-stage edges, private helper names, and export
keys stayed. `index.ts` measures 29 / 29.

L5 VR evidence on this branch: VR-01 barrel 29 / 29 and 229
names; VR-02 four section 4 root files and no new exception;
VR-03 topology test passed after the approved-apply path
retarget, with frozen Neutron invariants unchanged; VR-04 no
new `index.ts`; VR-05 `cyclesForRoot` empty in both modes and
`collectDependencyReport` recorded 0 validator layer
violations; VR-06 parse, security, and markdown-link fixtures
unchanged, including 14 equivalence cases and both ReDoS tests;
VR-07 remaining relative validator `src` import is the private
markdown-links helper; VR-08 `pnpm verify` passed 527 files
and 4112 tests, 3 skipped, with no new dependency and P4
unstarted; VR-09 the 22-key export map equals section 6. L5 merged as
[PR #802](https://github.com/vitala89/Intentloom/pull/802) on
`72366ccd`. The P3 gate is [section 15](#15-p3-gate--final-stabilization-audit).

B2 forecast: `createArtifactValidator` is 395 effective lines today.
After B0 and B1 remove parse and schema-catalog work, the remaining
orchestrator must still be split by named semantic checks so no
resulting function exceeds 80 lines. The leaf files stay under 400 / 700. Check order in section 3 stays.

No B0–B3 destination file imports `packages/validator/src/index.ts`.
The barrel re-exports those leaves. A leaf that imported the barrel
would recreate a cycle and fail VR-05.

### B0 destinations

| Destination                                        | Ownership                                                                                                | Depends on                         | Forecast effective / physical | Largest function                  |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------- | --------------------------------- |
| `artifact-validation/artifact-validation-issue.ts` | `issue`, `invalidResult`                                                                                 | `artifact-validation-contracts.ts` | 35 / 42                       | `invalidResult` 16                |
| `artifact-validation/artifact-validation-parse.ts` | `ParserFailure`, `documentDepth`, `parseYaml`, `skillParts`, `safeParse`, document size and depth limits | `yaml`, contracts                  | 80 / 95                       | `safeParse` 17                    |
| `artifact-validation/markdown-links.ts`            | `findMarkdownLinkTargets`, moved from root `markdown-links.ts`                                           | none                               | 34 / 63                       | `findMarkdownLinkTargets` 33 / 43 |

Measured current sizes used for those forecasts: `issue` 7,
`invalidResult` 16, `safeParse` 17, `documentDepth` 13, `parseYaml` 16,
`skillParts` 5, and `markdown-links.ts` 34 effective / 63 physical.

B0 edges: parse imports contracts and `yaml`; issue imports contracts;
markdown-links imports nothing. None of the three leaves imports
`index.ts`. `index.ts` imports the three leaves and keeps the public
functions. `invalidResult` currently reads `schemaIds`, which stay in
`index.ts` until B1. B0 therefore passes the already computed
`schemaId` into private `invalidResult`. The public
`ArtifactValidationResult.schemaId` value stays
`schemaIds[input.artifactType]`. The issue leaf does not import the
barrel to read `schemaIds`.

B0 Stage A keeps `tests/markdown-link-targets.test.ts` as an executable
behavioral suite. Stage B updates the test import and the `index.ts`
import to the moved module. The suite keeps:

- all fourteen reference-regex equivalence cases, including empty,
  whitespace-only, titled, adjacent, nested-looking, and unterminated
  links;
- the CodeQL `js/polynomial-redos` attack shape
  `"](" + "](!".repeat(50_000)`, expecting `[]` in under 1,000 ms;
- the no-closing-paren shape `"[x](" + " ".repeat(200_000)`, expecting
  `[]` in under 1,000 ms.

Do not replace those assertions with a filesystem existence check.
Do not run the polynomial reference regex on the pathological inputs.

B0 also characterizes parse failures: `document-too-large`,
`json-malformed`, `yaml-malformed`, `yaml-duplicate-key`,
`yaml-unsafe-tag`, `skill-frontmatter-malformed`, `document-cycle`,
and `document-too-deep`.

### B1 destinations

| Destination                                                 | Ownership                                                                            | Depends on                                                       | Forecast effective / physical | Largest function |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------- | ----------------------------- | ---------------- |
| `artifact-validation/artifact-validation-schema-catalog.ts` | `SchemaCatalogError`, schema ids and files, catalog load, `fieldPath`, `schemaIssue` | `ajv`, `node:fs/promises`, `node:path`, issue helpers, contracts | 130 / 150                     | catalog load 36  |

B1 edges: schema-catalog imports issue helpers and contracts. It does
not import `index.ts`. `index.ts` re-exports `SchemaCatalogError` and
calls the catalog loader from `createArtifactValidator`.

B1 Stage A fixtures: missing schema file currently
`schema-catalog-invalid`, invalid JSON schema `schema-catalog-invalid`,
non-local `$ref` `schema-reference-not-local`, then Ajv structural
mapping for `additionalProperties`, `required`, `type`, and other
keywords. Error sort order stays `fieldPath:keyword`. Stage A records
that `schema-catalog-missing` is declared and unused. B1 does not start
throwing that unused code.

### B2 destinations

| Destination                                           | Ownership                              | Depends on                                        | Forecast effective / physical | Largest function                    |
| ----------------------------------------------------- | -------------------------------------- | ------------------------------------------------- | ----------------------------- | ----------------------------------- |
| `artifact-validation/artifact-validation-factory.ts`  | `createArtifactValidator` orchestrator | parse, issue, schema-catalog, semantic, contracts | 110 / 125                     | `validate` about 74 after the split |
| `artifact-validation/artifact-validation-semantic.ts` | named semantic checks in current order | parse, issue, markdown-links, contracts           | 290 / 310                     | `validateAgentSkillSemantics` 66    |

B2 edges: factory imports parse, issue, schema-catalog, and semantic.
Semantic imports `skillParts` from parse, `findMarkdownLinkTargets`
from `markdown-links.ts`, and the issue helpers. Neither file imports
`index.ts`. Agent-skill semantics currently call both of those B0
leaves; omitting either edge would send the extracted module back to
the barrel or change skill-reference collection.

Named semantic functions, in the current call order. The numbers are
the current `index.ts` block sizes that Stage A measures:

1. `validateAifConfigSemantics` (43)
2. `validateMetadataDestinationSemantics` (24)
3. `validateManifestDuplicateSemantics` (18)
4. `validateContextPackSemantics` (17)
5. `validateLifecycleTransitionSemantics` (59)
6. `validateFeatureBriefReferenceSemantics` (12)
7. `validateRelatedFeatureSemantics` (21)
8. `validateRelatedFilesSemantics` (17)
9. `validateAgentSkillSemantics` (66 effective / 67 physical)

The current `validate` method is 352 effective lines. Removing those
nine blocks leaves about 74 lines in the orchestrator, which is inside
the 80-line function budget.

B2 Stage A fixtures: one accepted document per artifact type, then one
rejected document per semantic code in section 3, including
`profile-unsupported`, `adapter-capability-unsupported`,
`workflow-unsupported`, `metadata-duplicate-destination`,
`manifest-duplicate-adapter`, `manifest-duplicate-source`,
`context-path-set-overlap`, `lifecycle-transition-invalid`,
`feature-reference-missing`, `related-file-missing`,
`skill-directory-name-mismatch`, the aif-catalog section and
non-trigger codes, and `skill-reference-escape`. Existing
`tests/schema-validation.test.ts`, `tests/semantic-validation.test.ts`,
and `tests/parser-security.test.ts` count when they already lock the
same code and message.

### B3 destinations

| Destination                                              | Ownership                                                                                                                                                                                                                        | Depends on                                | Forecast effective / physical | Largest function      |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | ----------------------------- | --------------------- |
| `artifact-validation/artifact-validation-diagnostics.ts` | `ArtifactValidationError`, `validateSkillSet`, `Diagnostic`, `validateSkillDocuments`, `validateConfigDocument`, `validateGeneratedFiles`, `validateManifest`, `validateCanonicalReferences`, `validateExtensionCapabilityGrant` | factory, issue, core, protocol, contracts | 220 / 250                     | `validateSkillSet` 38 |

Measured current sizes: `ArtifactValidationError` 8, `validateSkillSet`
38, `validateSkillDocuments` 26, `validateConfigDocument` 13,
`validateGeneratedFiles` 37, `validateManifest` 16,
`validateCanonicalReferences` 14, `validateExtensionCapabilityGrant` 35.

B3 edges: diagnostics imports the factory, issue helpers, contracts,
`@intentloom/core`, and `@intentloom/protocol`. It does not import
parse helpers or `index.ts`. After B3, `index.ts` is a re-export barrel
plus the remaining star exports.

B3 Stage A fixtures: `tests/validator.test.ts` cases for duplicate and
malformed skills, invalid config, conflicting destinations, and broken
canonical references; generated-file order `path-traversal`,
`conflicting-destination`, `missing-source-attribution`,
`stale-generated-checksum`; capability-grant cases for undeclared
filesystem, process, and network grants.

L5 leaves the four section 4 root files besides `index.ts`. Because
that count is at most eight, L5 removes every validator `loose-file`
row.

```mermaid
flowchart LR
  B0 --> B1 --> B2 --> B3 --> S1
  S1 --> R1
  S1 --> R2
  R1 --> L1
  R2 --> L1
  L1 --> L2 --> L3 --> L4 --> L5
```

## 9. Alternatives

| Option                                                                  | Result                                                                                        |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Add subpaths and leave `index.ts` in place                              | Relative imports can move, and the barrel stays at 787 lines. Rejected. VR-01 fails.          |
| Thin the barrel and leave the 41 loose root files                       | Meets the line budget and misses the source layout. Rejected. VR-02 fails.                    |
| Publish `neutron-runtime-helpers` as a subpath                          | Widens the public surface and breaks the private-helper topology rule. Rejected.              |
| Move Neutron files into new directories                                 | Breaks the R4C allowlists. Rejected.                                                          |
| Re-export `nonEmpty`, `finiteInt`, and `oneOf` from `./neutron-runtime` | Changes the public Neutron surface and the 229-name set. Rejected. VR-01 and R4C fail.        |
| Import the private helper from application after R1                     | Leaves a relative import into validator `src`. Rejected. VR-07 fails.                         |
| Replace markdown-link tests with a filesystem assertion                 | Drops the ReDoS and equivalence checks. Rejected.                                             |
| Drop currently public helper names                                      | Changes the export-name set. Rejected. VR-01 fails.                                           |
| Give every extracted module a package subpath                           | Unnecessary public surface. Rejected. Only uncovered public relative-import targets get keys. |
| Split every residual function over 80 lines in this program             | Larger than the barrel gate and touches frozen Neutron validators. Deferred.                  |
| Keep `createArtifactValidator` as one extracted function                | The leaf would ship a 395-line function. Rejected.                                            |
| This sequence                                                           | Barrel split first, then export map, retarget, and layout. Proposed.                          |

## 10. Security, validation semantics, and accessibility

The trust boundary does not move. Callers still pass untrusted
documents, generated files, and Neutron payloads. Validators stay
fail-closed. The risk in a move is a branch that used to reject and
then accepts the payload. Stage A locks the rejection message and
check order before the move.

Schema catalog load stays on the caller-supplied root. No slice adds a
network call, a credential store, or telemetry. Neutron validators
still do not read the filesystem.

Privacy impact is none: no new field is serialized. Accessibility
impact is none: this package has no interactive surface, so
[Accessibility](../../governance/ACCESSIBILITY.md) has no UI criterion
to apply.

`aif-security-review` applies to implementation slices because
validation is a security boundary. This design records the current
fail-closed order and does not change it.

## 11. Characterization tests and architecture ratchets

Reuse existing checkers. Do not add a second cycle engine.

| Ratchet           | What it locks                                                                              | What it must not do                                         |
| ----------------- | ------------------------------------------------------------------------------------------ | ----------------------------------------------------------- |
| Barrel budget     | `index.ts` ends at or below 400 / 700 and the grandfathered baseline only shrinks          | Do not raise the ceiling                                    |
| Export names      | Root names equal the 229-name baseline                                                     | Do not snapshot private helpers that are not exported today |
| Neutron topology  | Existing `tests/validator-neutron.topology.test.ts` stays, except the S1 export-map update | Do not widen allowlists                                     |
| Cycles and layers | `cyclesForRoot` and `collectDependencyReport` stay empty for validator                     | Do not add a dependency exception                           |
| Loose files       | Validator `loose-file` rows only shrink, then disappear at L5                              | Do not add a new root file while over eight                 |
| New-file budgets  | New validator files use 400 / 700 and functions use 80                                     | Do not add an exact-file allowlist                          |

Stage A characterization, added only after this design is approved:

- root export-name list of 229 names;
- artifact parse, schema, and semantic rejection fixtures with code,
  message, and order;
- generated-file diagnostic order;
- schema catalog error codes;
- Neutron topology, unchanged until S1 updates `PACKAGE_EXPORTS`;
- `tests/markdown-link-targets.test.ts` fourteen equivalence cases and
  both ReDoS timing checks, kept executable through B0 and later
  layout; B0 does not replace those assertions with a filesystem
  existence check;
- `tests/neutron-tool-router.characterization.test.ts` fail-closed
  malformed-invocation and authorization cases, kept executable
  through R1, plus the invocation helper messages named in section 5.

Existing tests count when they already lock the same message:
`tests/validator.test.ts`, `tests/schema-catalog.test.ts`,
`tests/schema-validation.test.ts`, `tests/semantic-validation.test.ts`,
`tests/parser-security.test.ts`, `tests/markdown-link-targets.test.ts`,
`tests/neutron-tool-router.characterization.test.ts`, and the Neutron
validator suites.

## 12. SWOT, RACI, RAID, and Owner decision

**Strengths.** Validator cycles are already gone. Neutron topology is
an executable allowlist. Ten export keys already exist. The barrel is
787 lines, smaller than the original protocol barrel.

**Weaknesses.** `index.ts` still owns artifact validation and a
395-line function. Forty-one loose files sit beside it. Application
still imports a private Neutron helper.

**Opportunities.** The P2 barrel, subpath, retarget, and layout
sequence applies here with a smaller public surface.

**Threats.** A layout pull request that forgets a relative import
fails typecheck. A split of `createArtifactValidator` that reorders
semantic checks fails characterization. Publishing a private helper
would undo R4C.

**Decision requested.** Approve this design so later implementation
pull requests may start at B0. This pull request still does not
implement.

| Decision        | When to choose it                                                                    | Effect                                                |
| --------------- | ------------------------------------------------------------------------------------ | ----------------------------------------------------- |
| Approve         | VR-01–VR-09, slice order, section 6 export map, frozen Neutron R4C, Stage A/B        | Authorizes separate implementation PRs starting at B0 |
| Request changes | A slice, export key, or topology rule is wrong or incomplete                         | Design PR stays open; no implementation               |
| Reject          | Prefer leaving the god barrel, or require a topology-test change in the same program | P3 stays unstarted                                    |

| Deliverable                     | Responsible     | Accountable   | Consulted            | Informed    |
| ------------------------------- | --------------- | ------------- | -------------------- | ----------- |
| This design                     | AI coding agent | Project Owner | Independent reviewer | Maintainers |
| Each later implementation slice | AI coding agent | Project Owner | Independent reviewer | Maintainers |

One person may hold more than one role. The Owner merges. The
independent reviewer reads the characterization plan and this design.
No personal names are assigned.

```text
Risk: A B2 split reorders semantic checks or changes a diagnostic message.
Cause: Extracting named checks from createArtifactValidator.
Potential impact: Fail-open validation or a silent contract change.
Likelihood: low if Stage A locks code, message, and order.
Severity: high
Mitigation: Characterize before the split. Keep the section 3 order.
Contingency: Revert the slice.
Responsible: Independent reviewer.
Trigger: A Stage A fixture changes code, message, or order.
Status: closed by the P3 gate on `72366ccd`.
```

```text
Risk: Application keeps importing neutron-runtime-helpers after R1, or R1 changes helper messages.
Cause: The helper is private. Only `isObject` is publicly exported.
Potential impact: VR-07 fails, a new public helper key appears, or tool authorization accepts a payload it used to reject.
Likelihood: medium if R1 treats the helper as a subpath target or rewrites a copied check.
Severity: high
Mitigation: Import public `isObject` from `./engineering-assessment`. Copy `nonEmpty`, `finiteInt`, and `oneOf` with the current bodies. Keep the router characterization tests.
Contingency: Revert R1.
Responsible: Independent reviewer.
Trigger: A new validator export key, a remaining relative helper import, or a changed invocation rejection.
Status: closed. R1 merged as PR #796. The P3 gate rechecked VR-07 on `72366ccd`.
```

Issue: none open against this validator baseline.

Dependencies: P2 completion on `main`, this design, and later Owner
approval. Implementation does not start from this pull request.

## 13. Residuals, rollback, and completion

These stay outside the P3 barrel gate unless a later approved slice
names them:

- Neutron validators over 80 lines, inside the frozen tree.
- Engineering-quality and engineering-assessment functions over 80
  lines.
- `inspectExtensionManifestDocument` at 114 lines.
- `validateHarnessBenchmarkResult` at 88 lines.
- The two existing engineering context barrels.
- `engineering-assessment/common.ts` and
  `engineering-quality/common.ts`.

Rollback of any later implementation slice is `git revert` of that
pull request. There is no data migration. Partial progress is safe
while the root re-exports every moved name. Do not revert the Neutron
topology in order to finish a slice.

P3 is complete when VR-01 through VR-09 hold on `main`, the
`index.ts` quality exception is gone, the validator `loose-file`
exceptions are gone, the final barrel is at or below 400 / 700 on a
fresh `measureProductionSource` reading, and `DUTY_WATCH.md` records
the implementation handoff.

**P3 gate (2026-12-29):** those criteria hold on `main`
`72366ccd3c579f69ed7113f7ce5109817e2c5f38` after
[PR #802](https://github.com/vitala89/Intentloom/pull/802). The
evidence matrix is [section 15](#15-p3-gate--final-stabilization-audit).
The audit merged as
[PR #803](https://github.com/vitala89/Intentloom/pull/803) on
`61860ad0`. P3 is complete.

## 14. What this pull request does not do

This pull request records the P3 design and the P2 gate evidence. It
does not move source, add a subpath, add production tests, add a
runtime dependency, start B0, or merge itself. Implementation waits
for independent architectural review and Project Owner approval.

## 15. P3 gate — final stabilization audit

Status: **PASS** on the measured criteria. Audited on 2026-12-29
against remote `main`
`72366ccd3c579f69ed7113f7ce5109817e2c5f38` (merge of
[PR #802](https://github.com/vitala89/Intentloom/pull/802)). This
section is documentation only. It does not start P4 through P6,
Undo U4, Desktop Undo U5, AFS-6, Meridian, or a release. The audit
merged as [PR #803](https://github.com/vitala89/Intentloom/pull/803)
on `61860ad0`. P3 is complete.

### 15.1 Preflight

| Gate                                    | Result                                                                                                                                                                                                                                                                                                                                                                     |
| --------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Remote `main` SHA                       | PASS — `72366ccd3c579f69ed7113f7ce5109817e2c5f38`                                                                                                                                                                                                                                                                                                                          |
| Clean working tree                      | PASS — empty `git status --porcelain` at audit start                                                                                                                                                                                                                                                                                                                       |
| Final implementation                    | PASS — PR #802 merged 2026-12-29T14:10:26Z                                                                                                                                                                                                                                                                                                                                 |
| Hosted CI on merge commit               | PASS — CI [52538167297](https://github.com/vitala89/Intentloom/actions/runs/52538167297), Documentation [52538167237](https://github.com/vitala89/Intentloom/actions/runs/52538167237), Desktop Rust [52538167207](https://github.com/vitala89/Intentloom/actions/runs/52538167207), CodeQL [52538167466](https://github.com/vitala89/Intentloom/actions/runs/52538167466) |
| PR #802 pre-merge checks                | PASS — Ubuntu Node 22, Governance, both CodeQL analyses, Desktop Rust, and Desktop SEA Ubuntu, macOS, and Windows succeeded on head `ec76c939`                                                                                                                                                                                                                             |
| Automatic Compatibility on merge commit | NOT RUN — no Compatibility run exists for `72366ccd`. The cancelled 2026-12-25 run is not treated as passed                                                                                                                                                                                                                                                                |
| Governance on merge commit              | NOT RUN — Governance runs on pull requests. It passed on PR #802                                                                                                                                                                                                                                                                                                           |
| Desktop SEA on merge commit             | NOT RUN — Desktop SEA ran on the pull request and passed, including macOS                                                                                                                                                                                                                                                                                                  |
| Manual Compatibility dispatch           | NOT RUN                                                                                                                                                                                                                                                                                                                                                                    |

Hosted Ubuntu Node 22 on `main` ran frozen install, typecheck, and
`pnpm test:smoke`. It is not the full local `pnpm verify` gate.

Local environment: Node v22.23.2, pnpm 10.12.4.

### 15.2 VR-01 through VR-09

| ID    | Verdict | Evidence on `72366ccd`                                                                                                                                                                                                                                                                                                                                              |
| ----- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| VR-01 | PASS    | `measureProductionSource` on `packages/validator/src/index.ts` reports 29 effective and 29 physical lines. Runtime `Object.keys` equal the 229-name fixture in `tests/fixtures/validator-root-public-export-names.json`. `tests/validator-root-export-surface.characterization.test.ts` passed.                                                                     |
| VR-02 | PASS    | Tracked root TypeScript files besides `index.ts` are exactly `model-adapter.ts`, `engineering-assessment.ts`, `engineering-quality.ts`, and `engineering-quality-entry.ts`. Validator `loose-file` rows: none. `docs/governance/quality-exceptions.json` has no validator path. No new file-name or quality exception was added.                                    |
| VR-03 | PASS    | `tests/validator-neutron.topology.test.ts` passed. Frozen R4C directory lists, mutation-stage files, cross-subfeature edges, mutation-stage edges, private helper names, and export keys stayed. The export-map assertion equals section 6.                                                                                                                         |
| VR-04 | PASS    | There is no `packages/validator/src/neutron/index.ts`. The only context barrels are `engineering-assessment/index.ts` and `engineering-quality/index.ts`.                                                                                                                                                                                                           |
| VR-05 | PASS    | `cyclesForRoot` on `packages/validator/src` is empty with and without re-exports. `collectDependencyReport` reports 0 layer violations. `pnpm deps:check` passed with 1 grandfathered application cycle and 0 layer violations. `docs/governance/dependency-exceptions.json` has no validator entry. Extracted artifact-validation leaves do not import `index.ts`. |
| VR-06 | PASS    | Parse, schema-catalog, schema-mapping, semantic, skill-semantics, lifecycle, generated-files, diagnostics, capability-grant, `tests/validator.test.ts`, parser-security, and markdown-link suites passed. The markdown-link suite still holds the 14 equivalence cases and both ReDoS tests. `pnpm verify` passed 527 files, 4112 tests, 3 skipped.                 |
| VR-07 | PASS    | A scan of `packages/`, `apps/`, `scripts/`, and `tests/` found no remaining external relative import into a public validator `src` module. The only remaining external relative import is the private helper `tests/markdown-link-targets.test.ts` → `artifact-validation/markdown-links.ts`, which section 7 keeps.                                                |
| VR-08 | PASS    | `pnpm verify` passed on `72366ccd`: typecheck, lint (warnings only), `deps:check`, format check, 527/4112 tests with 3 skipped, build, and `git diff --check`. Validator dependencies stay `@intentloom/core`, `@intentloom/protocol`, `ajv`, and `yaml`. Undo U4, Desktop Undo U5, P4 through P6, and AFS-6 stay unstarted.                                        |
| VR-09 | PASS    | `packages/validator/package.json` `exports` equals the exact 22-key map in section 6. Neutron targets stay.                                                                                                                                                                                                                                                         |

User-requested checks that map onto those criteria:

| Check                                                                | Verdict | Evidence                                                                                  |
| -------------------------------------------------------------------- | ------- | ----------------------------------------------------------------------------------------- |
| Barrel metrics 29/29                                                 | PASS    | `measureProductionSource` → 29 / 29                                                       |
| Exactly four approved root files besides `index.ts`                  | PASS    | section 4 list above                                                                      |
| Exact 229-name runtime export set                                    | PASS    | characterization test and fixture                                                         |
| Exact 22-key package export map                                      | PASS    | `package.json` equals section 6                                                           |
| Zero Validator loose-file exceptions                                 | PASS    | `file-name-exceptions.json`                                                               |
| No Validator barrel quality exception                                | PASS    | `quality-exceptions.json`                                                                 |
| Frozen Neutron R4C invariants                                        | PASS    | topology test                                                                             |
| Zero validator cycles and layer violations                           | PASS    | `cyclesForRoot` and `collectDependencyReport`                                             |
| Preserved validation semantics and characterization tests            | PASS    | focused suites and `pnpm verify`                                                          |
| No remaining external relative imports into public Validator modules | PASS    | scan; private markdown-links helper remains                                               |
| `pnpm verify`                                                        | PASS    | 527 files, 4112 passed, 3 skipped                                                         |
| `pnpm docs:build`                                                    | PASS    | VitePress build completed                                                                 |
| `git diff --check`                                                   | PASS    | clean on the audited tree                                                                 |
| Architecture checks                                                  | PASS    | `pnpm deps:check`, `node scripts/check-file-names.mjs`, topology and export-surface tests |
| Security checks                                                      | PASS    | parser-security, markdown-link ReDoS, skill-semantics, and CodeQL on `72366ccd`           |

### 15.3 Accepted residuals

These stay outside the P3 barrel gate:

- Neutron validators over 80 lines, inside the frozen tree.
- Engineering-quality and engineering-assessment functions over 80 lines.
- `inspectExtensionManifestDocument` at 114 lines.
- `validateHarnessBenchmarkResult` at 88 lines.
- The two existing engineering context barrels.
- `engineering-assessment/common.ts` and `engineering-quality/common.ts`, which remain `dumping-ground` exceptions.
- The test-only relative import of private `artifact-validation/markdown-links.ts`.
- `model-adapter.ts` at 268 / 282, under the hard 400 / 700 limits and over the 250-line preference.

### 15.4 Security follow-ups

`aif-security-review` for this audit: the change is documentation only. No trust boundary, validator, or parser moved.

Accepted security follow-ups, unchanged by P3:

- Agent-skill validation currently accepts malformed percent-encoding such as `references/%zz.md`. `tests/validator-skill-semantics.characterization.test.ts` locks that current behavior. Encoded traversal `references/%2e%2e/secret.md` still fails closed.
- Approved Apply `planDigest` residual, previously recorded on [PR #802](https://github.com/vitala89/Intentloom/pull/802). This documentation recheck reads the current production sources that still match `72366ccd`. It does not change those sources and does not claim a verified vulnerability.

The PR #802 note records that Approved Apply `planDigest` is still any non-empty string. That statement describes the generic Approved Apply validator. Neutron digest enforcement is a separate, later check.

Validator-level Approved Apply checks:

- `validateApprovedApplyPlan` and `validateApprovedApplyRollbackEvidence` in `packages/validator/src/approved-apply/approved-apply.ts` require `planDigest` to be a string whose `trim()` is non-empty. The rejection is `planDigest must be a non-empty string`. These functions do not require `sha256:<64 lowercase hex>` and do not recompute a digest from file bytes.
- `validateApprovedApplyRequest` calls `validateApprovedApplyPlan` and adds no digest-format check.
- A local reproduction against the public validator accepted `planDigest` values `sha256:plan1` and `not-a-digest` on both the plan and rollback-evidence validators, and rejected `" "`. That temporary check was not committed.

Downstream generic Approved Apply enforcement:

- `evaluateApprovedApplyPlan` in `packages/application/src/approved-apply-gate.ts` uses the validated request. It checks expiry, optional `projectStateDigest` equality, and `atomic-commit-approval`. It does not inspect `planDigest` format or content binding.
- `executeApprovedApplyPlan` in `packages/application/src/approved-apply-engine.ts` copies the caller `planDigest` into rollback evidence. It does not recompute that digest.
- `tests/approved-apply-dispatcher-security.characterization.test.ts` still rejects a blank `planDigest`. `tests/neutron-mutation-apply.test.ts` still applies a declared-path plan whose `planDigest` is `sha256:plan1` through `executeApprovedApplyPlan`.

Neutron validator checks, which wrap the same Approved Apply plan:

- `validateNeutronMutationProposal` in `packages/validator/src/neutron/mutation/neutron-mutation.ts` first calls `validateApprovedApplyPlan`, then `assertNeutronMutationDigest(plan.planDigest, "plan.planDigest")`.
- `assertNeutronMutationDigest` in `packages/validator/src/neutron/mutation/neutron-mutation-canonical.ts` requires `NEUTRON_CONTENT_DIGEST_PATTERN` (`/^sha256:[a-f0-9]{64}$/u`). The rejection is `plan.planDigest must be sha256:<64 lowercase hex characters>`.
- The same local reproduction accepted the frozen fixture digest and rejected `sha256:plan1` and `not-a-digest` on `validateNeutronMutationProposal`.
- This Neutron proposal check is a format check. It does not recompute `planDigest` from file bytes.

Neutron downstream digest enforcement:

- `digestContentBoundApplyPlan` in `packages/validator/src/neutron/mutation/review/neutron-mutation-review-digest.ts` computes the canonical plan digest from `projectStateDigest`, `targetRoot`, and file content bindings.
- `assertCanonicalContentBoundPlanDigest` throws `planDigest does not match content-bound file digests` when the supplied value differs. Neutron approval eligibility uses it in `planDigestAligns`. Neutron apply validation maps a mismatch to `plan-digest-mismatch`. Review-artifact digesting also requires the content-bound plan digest.
- `tests/neutron-mutation-review-artifact.test.ts` rejects an opaque well-formed caller digest that does not match the file bindings.

Residual: the generic Approved Apply validator still accepts any non-empty `planDigest`. Neutron mutation proposal validation adds the sha256 format check. Content-bound enforcement lives on Neutron review, approval, and apply paths that have file bindings. The 2026-09 Slice 3 security-review note that no content-bound Approved Apply digest exists is stale for those Neutron paths. This record is a documented residual, not a verified exploit.

Documented earlier residuals that this gate does not close: Desktop adoption crash-safe recovery, external-editor TOCTOU, leftover daemon processes, spawn races, symlink following, and caller-supplied task-id traversal.

### 15.5 What this gate does not do

This audit does not start P4 through P6, Undo U4, Desktop Undo U5, AFS-6, Meridian, or a release. It does not treat skipped Compatibility as passed. The audit merged as [PR #803](https://github.com/vitala89/Intentloom/pull/803). P3 is complete.
