### P1E — retarget `FileSystem` imports off the barrel, by family

[Packages stabilization index](README.md)

One family per PR: engineering-quality, foundation, inception, adoption,
extension, harness, feature-intent, bounded-execution, continuous-loop.
Each PR changes import sites from `./index.js` to `./host-file-system.js`
only where the imported names are the port. This removes the
quality ↔ root cycle once quality no longer needs the barrel for
`FileSystem`. It does not move feature files yet.

#### P1E.1 — engineering quality

Merged as PR #561 (`d64eebadf099019c26cb806a3f814de8ace1d7c5`). P1E.2 is
the following subsection.

`FileSystem` and `nodeFileSystem` in `surface.ts`,
`cli-specialized-packs.ts`, `cli-specialized-packs-external.ts`, and
`specialized-pack-external-apply.ts` now import
`../host-file-system.js`. `FileSystem` stays type-only.
`assertCanonicalProjectRoot` and `ProjectRootError` stay on `../index.js`
in `specialized-pack-external-apply.ts`. No feature files moved. The
application root still exports `FileSystem`, `nodeFileSystem`, and
`createMemoryFileSystem`.

Recomputed on this baseline, the five import-edge components recorded in
section 5 are unchanged, and engineering quality is not a member of them.
Counting `export … from` as an edge, `index.ts` and engineering quality
share one component. That component shrank from 45 files to 42.
`surface.ts`, `cli-specialized-packs.ts`, and `cli-commands.ts` left it.
It remains because `specialized-pack-external-apply.ts` still imports the
root for `assertCanonicalProjectRoot` and `ProjectRootError`, and
`cli-specialized-packs-external.ts` plus
`specialized-pack-external-viewmodel.ts` still reach that module. Removing
it would retarget those non-port imports. That is a later slice.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.

#### P1E.2 — foundation

Merged as PR #574 (`7596ebd156661d245eb3c7d84375ba828de10bab`). The
measurement below is the P1E.2 baseline and is not restated as the
post-P1E.4 graph.

The 33 `foundation*.ts` modules do not import `FileSystem`,
`nodeFileSystem`, or `createMemoryFileSystem` from `./index.js` or from
`./host-file-system.js`. No Foundation source moved. The application root
still exports those three names.

Import edges alone still form the five components in section 5. Foundation
is in the workshop trio and the scaffold viewmodel pair. Counting
`export … from`, the 42-file component that contains `index.ts` also
contains `foundation-flow.ts`. That barrel re-exports the
existing-project, feature-intent, bounded-execution, and continuous-loop
families, and those families still import the port from the root. The
root reaches `foundation-flow.ts` through `inception-flow.ts`. Removing
`foundation-flow.ts` from that component would retarget other families.
That is a later slice. No component grew.

#### P1E.3 — inception

Already satisfied on `main` at
`7596ebd156661d245eb3c7d84375ba828de10bab`. No PR.

The 19 `inception*.ts` modules do not import `FileSystem`,
`nodeFileSystem`, or `createMemoryFileSystem`. No inception source moved.
The application root still exports those three names.

#### P1E.4 — adoption

Merged as PR #575 (`55f1ea362a359424e603764d9ec969535747851a`).

Twelve existing-project Adoption modules imported the filesystem port from
`./index.js` (13 import sites). Those symbols now import
`./host-file-system.js`. `FileSystem` stays type-only except where
`nodeFileSystem` or `createMemoryFileSystem` is a value.
`adoptProject`, `syncProject`, `inspectProject`, `doctorProject`,
`diffProject`, `planProjectAdoption`, `ProjectMapping`, `InitOptions`, and
`TransactionOptions` stay on `./index.js`. No Adoption source moved. The
application root still exports `FileSystem`, `nodeFileSystem`, and
`createMemoryFileSystem`.

`harness-adoption-gate.ts` is the harness family and does not import the
port. `propose-and-apply-extension-adoption.ts` is the extension family.
`approved-apply-baseline.ts`, `approved-apply-engine.ts`, and
`generated-file-sync-declared.ts` stay on the Approved Apply cycle.
`project-root-mutation-lock.ts` stays shared transaction infrastructure.

Recomputed on this branch, the five import-edge components are unchanged.
Counting `export … from`, the component that contains `index.ts` shrank
from 42 files to 40. `existing-project-adoption-project-fingerprint.ts`
and `existing-project-fixtures.ts` left it because the port was their only
root import. No file joined a component. `host-file-system.ts` still
imports only `project-scan-exclusions.ts`.

#### P1E.5 — extension

Already satisfied on `main` at
`55f1ea362a359424e603764d9ec969535747851a`. No PR.

The 13 extension modules under `packages/application/src/` do not import
`FileSystem`, `nodeFileSystem`, or `createMemoryFileSystem`. That set is
`apply-extension-update.ts`, `discover-and-apply-extension-update.ts`,
`extension-health.ts`, `extension-health-evaluator.ts`,
`extension-health-runtime.ts`, `extension-lock-path.ts`,
`extension-removal-files.ts`, `extension-sandbox.ts`,
`extension-update-files.ts`, `inspect-extension-manifest.ts`,
`preview-extension-removal.ts`, `propose-and-apply-extension-adoption.ts`,
and `remove-extension.ts`. No extension source moved. The application
root still exports those three names.

#### P1E.6 — harness

Merged as PR #576 (`0d4159b9623e65a5236ce8a9c7c225331765df83`).

`harness-benchmark-sample.ts` imported `createMemoryFileSystem` and
`FileSystem` from `./index.js`, in the same declaration as
`synchronizeGeneratedFiles`. The port symbols now import
`./host-file-system.js`. `FileSystem` stays type-only.
`createMemoryFileSystem` stays a value.
`synchronizeGeneratedFiles` stays on `./index.js`. No Harness source
moved. The application root still exports `FileSystem`,
`nodeFileSystem`, and `createMemoryFileSystem`.

The audited Harness set is the 16 `harness*.ts` modules plus
`external-skill-import.ts`. Only `harness-benchmark-sample.ts` imported
the port. Harness filesystem-port imports through the application root
went from 1 site to 0. Direct `host-file-system.ts` imports in that
family went from 0 to 1. Application-wide root filesystem-port import
sites went from 58 to 57.

Recomputed on this branch, import edges alone still form the five
components in section 5. Harness is not a member of them. Counting
`export … from`, there are still six components. The component that
contains `index.ts` stays at 40 files. `harness.ts`,
`harness-benchmark.ts`, and `harness-benchmark-sample.ts` remain in it
because `synchronizeGeneratedFiles` is still imported from the root. No
file joined. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`.

#### P1E.7 — feature intent

Merged as PR #577 (`5db19ba962882ca2bd1bd0b36195564d9d3d13c0`). P1E.8 is
the following subsection.

Five Feature Intent import declarations in four modules imported the
filesystem port from `./index.js`. Those symbols now import
`./host-file-system.js`. `FileSystem` stays type-only.
`nodeFileSystem` and `createMemoryFileSystem` stay values. No
declaration mixed the port with a non-port name. No Feature Intent
source moved. The application root still exports `FileSystem`,
`nodeFileSystem`, and `createMemoryFileSystem`.

The audited set is the nine `feature-intent*.ts` modules plus
`task-routing.ts` and `skill-markdown.ts`. Those two companions, plus
`feature-intent-create.ts`, `feature-intent-impact.ts`,
`feature-intent-plan.ts`, `feature-intent-workspace-viewmodel.ts`, and
`feature-intent-w10.ts`, do not import the port. `planFeature` stays in
`index.ts`. `bounded-execution-workspace.ts` still imports `FileSystem`
from the root. That module is bounded execution.

Feature Intent filesystem-port imports through the application root
went from 5 sites to 0. Direct `host-file-system.ts` imports in that
family went from 0 to 5. Application-wide root filesystem-port import
sites went from 57 to 52.

Recomputed on this branch, import edges alone still form the five
components in section 5. Feature Intent is not a member of them.
Counting `export … from`, there are still six components. The component
that contains `index.ts` shrank from 40 files to 35.
`feature-intent-fixtures.ts`, `feature-intent-scope.ts`,
`feature-intent-w10.ts`, `feature-intent-workspace.ts`, and
`feature-intent-workspace-cli.ts` left it. No file joined.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
The Approved Apply cycle, the foundation and inception pairs, and the
recorded Neutron mutation cycle are unchanged.

#### P1E.8 — bounded execution

Merged as PR #578 (`3700abeadca7dc3274a4529058a7dc6c560b0cc2`). P1E.9 is
the following subsection.

Five Bounded Execution import declarations in four modules imported the
filesystem port from `./index.js`. Those symbols now import
`./host-file-system.js`. `FileSystem` stays type-only.
`nodeFileSystem` and `createMemoryFileSystem` stay values. No
declaration mixed the port with a non-port name. No Bounded Execution
source moved. The application root still exports `FileSystem`,
`nodeFileSystem`, and `createMemoryFileSystem`.

The audited set is the nine `bounded-execution*.ts` modules.
`bounded-execution-capability.ts`, `bounded-execution-task.ts`,
`bounded-execution-verify.ts`, `bounded-execution-workspace-viewmodel.ts`,
and `bounded-execution-w11.ts` do not import the port.
`bounded-execution-apply.ts` still imports `executeApprovedApplyPlan`
from `approved-apply-engine.ts`. That edge is Approved Apply, not the
port.

Bounded Execution filesystem-port imports through the application root
went from 5 sites to 0. Direct `host-file-system.ts` imports in that
family went from 0 to 5. Application-wide root filesystem-port import
sites went from 52 to 47.

Recomputed on this branch, import edges alone still form the five
components in section 5. Bounded Execution is not a member of them.
Counting `export … from`, there are still six components. The component
that contains `index.ts` shrank from 35 files to 34.
`bounded-execution-fixtures.ts` left it.
`bounded-execution-apply.ts`, `bounded-execution-workspace.ts`,
`bounded-execution-workspace-cli.ts`, and `bounded-execution-w11.ts`
remain because apply still imports the Approved Apply engine. No file
joined. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. The Approved Apply cycle, the foundation
and inception pairs, the extension update cycle, and the recorded
Neutron mutation cycle are unchanged.

#### P1E.9 — continuous loop

Merged as PR #579 (`6742cd3be1c61d79301b8a13cb3dec13ef044064`). P1E is
complete.

Five Continuous Loop import declarations in four modules imported the
filesystem port from `./index.js`. Those symbols now import
`./host-file-system.js`. `FileSystem` stays type-only.
`nodeFileSystem` and `createMemoryFileSystem` stay values. No
declaration mixed the port with a non-port name. No Continuous Loop
source moved. The application root still exports `FileSystem`,
`nodeFileSystem`, and `createMemoryFileSystem`.

The audited set is the seven `continuous-loop*.ts` modules.
`continuous-loop-compare.ts` and
`continuous-loop-workspace-viewmodel.ts` do not import the port.
`continuous-loop-w12.ts` only re-exports the family. No Continuous Loop
module declares a separate `FileSystem` contract. There is no
`@intentloom/application` path alias. The only root resolution for
these symbols was `./index.js`.

Continuous Loop filesystem-port imports through the application root
went from 5 sites to 0. Direct `host-file-system.ts` imports in that
family went from 0 to 5. Application-wide root filesystem-port import
sites went from 47 to 42.

Recomputed on this branch, import edges alone still form the five
components in section 5. Continuous Loop is not a member of them.
Counting `export … from`, there are still six components. The component
that contains `index.ts` shrank from 34 files to 29.
`continuous-loop-apply.ts`, `continuous-loop-fixtures.ts`,
`continuous-loop-w12.ts`, `continuous-loop-workspace.ts`, and
`continuous-loop-workspace-cli.ts` left it. Compare and the workspace
viewmodel were already outside it. No file joined.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
The Approved Apply cycle, the foundation and inception pairs, the
extension update cycle, and the recorded Neutron mutation cycle are
unchanged.
