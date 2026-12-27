# Validator package stabilization

**Status.** Proposed. Design-only. This pull request does not implement
P3. Independent architectural review and Project Owner approval are
required before any production change.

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
[Architecture](../../architecture/ARCHITECTURE.md#validator-neutron-layout)
keeps Neutron's validator tree as R4C. Names follow
[Naming conventions](../../governance/NAMING_CONVENTIONS.md) and
[Domain modeling](../../governance/DOMAIN_MODELING.md). Budgets are
[Code quality standards](../../governance/CODE_QUALITY_STANDARDS.md)
sections 3 to 5. The program row is
[P3](../../architecture/packages-stabilization/ratchets-and-completion.md#13-other-packages-not-modified-in-p1a).

P2 protocol stabilization is recorded separately. This design does not
reopen P2 slices.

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
catalog: `schema-catalog-missing`, `schema-catalog-invalid`, or
`schema-reference-not-local`. Schema `$ref` values that are not local
are rejected before compile.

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
`neutron/runtime/neutron-runtime-helpers.ts`. That module is private
R4C implementation. R1 retargets that consumer onto the public Neutron
runtime or mutation subpath that already exposes the needed validator,
or onto a same-package public helper already re-exported by the root.
It does not add a `./neutron-runtime-helpers` key.

Tests that import `index.ts` by relative path move to
`@intentloom/validator`. Tests that import `markdown-links.ts` keep a
filesystem assertion or import through the artifact-validation module
only if that module already exports `findMarkdownLinkTargets`. The
helper stays unpublished. The checker-execution test moves to
`@intentloom/validator/engineering-quality`.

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
with the subpath specifier. No other edit.

Every slice runs `cyclesForRoot` (import-only and re-export-inclusive)
and `collectDependencyReport` after Stage B. Any validator SCC or
layer violation blocks the merge.

| Slice | Work                                                                      | Depends on |
| ----- | ------------------------------------------------------------------------- | ---------- |
| B0    | Extract parse helpers and `markdown-links.ts` into `artifact-validation/` | —          |
| B1    | Extract schema-catalog load, `SchemaCatalogError`, and structural mapping | B0         |
| B2    | Split `createArtifactValidator` semantic checks in current order          | B0, B1     |
| B3    | Extract remaining `index.ts` diagnostics and capability grant             | B0, B2     |
| S1    | Set `exports` to the section 6 map and update topology                    | B3         |
| R1    | Retarget application relative imports, including the private helper       | S1         |
| R2    | Retarget test relative imports                                            | S1         |
| L1    | Move foundation and related contract modules                              | R1, R2     |
| L2    | Move inception modules                                                    | L1         |
| L3    | Move harness modules                                                      | L2         |
| L4    | Move extension modules                                                    | L3         |
| L5    | Move remaining singleton root modules and drop loose-file rows            | L4         |

Order: B0 to B3, then S1, R1, R2, L1 to L5.

B2 forecast: `createArtifactValidator` is 395 effective lines today.
After B0 and B1 remove parse and schema-catalog work, the remaining
orchestrator must still be split by named semantic checks so no
resulting function exceeds 80 lines. The leaf files stay under 400 / 700. Check order in section 3 stays.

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

| Option                                                      | Result                                                                                        |
| ----------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Add subpaths and leave `index.ts` in place                  | Relative imports can move, and the barrel stays at 787 lines. Rejected. VR-01 fails.          |
| Thin the barrel and leave the 41 loose root files           | Meets the line budget and misses the source layout. Rejected. VR-02 fails.                    |
| Publish `neutron-runtime-helpers` as a subpath              | Widens the public surface and breaks the private-helper topology rule. Rejected.              |
| Move Neutron files into new directories                     | Breaks the R4C allowlists. Rejected.                                                          |
| Drop currently public helper names                          | Changes the export-name set. Rejected. VR-01 fails.                                           |
| Give every extracted module a package subpath               | Unnecessary public surface. Rejected. Only uncovered public relative-import targets get keys. |
| Split every residual function over 80 lines in this program | Larger than the barrel gate and touches frozen Neutron validators. Deferred.                  |
| Keep `createArtifactValidator` as one extracted function    | The leaf would ship a 395-line function. Rejected.                                            |
| This sequence                                               | Barrel split first, then export map, retarget, and layout. Proposed.                          |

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
- Neutron topology, unchanged until S1 updates `PACKAGE_EXPORTS`.

Existing tests count when they already lock the same message:
`tests/validator.test.ts`, `tests/schema-catalog.test.ts`,
`tests/schema-validation.test.ts`, `tests/semantic-validation.test.ts`,
`tests/parser-security.test.ts`, and the Neutron validator suites.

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
Status: open until P3 completes.
```

```text
Risk: Application keeps importing neutron-runtime-helpers after R1.
Cause: The helper is private and currently has one application consumer.
Potential impact: VR-07 fails, or a new public helper key appears.
Likelihood: medium if R1 treats the helper as a subpath target.
Severity: medium
Mitigation: Retarget to an existing public Neutron validator. Do not add a key.
Contingency: Revert R1.
Responsible: Independent reviewer.
Trigger: A new validator export key or a remaining relative helper import.
Status: open until R1 merges.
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
the implementation handoff. Until then, `PROJECT_STATE.md` says this
design is in review.

## 14. What this pull request does not do

This pull request records the P3 design and the P2 gate evidence. It
does not move source, add a subpath, add production tests, add a
runtime dependency, start B0, or merge itself. Implementation waits
for independent architectural review and Project Owner approval.
