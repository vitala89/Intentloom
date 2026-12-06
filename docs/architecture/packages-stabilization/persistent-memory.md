#### P1H.1 — persistent memory

[Packages stabilization index](README.md)

Design approved and merged as PR #597
(`eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). The approved contract is
[`docs/designs/p1h1-persistent-memory/SYSTEM_DESIGN.md`](../../designs/p1h1-persistent-memory/SYSTEM_DESIGN.md).
Implementation is merged as PR #598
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

The twelve public operations moved unchanged out of
`packages/application/src/index.ts` lines 4908–5257:
`getPersistentMemoryItem`, `listPersistentMemoryItems`,
`proposePersistentMemory`, `acceptPersistentMemory`,
`supersedePersistentMemory`, `forgetPersistentMemory`,
`exportPersistentMemory`, `importPersistentMemory`,
`searchPersistentMemory`, `rebuildPersistentMemoryIndex`,
`clearPersistentMemoryIndex`, and `renderPersistentMemoryContext`.
The private helpers `redactPersistentMemoryContent`,
`persistentMemoryPath`, and `writePersistentMemoryItem` moved with
them. `index.ts` re-exports only the twelve public names. The helpers
are not package-root exports.

`memory/persistent-memory-store.ts` owns redaction, path validation,
item writing, get, and list. It measures 77 effective lines and 82
physical lines. `memory/persistent-memory-lifecycle.ts` owns propose,
accept, supersede, forget, export, and import. It measures 200
effective lines and 206 physical lines.
`memory/persistent-memory-retrieval.ts` owns search, render, rebuild,
and clear. It measures 92 effective lines and 96 physical lines.
There is no `memory/index.ts` and no new package export-map key.

Store imports the filesystem port, `inside`, and the protocol item
validator. Lifecycle imports the store. Retrieval imports the store
and `inside`. None of the three modules import `index.ts`.

`index.ts` measured 6,562 effective lines and 6,937 physical lines
before the move. After the named re-exports it measures 6,244
effective lines and 6,605 physical lines. Both counts are below the
grandfathered ceiling. `docs/governance/quality-exceptions.json` is
unchanged.

Neutron N3 `neutron-context-state-collectors.ts` and N4
`neutron-tool-dispatch.ts` import `searchPersistentMemory` from
`memory/persistent-memory-retrieval.ts`. Their other barrel imports
stay. Tool names, `maxItems` limits, project restrictions, context
assembly, read-only authorization, mutation governance, and session
permissions are unchanged. CLI, daemon, MCP, and Desktop import paths
stay on the package root.

Storage paths stay `.aif/memory/items/<id>.json` and
`.aif/memory/index.json`. Schemas, JSON formatting, trailing newlines,
redaction, lifecycle transitions, trust-class rules, approval
evidence, import and export semantics, search ordering, and the
best-effort supersede and import compensation stay as they were.
`canonical-intent` and `verified-evidence` remain prohibited in
proposals and imports. Search still returns only accepted items for
the requested project and still ignores the derived index.
`applyContinuousLoopMemory` is not routed through these operations
and still writes with `join`.

Before and after, import-only components are two, each size 3:
Approved Apply (`approved-apply-baseline.ts`,
`generated-file-sync-declared.ts`, `index.ts`) and the recorded
Neutron mutation cycle. Re-export components stay sizes 4, 29, and 3.
The 29-file component that contains `index.ts` and
`inception-flow.ts` has the same membership. The three new files are
outside every component. `host-file-system.ts` stays outside every
component. The locked cycle tests were not edited.

Focused tests: 7 files, 85 tests passed
(`tests/memory-security-m2.test.ts`,
`tests/memory-security-m3.test.ts`, `tests/cli-memory.test.ts`,
`tests/neutron-n4-memory-tool.test.ts`,
`tests/neutron-n3-context-state.test.ts`,
`tests/application-foundation-scaffold-cycle.test.ts`,
`tests/application-inception-cycle.test.ts`). No assertion was edited.
`pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 354 files /
3074 passed / 3 skipped, build, and `git diff --check`.
