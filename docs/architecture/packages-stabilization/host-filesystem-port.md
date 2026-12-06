### P1C — host filesystem port

[Packages stabilization index](README.md)

|                      |                                                                                                                                                                                   |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Source               | `FileSystem` and the types that are only the port, plus `createMemoryFileSystem`, `memoryPath`, and `nodeFileSystem` (`index.ts` 472–482 and 2993–3109)                           |
| Target               | `packages/application/src/host-file-system.ts`                                                                                                                                    |
| Moved responsibility | The existing port and its two adapters                                                                                                                                            |
| Edges                | Imports `node:fs/promises`, `node:path`, and `project-scan-exclusions.ts` (that module has no imports today). Does not import `index.ts`.                                         |
| Exports              | `FileSystem`, `nodeFileSystem`, `createMemoryFileSystem` remain on the root barrel                                                                                                |
| Tests                | The large set that calls `createMemoryFileSystem` and `nodeFileSystem`. Run the adoption, doctor, and Approved Apply suites, not a new behavior test.                             |
| Guards               | Preserve symlink skip, binary skip, depth 32, and the 10,000 file cap.                                                                                                            |
| SLOC                 | About 120 lines leave `index.ts`.                                                                                                                                                 |
| Why second           | Unblocks later modules so they can take a filesystem without importing the barrel.                                                                                                |
| Implementation       | Merged as PR #559 (`762f979890f90a8064de756cd038195bb49646ef`). `FileSystem`, `nodeFileSystem`, and `createMemoryFileSystem` stay on the application root as explicit re-exports. |
