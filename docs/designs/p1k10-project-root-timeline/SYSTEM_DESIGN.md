# P1K.10 Project Root and Timeline — System Design

This Design First gate was section 25 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 25.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 25. P1K.10 project root and timeline — Design First gate

Status: **accepted 2026-11-28 13:20 Europe/Berlin**, after PR #644 merged.
Parent design PR #627 remains the architectural roadmap. This section records
behavior verified on `main` at `800716340e22a92240ab5d769f5e347f0363c1e4`
(P1K.9 implementation, PR #643) and the extraction contract for slice P1K.10
only. The Project Owner accepted every row in section 25.17 at that time.
GitHub reviews on PR #644 were empty when it merged at 2026-11-28 13:15
Europe/Berlin (`26dfe51e56f8b37972dd167e71c6fa55e4920f85`). This status does
not rewrite that GitHub record. A separate implementation task was
authorized only after a later main verification succeeded. Documentation run
46143717431 failed at Pages deploy after a successful VitePress build. That
historical result stays a failure. This section does not
change application, daemon, CLI, or evidence-git runtime behavior, and it
does not authorize Neutron changes. Implementation follows main
`6fe72e99f53be471d1941032c74ea37c8f8c2a41` (PR #645), whose Documentation,
CodeQL, and Compatibility checks succeeded. Run 46143717431 on `26dfe51`
was not rerun.

The implementation is merged as PR #646 at 2026-11-28 15:13 Europe/Berlin
(`fecace86f4baf4a532d4cdd358f2cfc1e4c74cf3`). Documentation, CodeQL, and
Compatibility on that merge commit succeeded. At 2026-11-28 15:14
Europe/Berlin the Project Owner issued a later statement: As Project Owner, I
accept the successful verification of current main
`6fe72e99f53be471d1941032c74ea37c8f8c2a41` instead of rechecking the
previous SHA `26dfe51`. The historical GitHub Pages failure stays in the
documentation. I authorize the P1K.10 implementation according to the
approved Section 25.17. Prepare the next agent prompt.

That statement accepts the `6fe72e9` verification in place of a Documentation
rerun on `26dfe51` and authorizes this slice under section 25.17. It is one
minute after the merge timestamp. This section does not backdate it and does
not treat it as a GitHub review on PR #644. Historical run 46143717431 stays
a failure. No confirmed internal GitHub root cause is claimed.

### 25.1 Problem and scope

P1K.10 moves canonical project-root validation and the release timeline builder
out of `packages/application/src/index.ts` into
`packages/application/src/project-lifecycle/project-root.ts`.

| Name                         | Today            | After extraction                         |
| ---------------------------- | ---------------- | ---------------------------------------- |
| `ProjectRootError`           | public class     | public class on the leaf, re-exported    |
| `assertCanonicalProjectRoot` | public function  | public function on the leaf, re-exported |
| `ProjectTimelineOptions`     | public interface | public type on the leaf, re-exported     |
| `ProjectTimeline`            | public interface | public type on the leaf, re-exported     |
| `timelineProject`            | public function  | public function on the leaf, re-exported |

There are **no forwarding wrappers**. The barrel re-exports the leaf bindings,
so public class and function identity stay the leaf values (`instanceof` and
function identity match the owning module).

`getInteractiveWorkspaceState` still passes the local `timelineProject` binding
into `assembleInteractiveWorkspaceState`. The barrel therefore **imports** the
leaf symbols and **re-exports** them; it does not drop the local name.

`resolve` from `node:path` stays imported on the barrel because
`planPackUpdate` still calls it. Do not remove unrelated imports.

Proposed barrel arrangement (illustrative; implementation must match remaining
barrel composition exactly aside from this move):

```ts
import { resolve } from "node:path";
import {
  assertCanonicalProjectRoot,
  ProjectRootError,
  timelineProject,
} from "./project-lifecycle/project-root.js";
import type {
  ProjectTimeline,
  ProjectTimelineOptions,
} from "./project-lifecycle/project-root.js";

export { assertCanonicalProjectRoot, ProjectRootError, timelineProject };
export type { ProjectTimeline, ProjectTimelineOptions };

export async function getInteractiveWorkspaceState(
  options,
  fs = nodeFileSystem,
) {
  return assembleInteractiveWorkspaceState(options, fs, {
    inspectProject,
    doctorProject,
    diffProject,
    timelineProject,
  });
}
```

Measured on this baseline with `measureProductionSource`: `index.ts` is **793
effective** and **831 physical** lines. The contiguous root and timeline block
(lines 289–348) measures **56 effective** and **60 physical** lines. The parent
roadmap forecast removes about **51 effective** lines from the barrel after
re-export glue. **Post-P1K.10 forecast: about 742 effective lines** on the
central estimate; the phased table row **718** remains the rounded running
estimate from section 15. Re-measure during the implementation PR. Do not
present forecasts as observed results.

Preferred file budget is 250 effective lines; hard limit is 400.

**Branch name.** This Design PR uses
`cursor/docs-p1k10-project-root-timeline-design-e067`. `AGENTS.md` forbids
`cursor/` prefixes. The published branch and PR stay as-is unless the owner
authorizes a rename. Later work uses an approved prefix such as `docs/`.

### 25.2 Verified current behavior

Verified by reading `packages/application/src/index.ts`,
`packages/application/src/host-file-system.ts`,
`packages/evidence-git/src/index.ts`, `packages/daemon/src/daemon-canonical-root.ts`,
`packages/daemon/src/bin.ts`, `packages/cli/src/timeline-command.ts`, and
consumer imports on `8007163`.

#### `assertCanonicalProjectRoot`

1. `const canonicalRoot = resolve(root)` (`node:path`). Relative inputs are
   resolved against the process current working directory. This is **lexical**
   normalization, not `realpath`.
2. `await fs.exists(canonicalRoot)`. When the result is **false**, throw
   `ProjectRootError("invalid_root", "project root does not exist")`
   **immediately**. **`isSymbolicLink` is not called** on this branch.
3. When `exists` is true, `await fs.isSymbolicLink(canonicalRoot)`. When true,
   throw `ProjectRootError("stale_root", "project root is a symbolic link and is not stable")`.
4. Otherwise return `canonicalRoot`.

`fs` defaults to `nodeFileSystem`. `ProjectRootError.name` is
`"ProjectRootError"`. `clientErrorCode` is `"invalid_root" | "stale_root"`.
The class `extends Error`. Neither the function nor `nodeFileSystem` catches
errors thrown by a **custom** `FileSystem`.

**Path cases (current implementation):**

| Case                                               | What happens                                                                                                |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Lexically resolved relative path                   | `resolve` against cwd; then the checks above                                                                |
| Existing directory                                 | `exists` true, not a symlink → returned path                                                                |
| Existing regular file                              | `exists` true, not a symlink → **accepted** (no directory check)                                            |
| Direct symlink whose target exists                 | `nodeFileSystem.exists` uses `stat` (follows) so true; `isSymbolicLink` uses `lstat` so true → `stale_root` |
| Dangling symlink                                   | `stat` fails, `exists` returns false → `invalid_root`; `isSymbolicLink` not called                          |
| Symlink in a parent segment, leaf is not a symlink | `resolve` does not expand the parent; `lstat` of the leaf is not a symlink → accepted lexical path          |
| Missing path                                       | `exists` false → `invalid_root`; `isSymbolicLink` not called                                                |
| Custom `exists` throws                             | error propagates; `isSymbolicLink` not called                                                               |
| Custom `isSymbolicLink` throws after `exists` true | error propagates                                                                                            |
| `nodeFileSystem.exists` I/O error                  | caught inside `exists`, returns false → `invalid_root`                                                      |
| `nodeFileSystem.isSymbolicLink` I/O error          | caught inside `isSymbolicLink`, returns false → path accepted if `exists` was true                          |

#### `timelineProject`

1. `assertCanonicalProjectRoot(options.root)` with the **default**
   `nodeFileSystem`. Callers cannot pass a custom filesystem through
   `timelineProject`.
2. `collectGitEvidence` with `root` set to the validated path. `limit`,
   `timeoutMs`, `maxOutputBytes`, and `run` are copied only when
   `!== undefined`.
3. Return `{ root, ...createReleaseTimeline(options.caseId, evidence), diagnostics: [...evidence.diagnostics] }`.

**Evidence-git (verified in `packages/evidence-git/src/index.ts`):**

- Defaults inside `collectGitEvidence` when a property is omitted: limit 50
  (clamped 1–500), timeout 5000 ms (clamped 100–30000), max output 512 KiB
  (clamped 4096–4 MiB), `run` defaults to the built-in git runner.
- The `try` wraps the runner call and stdout parsing. A throw **inside that
  try** returns `status: "unavailable"` and `diagnostics: ["git-unavailable"]`.
  That is not a claim that every failure outside that `try` becomes
  unavailable evidence.
- `limit-reached` sets `diagnostics: ["commit-limit-reached"]` and
  `createReleaseTimeline` maps that to `quality: "bounded"` and finding
  `evidence-bounded`. `available` maps to `quality: "complete"` and empty
  findings. `unavailable` maps to `quality: "unavailable"` and finding
  `evidence-unavailable`.
- Events are commits sorted by timestamp, then commit id.
- A `GitRunner` observes `file`, `args`, `{ cwd, timeout, maxBuffer }`. It
  does **not** show whether optional properties were present on the object
  `timelineProject` passed to `collectGitEvidence`. Exact omission needs a
  test-level module mock of `@intentloom/evidence-git` (or an equivalent
  existing seam). Do not add a production injection callback.

`timelineProject` does not write under `root`.

#### Two timeline entry points (different root checks)

- **Library and daemon RPC** (`packages/daemon/src/bin.ts`) call
  `timelineProject`, which runs `assertCanonicalProjectRoot` first.
- **Standalone CLI** (`packages/cli/src/timeline-command.ts`) calls
  `collectGitEvidence` and `createReleaseTimeline` directly. It does **not**
  call `assertCanonicalProjectRoot`. P1K.10 does not retarget the CLI.
  These paths do **not** share root-validation semantics.

Daemon JSON-RPC handlers that call `assertCanonicalProjectRoot` may throw
`ProjectRootError` for a relative path **before** the application function,
with message `project root must be an absolute path`. That is a handler
pre-check, not `DaemonRootError`, and not `collectGitEvidence`.
`packages/daemon/src/daemon-canonical-root.ts` uses `DaemonRootError` and
`realpath` (section 25.9). Do not conflate those three error sites.

### 25.3 Proposed module ownership

Target: `packages/application/src/project-lifecycle/project-root.ts`.

The directory already owns project lifecycle operations. No
`project-lifecycle/index.ts`. No new `package.json` exports.

### 25.4 Public contracts

All five names stay on `@intentloom/application` with the same signatures.
Re-exports preserve class and function identity. `ProjectRootError` must keep
working for `instanceof` in `specialized-pack-external-apply.ts`.

Protocol `ProjectTimelineParams` / `ProjectTimelineResult` stay in
`@intentloom/protocol`.

### 25.5 Dependency direction

```mermaid
flowchart TB
  cli_timeline["CLI timeline-command.ts"]
  daemon_rpc["daemon bin.ts timeline RPC"]
  desktop["Desktop client"]
  protocol["protocol ProjectTimeline RPC"]
  neutron["neutron-tool-dispatch.ts"]
  workspace["getInteractiveWorkspaceState"]
  eq_apply["specialized-pack-external-apply.ts"]
  eq_daemon["daemon quality and specialized-pack handlers"]
  barrel["index.ts re-exports plus local binding"]
  leaf["project-lifecycle/project-root.ts"]
  fs["../host-file-system.js"]
  evidence["@intentloom/evidence-git"]
  path["node:path resolve"]
  daemon_root["daemon-canonical-root.ts DaemonRootError"]

  desktop --> protocol
  protocol --> daemon_rpc
  daemon_rpc --> barrel
  neutron --> barrel
  workspace --> barrel
  eq_apply --> barrel
  eq_daemon --> barrel
  eq_daemon --> daemon_root
  barrel --> leaf
  leaf --> fs
  leaf --> evidence
  leaf --> path
  cli_timeline --> evidence
```

Source: `project-root-timeline-dependencies.mmd`.

Desktop reaches timeline data through the daemon and protocol. It does not
import `@intentloom/application` for this flow. The CLI timeline edge is a
**source import of evidence-git**, not the same runtime path as daemon RPC.
Edges into the barrel are **source imports**. Re-exports are not extra runtime
wrapper calls.

Allowed leaf imports:

- `node:path` (`resolve`)
- `../host-file-system.js` (`FileSystem`, `nodeFileSystem`)
- `@intentloom/evidence-git` (`collectGitEvidence`, `createReleaseTimeline`,
  type `GitRunner`, type `ReleaseTimeline`)

Forbidden leaf imports: `../index.js`, `@intentloom/application`, daemon
internals, Engineering Quality modules, Neutron, Approved Apply.

`specialized-pack-external-apply.ts` keeps `from "../index.js"` until
**P1K.15**.

### 25.6 Consumer analysis

| Consumer                                                    | Import                     | Symbols                                          | Notes                                           |
| ----------------------------------------------------------- | -------------------------- | ------------------------------------------------ | ----------------------------------------------- |
| `packages/daemon/src/bin.ts`                                | `@intentloom/application`  | `timelineProject`                                | RPC; forwards limit, timeoutMs, maxOutputBytes  |
| `packages/daemon/src/engineering-quality-handlers.ts`       | `@intentloom/application`  | `assertCanonicalProjectRoot`, `ProjectRootError` | Absolute-path pre-check, then application check |
| `packages/daemon/src/specialized-pack-handlers.ts`          | same                       | same                                             | same pattern                                    |
| `packages/daemon/src/specialized-pack-external-handlers.ts` | same                       | same                                             | same pattern                                    |
| `specialized-pack-external-apply.ts`                        | `../index.js`              | both                                             | `instanceof`; retarget deferred to P1K.15       |
| `neutron-tool-dispatch.ts`                                  | `../../index.js`           | `timelineProject`                                | optional `run`, `limit`                         |
| `index.ts` `getInteractiveWorkspaceState`                   | local binding              | `timelineProject`                                | port into the read model                        |
| `interactive-workspace-read-model.ts`                       | injected port              | shape only                                       | no direct import of the function                |
| `packages/cli/src/timeline-command.ts`                      | `@intentloom/evidence-git` | collect + create                                 | **no** application root check                   |
| Desktop timeline UI                                         | daemon client + protocol   | `ProjectTimelineResult`                          | no application barrel import                    |
| `tests/project-timeline.test.ts`                            | application `index.js`     | `timelineProject`                                | stub `run`                                      |

No production consumer retarget in the design task.

### 25.7 Error and failure matrix

| Condition                                    | `assertCanonicalProjectRoot`                                 | `timelineProject`                                               | `collectGitEvidence`              |
| -------------------------------------------- | ------------------------------------------------------------ | --------------------------------------------------------------- | --------------------------------- |
| Missing root                                 | `invalid_root` after `exists` false; **no** `isSymbolicLink` | same, before Git                                                | not called                        |
| Dangling symlink (`nodeFileSystem`)          | `exists` false → `invalid_root`                              | same                                                            | not called                        |
| Direct symlink to an existing target         | `stale_root`                                                 | same                                                            | not called                        |
| Existing directory or regular file           | returns `resolve` result                                     | proceeds                                                        | runner `cwd` is that path         |
| Parent symlink, leaf not a symlink           | returns lexical path                                         | proceeds                                                        | runner `cwd` is that path         |
| Relative path                                | `resolve` against cwd, then the checks                       | same                                                            | not called if validation throws   |
| Custom `exists` throws                       | propagates                                                   | no filesystem argument; default `nodeFileSystem` only           | not called                        |
| Custom `isSymbolicLink` throws               | propagates after `exists` true                               | no filesystem argument; default `nodeFileSystem` only           | not called                        |
| `nodeFileSystem.exists` swallows I/O         | false → `invalid_root`                                       | same                                                            | not called                        |
| `nodeFileSystem.isSymbolicLink` swallows I/O | false → accept if exists                                     | may proceed                                                     | may run                           |
| Runner or parse throw inside evidence `try`  | —                                                            | `quality: "unavailable"`, diagnostics include `git-unavailable` | caught in that `try` only         |
| Commit limit reached                         | —                                                            | `quality: "bounded"`, finding `evidence-bounded`                | diagnostic `commit-limit-reached` |
| Evidence `available`                         | —                                                            | `quality: "complete"`                                           | empty diagnostics                 |

Custom `FileSystem` error propagation in this table applies to
`assertCanonicalProjectRoot`, which accepts an optional `FileSystem`.
It does not describe an injectable filesystem argument on `timelineProject`.
`timelineProject` calls `assertCanonicalProjectRoot(options.root)` with the
default `nodeFileSystem` only. A custom filesystem throw is reached by
calling `assertCanonicalProjectRoot` directly.

Daemon handler absolute-path failures and `DaemonRootError` are **not**
`collectGitEvidence` outcomes. See section 25.2 and 25.9.

### 25.8 Filesystem and Git evidence flows

```mermaid
sequenceDiagram
  participant Caller
  participant Leaf as project-root.ts
  participant FS as FileSystem
  participant Git as evidence-git

  Caller->>Leaf: timelineProject(options)
  Leaf->>Leaf: resolve(root)
  Leaf->>FS: exists(resolved)
  FS-->>Leaf: exists result
  alt exists is false
    Leaf-->>Caller: ProjectRootError invalid_root
  else exists is true
    Leaf->>FS: isSymbolicLink(resolved)
    FS-->>Leaf: symlink result
    alt isSymbolicLink is true
      Leaf-->>Caller: ProjectRootError stale_root
    else path accepted
      Leaf->>Git: collectGitEvidence
      Git-->>Leaf: GitEvidenceResult
      Leaf->>Git: createReleaseTimeline(caseId, evidence)
      Git-->>Leaf: ReleaseTimeline
      Leaf-->>Caller: ProjectTimeline diagnostics copy
    end
  end
```

Source: `project-root-timeline-sequence.mmd`.

The public `timelineProject` **is** the leaf function after a re-export. The
diagram does not insert a barrel wrapper hop. Git runs only after validation
returns. No `realpath`, directory check, or extra filesystem calls.

### 25.9 Daemon canonical root boundary (do not merge)

`canonicalProjectRoot` in `daemon-canonical-root.ts` requires an absolute path,
`lstat`, a real directory, symlink rejection, and `realpath`. It throws
`DaemonRootError`. Application `assertCanonicalProjectRoot` does none of the
absolute, directory, or `realpath` steps. Do not merge the implementations or
replace `DaemonRootError` with `ProjectRootError`.

### 25.10 Security and trust boundaries

Root validation is a host filesystem gate before read-only git evidence
(`trust: "local-observed-unverified"`). Preserving the current symlink check
is not a new authorization control and is not a claim of complete assurance.
No new network or telemetry. Accessibility, product discovery, and AI
evaluation are **NOT APPLICABLE**.

### 25.11 Alternatives, planning, and RAID

| Alternative                                          | Decision                                |
| ---------------------------------------------------- | --------------------------------------- |
| Leave the symbols on `index.ts`                      | Rejected                                |
| Split timeline into a second file                    | Rejected for this slice                 |
| `project-lifecycle` directory barrel                 | Rejected                                |
| Realpath or directory hardening                      | Rejected for P1K.10                     |
| Retarget Engineering Quality imports now             | Rejected; P1K.15                        |
| Merge daemon and application root checks             | Rejected                                |
| Fix the Windows durable-claim observation in this PR | Rejected; out of scope (see Duty Watch) |

**SWOT:** Strengths — one leaf, public re-exports, existing timeline test.
Weaknesses — CLI bypasses root validation; sparse root tests; Windows claim
observation recorded but not fixed here. Opportunities — Stage A before the
move. Threats — class-identity break if wrappers are introduced; scope drift
into Neutron.

**RACI:** Responsible — design author; Accountable — Project Owner; Consulted —
independent reviewer; Informed — Duty Watch readers.

**RAID:**

- Risk — repeating the P1K.9 sequence (implementation before owner matrix).
  Mitigation — section 25.13 order; Stage A only after design merge and a
  separate implementation authorization.
- Risk — commit `2633821` changed Neutron production code inside a
  documentation PR. Mitigation — that file is restored to `main` in the
  corrective commit; the Windows observation is recorded in `DUTY_WATCH.md`
  and is not authorized for implementation here.
- Assumption — evidence-git defaults and catch scope stay as read on `8007163`.
- Issue — P1K.9 section 24.10 owner matrix was not recorded when PR #643
  merged. Historical exception stands. It does not approve section 25.17.
- Dependency — P1K.9 is on `main` at `8007163`.

**Design First estimates** (not measured wall-clock for this correction pass):

| Measure                   | Estimate      |
| ------------------------- | ------------- |
| Human active effort       | 3–10 minutes  |
| AI agent execution effort | 40–75 minutes |
| Calendar duration         | 1–2 hours     |

This correction pass does not invent an observed duration.

**Main verification at `8007163` (current, not historical pending):**

| Workflow      | Run         | Result  |
| ------------- | ----------- | ------- |
| CodeQL        | 46138992949 | success |
| Compatibility | 46138992983 | success |
| Documentation | 46138992947 | success |

### 25.12 Test strategy

No new tests in this Design PR.

**Existing coverage:** `tests/project-timeline.test.ts`,
`tests/cli-timeline.test.ts` (CLI path without application root check),
`tests/daemon-canonical-root.test.ts`, `tests/daemon.test.ts`,
`tests/daemon-engineering-quality.test.ts`, `tests/evidence-git.test.ts`,
`tests/workspace-read-model-p1h7.test.ts`, architecture structure tests.

#### Stage A — public API, before extraction

- Missing root: `invalid_root`, and the test filesystem shows **`exists` only**
  (`isSymbolicLink` not called).
- Existing root: `exists` then `isSymbolicLink`, same path argument, same
  filesystem object identity where the spy can see it.
- Custom filesystem throws from `exists` and from `isSymbolicLink` propagate.
- Dangling symlink vs direct symlink (portable fixture; skip with a stated
  reason only where the platform cannot create the link).
- Relative root via a path argument `resolve` can see **without** changing
  `process.cwd` when a lexical expectation can be stated from `resolve` itself.
- Regular file accepted; directory accepted; parent-symlink leaf documented.
- `nodeFileSystem` swallow vs custom throw, as in section 25.2.
- Exact `ProjectRootError` name, message, `clientErrorCode`, and `instanceof`.
- `timelineProject` does not call `GitRunner` when root validation throws.
- Evidence defaults and explicit limit/timeout/maxBuffer visible on `GitRunner`.
- Exact property omission of the object passed to `collectGitEvidence` via a
  **test-level** module mock, not a new production callback.
- Complete, bounded, and unavailable timeline output; event order; diagnostics
  copy; read-only directory listing.
- CLI and daemon compatibility: CLI still skips `assertCanonicalProjectRoot`;
  daemon RPC still uses `timelineProject`.

#### Stage B — after extraction

- One implementation of each moved declaration.
- Barrel re-export identity equals the leaf (`ProjectRootError`,
  `assertCanonicalProjectRoot`, `timelineProject`).
- Public types still exported.
- No leaf import of `index.js`.
- No new package exports or wrappers.
- SCC sets stay `[3]` and `[4, 27, 3]`.
- `measureProductionSource` recorded from the implementation tree.
- `quality-exceptions.json` unchanged.
- Local `timelineProject` binding still passed by `getInteractiveWorkspaceState`.

### 25.13 Mandatory sequence

1. Proposed system design (this section).
2. Independent design review.
3. Explicit Project Owner acceptance of section **25.17** on this Design PR
   or another genuine dated approval source. Do not backdate it.
4. Owner merges the Design PR.
5. Main verification of that merge.
6. Separate implementation authorization that **references** the existing
   approval. The implementation PR does not collect the initial design approval.
7. Stage A characterization tests.
8. Production extraction.
9. Stage B architecture tests.
10. Independent implementation review.

Do not start P1K.11 or later, Engineering Quality retarget, or Neutron edits
in the implementation PR.

**Recorded order.** Steps 2 and 4 completed before step 3. PR #644 merged at
2026-11-28 13:15 Europe/Berlin with no GitHub review. Step 3 is the Project
Owner statement at 2026-11-28 13:20 Europe/Berlin, recorded in section 25.17
and `DUTY_WATCH.md`. It is not a backdated GitHub approval. Step 6 in that
statement stays inactive until step 5 succeeds. Step 5 completed for main
`6fe72e99f53be471d1941032c74ea37c8f8c2a41`: Documentation, CodeQL, and
Compatibility succeeded. The earlier Documentation run 46143717431 on
`26dfe51` was not rerun. Step 6 is the separate implementation that cites
this section. That implementation merged as PR #646 at 2026-11-28 15:13
Europe/Berlin. The 15:14 Europe/Berlin owner statement recorded above
authorizes that same slice. The statement time is after the merge.

### 25.14 Architecture metrics

| Metric               | Observed @ `8007163` | Forecast after P1K.10            |
| -------------------- | -------------------- | -------------------------------- |
| `index.ts` effective | 793                  | about 742 central; table row 718 |
| `index.ts` physical  | 831                  | re-measure                       |
| Moved block          | 56 effective         | leaf plus re-export glue         |
| Import-only SCC      | `[3]`                | unchanged                        |
| Re-export SCC        | `[4, 27, 3]`         | unchanged                        |

The leaf stays outside those components. Do not edit `quality-exceptions.json`.

### 25.15 Definition of Done (implementation, only after section 25.13 steps 1–6)

- [x] Implementation PR links the dated section 25.17 approval
- [x] Stage A landed before the production move
- [x] Stage B green
- [x] `pnpm verify` PASS
- [x] Measured lines and SCC recorded
- [x] `PROJECT_STATE.md` and `DUTY_WATCH.md` updated
- [x] No consumer retarget beyond re-exports and the local timeline binding
- [x] `daemon-canonical-root.ts` untouched

### 25.16 Non-goals

P1K.11 and later, CLI timeline retarget, merging daemon canonicalization,
realpath or directory hardening, Engineering Quality import retarget,
package export changes, protocol changes, Undo U4/U5, Neutron behavior
changes, evidence-git changes, and quality-exception edits.

The Windows Node 24 observation on
`lets only one concurrent caller own the shared durable directory` is recorded
in `DUTY_WATCH.md`. This design does not authorize a Neutron fix.

### 25.17 Design First acceptance matrix

The design required every row to be accepted on PR #644, or in another genuine
dated source, before merge. PR #644 merged at 2026-11-28 13:15 Europe/Berlin
(`26dfe51e56f8b37972dd167e71c6fa55e4920f85`). Its GitHub review list was empty.
This section does not add or backdate a GitHub approval review.

On 2026-11-28 13:20 Europe/Berlin the Project Owner accepted all ten rows.
That statement is the dated source. The implementation pull request cites this
section and `DUTY_WATCH.md`. It does not replace them.

The same statement authorizes a separate P1K.10 implementation task only after
main verification of `26dfe51` succeeds. It does not authorize Neutron changes.
That verification had not succeeded when this acceptance was recorded.

| #   | Maintainer confirms                                                   | Required |
| --- | --------------------------------------------------------------------- | -------- |
| 1   | Section 25 matches code on `8007163`                                  | yes      |
| 2   | Root-check order, messages, and codes in section 25.2 stay            | yes      |
| 3   | Timeline and evidence-git behavior in section 25.2 stay               | yes      |
| 4   | Public class, function, and type compatibility via re-export identity | yes      |
| 5   | `ProjectRootError` identity for existing `instanceof` consumers       | yes      |
| 6   | Daemon canonical root stays separate from application root checks     | yes      |
| 7   | Engineering Quality barrel import stays until P1K.15                  | yes      |
| 8   | Module path and dependency direction in section 25.5                  | yes      |
| 9   | Leaf stays outside SCC sets `[3]` and `[4, 27, 3]`                    | yes      |
| 10  | Stage A tests precede production extraction                           | yes      |

All ten rows: **accepted** by the Project Owner at 2026-11-28 13:20
Europe/Berlin. The later statement at 2026-11-28 15:14 Europe/Berlin, quoted
in the section 25 status, accepts main verification of `6fe72e9` and
authorizes the implementation. It does not replace these ten rows and it is
not backdated onto PR #644.

P1K.9 PR #643 merged without a recorded section 24.10 owner matrix. That
exception is unchanged and does not approve this matrix.

Each fenced diagram in this file is the same text as its `.mmd` source.
Mermaid is the only diagram format. Excalidraw and draw.io are not used
because these graphs are dependency and sequence records, not sketches that
need a freehand canvas.
