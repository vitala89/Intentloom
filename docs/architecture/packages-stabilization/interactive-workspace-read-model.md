#### P1H.7 — interactive workspace read model

[Packages stabilization index](README.md)

Design is merged as PR #613
(https://github.com/vitala89/Intentloom/pull/613,
`017cb370cf4329a96d723cd83721acbb175f1827`). The approved contract is
[`docs/designs/p1h7-interactive-workspace-read-model/SYSTEM_DESIGN.md`](../../designs/p1h7-interactive-workspace-read-model/SYSTEM_DESIGN.md).
The feasibility verdict is **C. An approved dependency-injection seam
is required.** P1H.6 is fully implemented at PR #612
(`b80614d5d65fbdbd9cbc4831a6593ead6b155280`). Implementation is
merged as PR #614 (https://github.com/vitala89/Intentloom/pull/614,
`e07fddccbc771e415bc1d9056051edb9e00b4d58`). P1H.7 is complete. P1H
is complete. P1I.1 design is merged as PR #615
(`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). Implementation is merged
as PR #616 (https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
P1I.2 design is merged as PR #617
(`e3585e8eb5f4b58bb42482e249430654375dee5b`). Implementation is merged as PR #618
(https://github.com/vitala89/Intentloom/pull/618,
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete. P1I.3 design is merged as PR #620
(`e93f6b9efdba11d1dd1cd98ed7072a801595320b`). Implementation A, the
adoption extraction, is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Implementation B, the
Approved Apply type-import retarget, is merged as PR #622
(https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete.
Measured import-only cycles are the Neutron mutation trio only.
Measured re-export cycles are sizes 4, 27, and 3. `index.ts` measured 1,878 effective lines and 2,034 physical lines
before the P1J implementation. No runtime behavior changed. P1J design
PR #623 is merged (https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). The design document keeps
its design-stage proposal wording. The approved implementation decision
is Option C and is open for review, not merged. Current measurements
are in the P1J section. P1 is not complete. Undo U4 and Desktop Undo U5
have not started.

The design inventory below is the pre-implementation measurement.

The selected declarations in `packages/application/src/index.ts` are
`InteractiveWorkspaceState` (lines 4362–4380, 19 effective lines),
`getInteractiveWorkspaceState` (lines 4382–4435, 53 effective and 54
physical), `LocalWorkspaceSyncState` (lines 4777–4786, 10 effective
lines), and `syncLocalWorkspaceState` (lines 4787–4813, 27 effective
lines). `index.ts` on this baseline measures 4,607 effective lines
and 4,829 physical lines.

Feasibility verdict: **C. An approved dependency-injection seam is
required.** `getSecurityAuditReport` and `listAgentSessions` are
already leaves and can be imported directly. `inspectProject`,
`doctorProject`, `diffProject`, `timelineProject`,
`listWorkspaceConversations`, and `listNeutronSubagentTasks` are still
implemented in `index.ts`. Importing `index.ts` from a new module,
including `import type`, would grow the Approved Apply import
component and the 29-file re-export component. Moving those callees
is not authorized in P1H: `doctorProject` is excluded, the project
lifecycle operations are P1I, conversation commands are excluded, and
the legacy Neutron helpers wait for P1J.

The proposed module is
`packages/application/src/workspace/interactive-workspace-read-model.ts`.
There is no `workspace/index.ts` and no new package export-map key.
The module does not import `index.ts` or
`continuous-security-audit.ts`. The barrel keeps both public
signatures and passes the barrel-owned functions in. A sketch of that
module is 191 effective lines and 201 physical lines. That figure is
an estimate, not an implementation measurement. Estimated remaining
`index.ts` size is about 4,545 effective lines and 4,766 physical
lines. `InteractiveWorkspaceState` stays in the barrel because its
fields name types that are declared only there.
`LocalWorkspaceSyncState` moves. `quality-exceptions.json` stays
unchanged.

`getInteractiveWorkspaceState` keeps `Promise.all` and the current
catch boundaries. `doctorProject` errors still propagate.
`syncLocalWorkspaceState` stays sequential and still does not write.
Neither function is renamed. If this design is rejected, P1H.7 stays
blocked and the implementation must not import the barrel.

##### P1H.7 implementation

The approved seam is implemented in PR #614
(https://github.com/vitala89/Intentloom/pull/614) and is merged as
`e07fddccbc771e415bc1d9056051edb9e00b4d58`. `index.ts` remains
the composition root. `getInteractiveWorkspaceState` and
`syncLocalWorkspaceState` keep their public signatures and pass the
barrel-owned functions into
`packages/application/src/workspace/interactive-workspace-read-model.ts`.
That module imports `getSecurityAuditReport` and `listAgentSessions`
directly. It does not import `index.ts` or
`continuous-security-audit.ts`. There is no `workspace/index.ts` and
no new package export-map key. `InteractiveWorkspaceState` stays in
the barrel. `LocalWorkspaceSyncState` is re-exported with
`export type`. The assemblers are not package exports.

Measured with `measureProductionSource`: the new module is 205
effective lines and 219 physical lines.
`assembleInteractiveWorkspaceState` is 64 effective lines and 65
physical lines. `assembleLocalWorkspaceSyncState` is 41 effective
lines and 41 physical lines. `index.ts` is 4,547 effective lines and
4,769 physical lines, down from 4,607 and 4,829.
`quality-exceptions.json` is unchanged. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3. The new module stays outside every component. Interactive reads
stay concurrent, with the previous catch boundaries. Doctor errors
still propagate. Sync stays sequential, still does not write, and
keeps a stored health score of 0 as 0. Public names and the twelve
export-map keys stay. P1H is complete. P1I.1 design is merged as PR #615
(`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). Implementation is merged
as PR #616 (https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
P1I.2 design is merged as PR #617
(`e3585e8eb5f4b58bb42482e249430654375dee5b`). Implementation is merged as PR #618
(https://github.com/vitala89/Intentloom/pull/618,
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete.
