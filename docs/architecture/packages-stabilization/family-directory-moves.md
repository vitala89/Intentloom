### P1F — directory moves of families that are already split

[Packages stabilization index](README.md)

Order, one family per PR, after P1E for that family: feature-intent,
harness, extension inspection (not apply), engineering-assessment (only if
a consumer change is actually needed; the directory already exists),
bounded-execution read side, continuous-loop read side, foundation files
that are outside the two cycles, inception files outside the viewmodel
cycle.

Each PR lists the exact files in its body. Expected import updates are the
family's own relative imports plus barrel re-exports. No behavior edits.

#### P1F.1 — feature intent

Merged as PR #580 (`2451dc01faac9c12ece874c13bf3fe1918e86f9f`). P1F.2
is the following subsection.

Nine Feature Intent modules moved from `packages/application/src/` into
`packages/application/src/feature-intent/` with their filenames unchanged:
`feature-intent-create.ts`, `feature-intent-fixtures.ts`,
`feature-intent-impact.ts`, `feature-intent-plan.ts`,
`feature-intent-scope.ts`, `feature-intent-w10.ts`,
`feature-intent-workspace.ts`, `feature-intent-workspace-cli.ts`, and
`feature-intent-workspace-viewmodel.ts`. `planFeature` stays in
`index.ts`. Public names still leave the application root through
`foundation-flow.ts` re-exporting `feature-intent/feature-intent-w10.ts`.

Retained at `packages/application/src/`: `task-routing.ts` and
`skill-markdown.ts`. Feature Intent does not import either file.
`task-routing.ts` is re-exported by the application root, and protocol
and validator keep their own task-routing modules. `skill-markdown.ts`
is imported by `parseSkillProgressive` in `index.ts`.

Import-only cycles stay the five components in section 5. Feature
Intent is not a member of them. Counting `export … from`, there are
still six components. The component that contains `index.ts` stays at
29 files. No file joined or left because of the directory move.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
The Approved Apply cycle, the foundation and inception pairs, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged. Feature Intent still does not import the filesystem port
through `index.ts`.

#### P1F.2 — harness

Merged as PR #581 (`e44f24fe282a186d662ee8b71cfa16cecd37bc05`). P1F.3
is the following subsection.

Sixteen Harness modules moved from `packages/application/src/` into
`packages/application/src/harness/` with their filenames unchanged:
`harness.ts`, `harness-adoption-gate.ts`, `harness-agent.ts`,
`harness-agent-fake.ts`, `harness-agent-result.ts`,
`harness-benchmark.ts`, `harness-benchmark-fixtures.ts`,
`harness-benchmark-sample.ts`, `harness-comparison.ts`,
`harness-runner.ts`, `harness-sandbox.ts`, `harness-scenarios.ts`,
`harness-state.ts`, `harness-surfaces.ts`, `harness-voting.ts`, and
`harness-voting-metrics.ts`. Public names still leave the application
root. `index.ts` re-exports `harness/harness-adoption-gate.ts` and
`harness/harness.ts`. `harness.ts` still re-exports the other Harness
modules except the adoption gate, which stays a direct root re-export.

Retained at `packages/application/src/`: `external-skill-import.ts`.
No Harness module imports it. It normalizes external skill import
requests and is re-exported by the application root. Protocol and
validator keep their own external-skill-import modules.
`synchronizeGeneratedFiles` stays in `index.ts`.
`harness-benchmark-sample.ts` still imports that function from
`../index.js`, and still imports `createMemoryFileSystem` and
`FileSystem` from `../host-file-system.js`. `FileSystem` stays
type-only.

Import-only cycles stay the five components in section 5. Harness is
not a member of them. Counting `export … from`, there are still six
components. The component that contains `index.ts` stays at 29 files
and still contains `harness/harness.ts`,
`harness/harness-benchmark.ts`, and
`harness/harness-benchmark-sample.ts` because
`synchronizeGeneratedFiles` is still imported from the root. No file
joined or left. Path changes are not cycle elimination.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
The Approved Apply cycle, the foundation and inception pairs, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged. Harness still does not import the filesystem port through
`index.ts`.

`harness-benchmark-sample.ts` grew from 189/205 effective/physical
lines to 192/208 because the longer `../host-file-system.js` import
wrapped. No other moved file changed size.

#### P1F.3 — extension inspection

Merged as PR #582 (`14e86cd85292ba7e0fa4854824cdade14835d2e4`). P1F.4
is the following subsection.

Five Extension Inspection modules moved from `packages/application/src/`
into `packages/application/src/extension-inspection/` with their filenames
unchanged: `inspect-extension-manifest.ts`, `extension-health.ts`,
`extension-health-evaluator.ts`, `extension-health-runtime.ts`, and
`extension-sandbox.ts`. `inspectExtensionManifest` still validates a
manifest through `@intentloom/validator` and does not install an
extension. Health evaluation still reads the lockfile and evidence. It
does not update or remove an extension. Public names still leave the
application root. `index.ts` imports
`extension-inspection/extension-health.ts` and re-exports
`extension-inspection/inspect-extension-manifest.ts`. That barrel still
re-exports `remove-extension.ts` at the application root. The removal
module did not move.

Retained at `packages/application/src/`: `extension-lock-path.ts`,
`propose-and-apply-extension-adoption.ts`,
`discover-and-apply-extension-update.ts`, `apply-extension-update.ts`,
`extension-update-files.ts`, `extension-removal-files.ts`,
`preview-extension-removal.ts`, and `remove-extension.ts`.
`extension-lock-path.ts` is shared lock-path infrastructure. Health
imports `extensionLockRelativePath` from it, and engineering-quality
apply and health modules import it too. The other retained files own
adoption, update, removal, and transaction file changes. The task does
not authorize moving them.

Import-only cycles stay the five components in section 5. Extension
Inspection is not a member of them. Counting `export … from`, there are
still six components. The component that contains `index.ts` stays at
29 files. The extension update component stays these four files:
`propose-and-apply-extension-adoption.ts`,
`discover-and-apply-extension-update.ts`, `apply-extension-update.ts`,
and `extension-update-files.ts`. No file joined or left. Path changes
are not cycle elimination. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. The Approved Apply cycle, the foundation
and inception pairs, and the recorded Neutron mutation cycle are
unchanged.

Moved production files stayed at their previous effective/physical
counts: `inspect-extension-manifest.ts` 27/32,
`extension-health.ts` 155/163, `extension-health-evaluator.ts` 106/112,
`extension-health-runtime.ts` 199/206, and `extension-sandbox.ts`
127/139.

#### P1F.4 — engineering assessment

Already satisfied. No pull request. The Engineering Assessment modules
already live under `packages/application/src/engineering-assessment/`.
`engineering-assessment.ts` at the application root remains the package
subpath barrel. No consumer path change was required, so this slice did
not move source.

#### P1F.5 — bounded execution read side

Merged as PR #583 (`e14a5b67bf342e06ae83a55010acf76327e8a0f3`). P1F.6
is the following subsection.

Two read-side modules moved from `packages/application/src/` into
`packages/application/src/bounded-execution/` with their filenames
unchanged: `bounded-execution-verify.ts` and
`bounded-execution-workspace-viewmodel.ts`. Verification is a pure path
and architecture projection. It does not read the filesystem, grant a
capability, execute a task, or call Approved Apply. The viewmodel only
copies an existing workspace overview into a client surface and renders
text. Public names still leave the application root.
`foundation-flow.ts` re-exports `bounded-execution-w11.ts`, and that
barrel re-exports the moved files.

Retained at `packages/application/src/`: `bounded-execution-capability.ts`,
`bounded-execution-task.ts`, `bounded-execution-apply.ts`,
`bounded-execution-fixtures.ts`, `bounded-execution-workspace.ts`,
`bounded-execution-workspace-cli.ts`, and `bounded-execution-w11.ts`.
Capability granting, task execution, Approved Apply, fixture loading,
and workspace orchestration stay there. The workspace CLI can request
apply. The W11 barrel re-exports those mutation-side modules, so it
stays at the root. Fixtures read the catalog and build a memory
filesystem that includes apply payloads, so they are not read-side.

Import-only cycles stay the five components in section 5. Bounded
Execution is not a member of them. Counting `export … from`, there are
still six components. The component that contains `index.ts` stays at
29 files and still contains `bounded-execution-apply.ts`,
`bounded-execution-workspace.ts`, `bounded-execution-workspace-cli.ts`,
and `bounded-execution-w11.ts`. The moved files were already outside
that component. No file joined or left. Path changes are not cycle
elimination. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. The Approved Apply cycle, the foundation
and inception pairs, the extension update cycle, and the recorded
Neutron mutation cycle are unchanged.

Moved production files stayed at their previous effective/physical
counts: `bounded-execution-verify.ts` 56/57 and
`bounded-execution-workspace-viewmodel.ts` 97/101.

#### P1F.6 — continuous loop read side

Merged as PR #584 (`6d94862b58046a5126048fc8dea1ffd60e882fb9`). P1F.7
is the following subsection.

Two read-side modules moved from `packages/application/src/` into
`packages/application/src/continuous-loop/` with their filenames
unchanged: `continuous-loop-compare.ts` and
`continuous-loop-workspace-viewmodel.ts`. Comparison is a pure snapshot
transformation. It does not read the filesystem, execute a task, approve
Apply, or write memory. The viewmodel only copies an existing workspace
overview into a client surface and renders text. Public names still leave
the application root. `foundation-flow.ts` re-exports
`continuous-loop-w12.ts`, and that barrel re-exports the moved files.

Retained at `packages/application/src/`: `continuous-loop-apply.ts`,
`continuous-loop-fixtures.ts`, `continuous-loop-workspace.ts`,
`continuous-loop-workspace-cli.ts`, and `continuous-loop-w12.ts`. Apply
writes persistent memory after the memory approval token. Workspace
preparation calls that apply path and sets the loop gate. The workspace
CLI can request execute. Fixtures read the catalog and build a memory
filesystem that includes apply payloads, so they are not read-side. The
W12 barrel re-exports both sides, so it stays at the root.
`draftLoopMemoryProposal` is a pure helper inside the apply module and
stays there.

Import-only cycles stay the five components in section 5. Continuous
Loop is not a member of them. Counting `export … from`, there are still
six components. The component that contains `index.ts` stays at 29
files. The moved files were already outside that component. No file
joined or left. Path changes are not cycle elimination.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
The Approved Apply cycle, the foundation and inception pairs, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged.

Moved production files stayed at their previous effective/physical
counts: `continuous-loop-compare.ts` 52/55 and
`continuous-loop-workspace-viewmodel.ts` 75/79.

#### P1F.7 — foundation files outside the cycles

Merged as PR #585 (`aff1dd52cd66f437e5a20b5b08a658af83b0e9a2`). P1F.8
is the following subsection.

Twenty-six Foundation modules moved from `packages/application/src/`
into `packages/application/src/foundation/` with their filenames
unchanged: `foundation-blueprint-client-viewmodel.ts`,
`foundation-blueprint-store.ts`,
`foundation-blueprint-viewmodel-renderers.ts`,
`foundation-blueprint.ts`, `foundation-cli.ts`,
`foundation-client-viewmodel.ts`,
`foundation-discovery-client-viewmodel.ts`,
`foundation-discovery-turn.ts`,
`foundation-discovery-viewmodel-renderers.ts`,
`foundation-fixtures.ts`, `foundation-readiness.ts`,
`foundation-scaffold-apply-revalidation.ts`,
`foundation-scaffold-apply-store.ts`, `foundation-scaffold-apply.ts`,
`foundation-scaffold-cli.ts`, `foundation-scaffold-store.ts`,
`foundation-scaffold-viewmodel-renderers.ts`, `foundation-scaffold.ts`,
`foundation-viewmodel-renderers.ts`, `foundation-w2.ts`,
`foundation-w3.ts`, `foundation-w4.ts`, `foundation-w6.ts`,
`foundation-w7.ts`, `foundation-workshop-defaults.ts`, and
`foundation-workshop-store.ts`. Public names still leave the
application root. `index.ts` re-exports `inception-flow.ts`, and that
barrel re-exports `foundation-flow.ts`.

Retained at `packages/application/src/`: `foundation-discovery.ts`,
`foundation-viewmodel.ts`, and `foundation-workshop.ts` (the workshop
import cycle); `foundation-scaffold-client-viewmodel.ts` and
`foundation-scaffold-workspace-viewmodel.ts` (the scaffold viewmodel
import cycle); `foundation-w8.ts`; and `foundation-flow.ts`.
`foundation-w8.ts` is the one-line re-export of the retained scaffold
workspace viewmodel, so it stays beside that cycle member. The flow
file re-exports existing-project, feature-intent, bounded-execution,
and continuous-loop as well as Foundation, so it stays at the root.
`foundation-cli.ts` and the viewmodel renderers remain application
modules inside the Foundation directory. Scaffold apply still calls
the inception scaffold applier. Revalidation still checks the approved
blueprint, workshop, template version, and scaffold diff.
`foundation-fixtures.ts` still reads its catalog from `process.cwd()`.
No Foundation module imports `FileSystem`, `nodeFileSystem`, or
`createMemoryFileSystem`.

Import-only cycles stay the five components in section 5. Counting
`export … from`, there are still six components. The component that
contains `index.ts` stays at 29 files and still contains
`foundation-flow.ts`. The moved files were already outside every
component. No file joined or left. Path changes are not cycle
elimination. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. The Approved Apply cycle, the foundation
workshop and scaffold-viewmodel cycles, the inception pair, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged.

Moved production files stayed at their previous effective/physical
counts. The largest moved file remains `foundation-blueprint.ts` at
292/314. Retained `foundation-workshop.ts` stays at 245/266.

#### P1F.8 — inception files outside the viewmodel cycle

Merged as PR #586 (`d647c6ec25b21e758fa83ae04d6a31b75bc94ecb`). P1G.1
is the following subsection.

Sixteen Inception modules moved from `packages/application/src/` into
`packages/application/src/inception/` with their filenames unchanged:
`inception-actions.ts`, `inception-approval.ts`, `inception-blueprint.ts`,
`inception-cli.ts`, `inception-client-viewmodel.ts`,
`inception-discovery.ts`, `inception-fixtures.ts`,
`inception-package-name.ts`, `inception-scaffold-apply.ts`,
`inception-scaffold-planner.ts`, `inception-session-store.ts`,
`inception-templates.ts`, `inception-viewmodel-renderers.ts`,
`inception-w1.ts`, `inception-workspace-scaffold-files.ts`, and
`inception-workspace-scaffold-validation.ts`. Public names still leave
the application root. `index.ts` re-exports `inception.ts` and
`inception-flow.ts` from the application root, and re-exports the moved
discovery, blueprint, approval, scaffold planner, scaffold apply,
actions, and templates modules from `inception/`.
`inception-flow.ts` re-exports `inception/inception-w1.ts`.

Retained at `packages/application/src/`: `inception.ts` and
`inception-viewmodel.ts` (the viewmodel import cycle), and
`inception-flow.ts`. The flow barrel re-exports `foundation-flow.ts`,
so it stays at the root with the 29-file re-export component that
contains `index.ts`. Scaffold apply still writes through the caller
supplied file writer and rolls partial writes back from the same backup
records. The planner, workspace file templates, and workspace
validation keep their existing functions. No Inception module imports
`FileSystem`, `nodeFileSystem`, or `createMemoryFileSystem`.
`inception-fixtures.ts` still reads its catalog from `process.cwd()`.

Import-only cycles stay the five components in section 5. Counting
`export … from`, there are still six components. The component that
contains `index.ts` stays at 29 files and still contains
`inception-flow.ts`. The moved files were already outside every
component. No file joined or left. Path changes are not cycle
elimination. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. The Approved Apply cycle, the foundation
workshop and scaffold-viewmodel cycles, the inception pair, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged.

Moved production files stayed at their previous effective/physical
counts. The largest moved file remains
`inception-workspace-scaffold-files.ts` at 269/276. Retained
`inception.ts` stays at 279/309 and `inception-flow.ts` stays at
201/227.
