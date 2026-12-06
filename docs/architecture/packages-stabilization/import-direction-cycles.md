### P1G — break the small cycles by import direction

[Packages stabilization index](README.md)

1. Inception: make the viewmodel import a types/module that `inception.ts`
   does not import back.
2. Foundation scaffold viewmodels: same pattern.
3. Foundation workshop / discovery / viewmodel: same pattern.

No new interfaces. Move a type or a pure function to a third file that both
sides may import.

#### P1G.1 — inception viewmodel cycle

Merged as PR #587 (`a6234a4d20c208a34be301b468f2d3774640b1a9`).

`InceptionSummary` moved from `packages/application/src/inception.ts`
into `packages/application/src/inception/inception-summary-types.ts`.
The declaration is unchanged. `inception.ts` imports that type and
re-exports it with `export type`, so `@intentloom/application` still
exposes `InceptionSummary` through `export * from "./inception.js"`.
`inception-viewmodel.ts` imports the type from the shared module and
no longer imports `inception.ts`. The shared module imports neither
cycle member and has no runtime dependency. `inception.ts` still
imports the viewmodel builders. That edge is one-way.

Before this slice, import-only cycles were five components with sizes
3, 3, 3, 2, 2. The size-2 inception component was `inception.ts` and
`inception-viewmodel.ts`. After this slice, import-only cycles are
four components with sizes 3, 3, 3, 2. Counting `export … from`,
cycles were six components with sizes 29, 4, 3, 3, 2, 2. They are now
five components with sizes 29, 4, 3, 3, 2. The component that contains
`index.ts` stays at 29 files and still contains `inception-flow.ts`.
The Approved Apply cycle, both Foundation cycles, the extension update
component, and the recorded Neutron mutation cycle are unchanged.
`host-file-system.ts` still imports only `project-scan-exclusions.ts`.
No package export-map key was added or removed.

`inception.ts` and `inception-viewmodel.ts` stay at the application
root. Session creation, answer recording, summaries, and the viewmodel
builders keep their existing functions.

#### P1G.2 — foundation scaffold viewmodel cycle

Merged as PR #588 (`6bbfb988ee6f4f4b686d60e7ffd3a26ecc2b3103`).
P1G.3 is not part of that merge.

`FoundationScaffoldFileRow` moved from
`packages/application/src/foundation-scaffold-client-viewmodel.ts`
into
`packages/application/src/foundation/foundation-scaffold-file-row-types.ts`.
The declaration is unchanged: `path`, `action`, and
`ownership: "managed" | "project-owned"`. The client viewmodel imports
that type and re-exports it with `export type`, so
`@intentloom/application` still exposes it through
`foundation-w6.ts` → `foundation-flow.ts` → `inception-flow.ts` →
`index.ts`. The workspace viewmodel imports the type from the shared
module and no longer imports the client viewmodel. The shared module
imports neither viewmodel and has no runtime dependency. The client
viewmodel still imports `buildFoundationScaffoldWorkspaceSection` and
re-exports `FoundationScaffoldWorkspaceSection` and
`FoundationScaffoldWorkspaceFileGroup`. That edge is one-way.

Before this slice, import-only cycles were four components with sizes
3, 3, 3, 2. The size-2 component was
`foundation-scaffold-client-viewmodel.ts` and
`foundation-scaffold-workspace-viewmodel.ts`. After this slice,
import-only cycles are three components with sizes 3, 3, 3: Approved
Apply (`approved-apply-baseline.ts`, `generated-file-sync-declared.ts`,
`index.ts`), Foundation workshop (`foundation-discovery.ts`,
`foundation-viewmodel.ts`, `foundation-workshop.ts`), and the recorded
Neutron mutation cycle. Counting `export … from`, cycles were five
components with sizes 29, 4, 3, 3, 2. They are now four components
with sizes 29, 4, 3, 3. The component that contains `index.ts` stays
at 29 files and still contains `inception-flow.ts`. The extension
update component stays the four files
`apply-extension-update.ts`,
`discover-and-apply-extension-update.ts`,
`extension-update-files.ts`, and
`propose-and-apply-extension-adoption.ts`. The inception pair does
not return. `host-file-system.ts` still imports only
`project-scan-exclusions.ts`. No package export-map key was added or
removed. The shared module is not a new public entry.

Both viewmodels stay at the application root. Prepare, compare,
validate, apply, and rollback builders keep their existing functions.
Workspace grouping, `pnpm-workspace` topology, `hasNx`, template
matching, and file ownership mapping are unchanged. P1H, P1I, and
P1J are not started.

#### P1G.3 — foundation workshop, discovery, and viewmodel cycle

Design approved and merged as PR #591
(`454cd7736abe37fe1f2e39c472f8e6a7e0d3d0e3`). The approved contract is
[`docs/designs/p1g3-foundation-workshop-cycle/SYSTEM_DESIGN.md`](../../designs/p1g3-foundation-workshop-cycle/SYSTEM_DESIGN.md).
Implementation is merged as PR #596
(`488067af1d39a614e718660944c7f3ae030b1be7`). P1H.1 design is merged
as PR #597 (`eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). Implementation
is merged as PR #598
(`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). P1H.2 design is merged
as PR #599 (`ff7cb79329f403220aa4b369eede4cb8f06e591b`). Implementation
is merged as PR #600
(`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). P1H.3 design is merged
as PR #601 (`6b387a34c221f967a15ef670d53bea9b76e40828`). P1H.3a catalog
read is merged as PR #602
(`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b proposal store
and evaluation is merged as PR #603
(`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c skill mutation
and procedural memory is merged as PR #604
(`911b229af00fcde54d8861af83a56e7e61df0902`). P1I, P1J,
Undo U4, and Desktop Undo U5 are not started.

`FoundationUnderstanding` moved unchanged from
`packages/application/src/foundation-workshop.ts` into
`packages/application/src/foundation/foundation-understanding-types.ts`.
That module has no imports. `foundation-viewmodel.ts` imports the type
from there. `foundation-workshop.ts` imports it and re-exports it with
`export type`, so `@intentloom/application` still exposes the type and
does not gain a runtime value of that name.

`getFoundationWorkshop` moved unchanged into
`packages/application/src/foundation/foundation-workshop-lookup.ts`.
The lookup reads `getFoundationWorkshopStoreEntry`, throws
`unknown foundation workshop '<id>'` when the entry is missing, and
otherwise returns `validateFoundationWorkshopState(entry)`. It imports
the store, the validator, and the protocol state type. It does not
import `foundation-workshop.ts`, `foundation-discovery.ts`, or
`foundation-viewmodel.ts`. Discovery's two session-id functions import
the lookup. `foundation-workshop.ts` imports the same function and
re-exports it with `export { getFoundationWorkshop }`. Neither new file
is added to `foundation-w2.ts`, `foundation-w3.ts`, or
`foundation-flow.ts`.

Edges removed: `foundation-discovery.ts` → `foundation-workshop.ts`,
and `foundation-viewmodel.ts` → `foundation-workshop.ts`. The workshop
module still imports discovery and the viewmodel builders. Direct store
reads stay rejected: the store getter does not throw and does not
validate.

Before this slice, import-only cycles were three components with sizes
3, 3, 3. The Foundation component was `foundation-discovery.ts`,
`foundation-viewmodel.ts`, and `foundation-workshop.ts`. After this
slice, import-only cycles are two components, each of size 3: Approved
Apply (`approved-apply-baseline.ts`, `generated-file-sync-declared.ts`,
`index.ts`) and the recorded Neutron mutation cycle
(`neutron/mutation/apply/neutron-mutation-apply-durable-record.ts`,
`neutron/mutation/apply/neutron-mutation-apply-store.ts`,
`neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts`).
Counting `export … from`, cycles were four components with sizes
29, 4, 3, 3. They are now three: the extension-update component (size
4), the existing 29-file component that contains `index.ts` and
`inception-flow.ts`, and the Neutron component (size 3). The 29-file
membership is unchanged. The P1G.1 and P1G.2 cycles do not return.
`host-file-system.ts` is not in a component. No package export-map key
was added or removed.

Public names, signatures, schema URNs, and the `"."` export path are
unchanged. Unknown workshop ids still throw. Validator errors still
propagate. The lookup does not register, update, delete, seed, or
clear the workshop Map. Readiness writes stay in
`foundation-workshop.ts`. No filesystem, network, or mutation
entrypoint was added.

Focused Foundation, daemon, Desktop/TUI, and architecture tests:
17 files, 82 tests passed. That set includes the scaffold cycle lock,
the inception cycle lock, and the foundation directory inventory.
`pnpm verify` passed on this branch: typecheck, oxlint, Prettier,
Vitest 354 files / 3074 passed / 3 skipped, build, and
`git diff --check`. The three original modules stay at the application
root.
