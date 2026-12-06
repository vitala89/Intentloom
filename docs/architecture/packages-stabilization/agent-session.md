#### P1H.2 — agent session

[Packages stabilization index](README.md)

Design approved and merged as PR #599
(`ff7cb79329f403220aa4b369eede4cb8f06e591b`). The approved contract is
[`docs/designs/p1h2-agent-session/SYSTEM_DESIGN.md`](../../designs/p1h2-agent-session/SYSTEM_DESIGN.md).
Implementation is merged as PR #600
(`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). P1I, P1J, Undo U4, and
Desktop Undo U5 are not started.

The six public operations moved unchanged out of
`packages/application/src/index.ts` lines 4927–5098:
`startAgentSession`, `getAgentSession`, `listAgentSessions`,
`closeAgentSession`, `deleteAgentSession`, and `exportAgentSession`.
The private helper `sessionFilePath` moved with them and stays
unexported. `index.ts` imports the six names so
`getInteractiveWorkspaceState` can still call `listAgentSessions`,
and it re-exports those six names. It does not re-export the helper.
There is no `agent-session/index.ts` and no new package export-map
key. `docs/governance/quality-exceptions.json` is unchanged. The
locked cycle tests were not edited.

`agent-session/agent-session.ts` owns the helper and the six
operations. It measures 177 effective lines and 185 physical lines.
It imports `node:path` (`dirname`, `relative`), `host-file-system.ts`,
`inside`, `secretLikePath`, and the protocol session types and
validators. It does not import `index.ts`, the CLI, the daemon, the
MCP server, or Desktop.

`index.ts` measured 6,244 effective lines and 6,605 physical lines
before the move. After the named import and re-export it measures
6,093 effective lines and 6,448 physical lines. Effective lines match
the design estimate. Physical lines are one above the 6,447 estimate
because the import and named re-export is 17 lines rather than the
estimated 16. Both counts are below the previous barrel and below the
grandfathered ceiling. `startAgentSession` remains 47 effective lines.

Session storage stays `.aif/memory/sessions/<sessionId>.json`.
Generated ids stay `session-${Date.now()}`. Missing, invalid JSON, and
validator-rejected reads still return `null`. Close still allows
`closed`, `compacted`, and `archived`, appends redacted outcomes and
decisions, and writes pretty JSON with a trailing newline. Delete of
a missing file stays a no-op. Export still uses the caller `projectId`
and writes only when `targetPath` is present. Session summaries stay
in `index.ts` and keep the same directory. The move does not add
session-id rules, retention changes, metadata redaction, export
authorization, or realpath checks.

Before and after, import-only components are two, each size 3:
Approved Apply (`approved-apply-baseline.ts`,
`generated-file-sync-declared.ts`, `index.ts`) and the recorded
Neutron mutation cycle. Re-export components stay sizes 4, 29, and 3.
The 29-file component that contains `index.ts` and
`inception-flow.ts` has the same membership. The new file,
`host-file-system.ts`, `project-path.ts`, and the three
`memory/persistent-memory-*.ts` files are outside every component.

Focused tests: 7 files, 94 tests passed
(`tests/memory-security-m4.test.ts`, `tests/cli-session.test.ts`,
`tests/interactive-ui.test.ts`,
`tests/v1-client-surface-equivalence.test.ts`,
`tests/v1-compatibility-contract.test.ts`,
`tests/application-foundation-scaffold-cycle.test.ts`,
`tests/application-inception-cycle.test.ts`). Existing assertions
were not rewritten. Nine cases were added to the M4 file for null
reads, list order, summary skip, compacted close, export without a
target, path traversal, and default trust and retention.
`pnpm verify` passed: typecheck, oxlint, Prettier, Vitest 354 files /
3083 passed / 3 skipped, build, and `git diff --check`.
