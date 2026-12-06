### P1J — legacy Neutron helpers in the barrel

[Packages stabilization index](README.md)

The design is
[`docs/designs/p1j-legacy-neutron-helpers/SYSTEM_DESIGN.md`](../../designs/p1j-legacy-neutron-helpers/SYSTEM_DESIGN.md),
merged as PR #623
(https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). That file still records
Option C as a design-stage proposal. The approved implementation
decision is Option C: move `neutronSubagentTaskPath`,
`spawnNeutronSubagentTask`, `getNeutronSubagentTask`, and
`listNeutronSubagentTasks` to
`packages/application/src/workspace/legacy-subagent-task-record.ts`,
and keep `syncLocalWorkspaceState` on `index.ts`. Do not fold the
helpers into `src/neutron/`. Do not remove the public surface.

The implementation is merged as PR #626
(https://github.com/vitala89/Intentloom/pull/626,
`5efc30a0ae21525312425e69ef82ccd30e138c8a`). Measured with `measureProductionSource` on that merge,
`index.ts` is 1,804 effective lines and 1,953 physical lines,
down from 1,878 and 2,034. The leaf is 92 effective lines and 100
physical lines. `neutronSubagentTaskPath` is 3 effective lines,
`spawnNeutronSubagentTask` is 32, `getNeutronSubagentTask` is 13, and
`listNeutronSubagentTasks` is 36. Import-only SCC membership is
unchanged: only the Neutron mutation trio,
`neutron/mutation/apply/neutron-mutation-apply-durable-record.ts`,
`neutron/mutation/apply/neutron-mutation-apply-store.ts`, and
`neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts`.
Re-export SCC membership is unchanged at sizes 4, 27, and 3. The
extension-update quartet is unchanged. The size-27 component is
unchanged and still contains `index.ts` and `approved-apply-engine.ts`.
The Neutron trio is unchanged. The new leaf is outside every component.
No runtime behavior changed. `inside` still checks only the project
root. `nodeFileSystem.write` still follows symlinks and does not
revalidate the destination realpath immediately before writing. A
caller-supplied task id can still resolve inside the project root and
outside `.aif/neutron/subagents/`. Those risks remain unresolved. P1 is
not complete. The next planning document is
[`docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md`](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md),
merged as PR #627 (https://github.com/vitala89/Intentloom/pull/627,
`1abb80e1e5c7fdcb3a16c14b2897a6a6549446c9`). P1K.1 is the first
implementation slice and is open as PR #628
(https://github.com/vitala89/Intentloom/pull/628), pending review and
not merged. P1K.2 through
P1K.17 have not started. Undo U4 and Desktop Undo U5 have not started.
