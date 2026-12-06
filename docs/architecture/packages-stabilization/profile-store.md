### P1K.1 — profile store

[Packages stabilization index](README.md)

The approved design is
[`docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md`](../../designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md),
sections 9, 10, 15, 16, and 17. The implementation moves `createProfile`,
`getProfile`, and `listProfiles` to
`packages/application/src/memory/profile-store.ts` and re-exports those
names from `index.ts`. `delegateTaskRole` stays on the barrel and still
calls `getProfile`. Neutron collectors still import `getProfile` from
the package root. There is no `memory/index.ts`.

The implementation is open as PR #628
(https://github.com/vitala89/Intentloom/pull/628), pending review and
not merged.
Measured with `measureProductionSource`, `index.ts` is 1,751 effective
lines and 1,896 physical lines, down from 1,804 and 1,953. The leaf is
66 effective lines and 72 physical lines. `createProfile` stays 17
effective lines, `getProfile` stays 14, and `listProfiles` stays 27.
Import-only SCC membership is unchanged: only the Neutron mutation trio.
Re-export SCC membership is unchanged at sizes 4, 27, and 3, with the
same members. The profile leaf is outside every component. No new
component appeared. `quality-exceptions.json` is unchanged. No runtime
behavior changed.

Profile names are still not safe identifiers. `inside` keeps the
resolved path inside the project root, and a name can still leave
`.aif/memory/profiles/` while remaining inside that root. `listProfiles`
still scans with `fs.list(root)` and still treats `rawPath.startsWith(root)`
as the absolute-path test. `nodeFileSystem.write` still follows symlinks
and does not revalidate the destination realpath before writing. Those
risks stay unresolved. This slice does not sanitize names, normalize
paths differently, or migrate stored profiles. P1K.2 through P1K.17 have
not started. Undo U4 and Desktop Undo U5 have not started.
