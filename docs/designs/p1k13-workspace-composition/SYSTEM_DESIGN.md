# P1K.13 Workspace Composition Bindings — System Design

This Design First gate was section 28 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 28.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 28. P1K.13 workspace composition bindings — Design First gate

Status: rows 1 through 10 of section 28.18 are **ACCEPTED**. Row 11 is
**PENDING**. This section is the Design First gate for slice P1K.13 only. It
does not authorize implementation. The acceptance record is in section 28.18.
Merging this design, a previous roadmap approval, and the task prompt that
requested this section were not owner acceptance of section 28.18. The parent roadmap in sections 9 and 10
remains the sequencing sketch. Section 28 is the verified contract.

Feasibility verdict: **feasible**. Alternative B is the recommended
architecture. No proposed leaf needs to import `packages/application/src/index.ts`.
That import is not an acceptable default, and this design does not use it.

### 28.1 Task triage

Printed before planning, then reassessed after discovery. The session model
was not switched. No subagent was launched.

```text
Task: P1K.13 workspace composition bindings — Design First
Environment: Cursor
Score: 5/10
Blast Radius: 2
Ambiguity: 1
Risk: 0
Verification: 2
Unknowns: 0
Recommended Model: mid
Reasoning Effort: high
Context Budget: larger
Delegation: none
Approval Required: yes
Stop Condition: Stop before repository edits if current main Compatibility is incomplete. Stop the design if a leaf would have to import the application barrel. Otherwise stop when the documentation pull request is ready for independent review.
```

The preliminary score was also 5/10, with blast radius 1 and unknowns 1.
Discovery raised blast radius to 2 because the documentation change touches
more than five files, and it lowered unknowns to 0 because the dependency
graph, consumers, and measurements were read from this checkout. The sum
stays 5. Ambiguity stays 1: alternatives A, B, and C were compared, and the
import graph leaves one safe default. This is still an architectural choice,
so the grilling workflow applies. Questions that the repository can answer
are answered below. Decisions that belong to the Project Owner were
**PENDING** in section 28.18 when this design was written. Section 28.18
records which rows the Project Owner has since accepted. Silence is not
acceptance.

### 28.2 Problem and scope

`packages/application/src/index.ts` still owns three public declarations that
only bind existing workspace reads:

- `InteractiveWorkspaceState` (lines 536–554)
- `getInteractiveWorkspaceState` (lines 556–577)
- `syncLocalWorkspaceState` (lines 633–643)

Section 3.1 still lists `InteractiveWorkspaceState` at the original inventory
lines 1635–1653. Those line numbers are not the current file. The
remeasurement on `3d641e4` is the line range above, still 19 effective lines.

`getInteractiveWorkspaceState` returns the promise from
`assembleInteractiveWorkspaceState` and passes `inspectProject`,
`doctorProject`, `diffProject`, and `timelineProject`.
`syncLocalWorkspaceState` returns the promise from
`assembleLocalWorkspaceSyncState` and passes `inspectProject`,
`doctorProject`, `listWorkspaceConversations`, and
`listNeutronSubagentTasks`. Both default `fs` to `nodeFileSystem`.

Those callees already live on leaves. P1H.7 moved the assemblers and
`LocalWorkspaceSyncState` to
`packages/application/src/workspace/interactive-workspace-read-model.ts`.
P1I moved inspection, doctor, and diff. P1K.10 moved `timelineProject`.
P1K.8 moved `listWorkspaceConversations`. P1J moved
`listNeutronSubagentTasks`. The barrel is no longer the owner of any port.
Keeping the two bindings on the barrel is leftover composition, not a
remaining domain rule.

This slice moves only those three declarations onto two existing-package
leaves and re-exports them from the barrel. It does not change the
assemblers, the ports, the CLI, the daemon, Desktop, or MCP.

### 28.3 Current architecture and responsibility map

```mermaid
flowchart TB
  cliUi["CLI ui-command.ts"]
  cliNeutron["CLI neutron-command.ts"]
  cliBarrel["CLI index.ts star re-export"]
  barrel["application index.ts"]
  readModel["interactive-workspace-read-model.ts"]
  inspect["project-inspection.ts"]
  doctor["doctor-project.ts"]
  diff["project-plan.ts"]
  timeline["project-root.ts"]
  conversations["workspace-conversation-store.ts"]
  tasks["legacy-subagent-task-record.ts"]
  audit["security-audit-report-store.ts"]
  sessions["agent-session.ts"]
  host["host-file-system.ts"]

  cliUi -->|"getInteractiveWorkspaceState"| barrel
  cliNeutron -->|"syncLocalWorkspaceState"| barrel
  cliBarrel -->|"export star"| barrel
  barrel -->|"value import of both assemblers"| readModel
  barrel -->|"passes inspectProject doctorProject diffProject timelineProject"| readModel
  barrel -->|"passes inspectProject doctorProject listWorkspaceConversations listNeutronSubagentTasks"| readModel
  barrel --> inspect
  barrel --> doctor
  barrel --> diff
  barrel --> timeline
  barrel --> conversations
  barrel --> tasks
  barrel --> host
  readModel -->|"calls injected ports"| inspect
  readModel -->|"calls injected ports"| doctor
  readModel -->|"calls injected ports"| diff
  readModel -->|"calls injected ports"| timeline
  readModel -->|"calls injected ports"| conversations
  readModel -->|"calls injected ports"| tasks
  readModel --> audit
  readModel --> sessions
  readModel --> host
```

Editable source: `workspace-composition-current.mmd`.

| Responsibility                      | Current owner                                   | Public?                       |
| ----------------------------------- | ----------------------------------------------- | ----------------------------- |
| `InteractiveWorkspaceState`         | `index.ts`                                      | type export                   |
| `getInteractiveWorkspaceState`      | `index.ts`                                      | value export                  |
| `syncLocalWorkspaceState`           | `index.ts`                                      | value export                  |
| `LocalWorkspaceSyncState`           | `workspace/interactive-workspace-read-model.ts` | `export type` from the barrel |
| `assembleInteractiveWorkspaceState` | same read model                                 | no                            |
| `assembleLocalWorkspaceSyncState`   | same read model                                 | no                            |
| `inspectProject`                    | `project-lifecycle/project-inspection.ts`       | barrel re-export              |
| `doctorProject`                     | `project-lifecycle/doctor-project.ts`           | barrel re-export              |
| `diffProject`                       | `project-lifecycle/project-plan.ts`             | barrel re-export              |
| `timelineProject`                   | `project-lifecycle/project-root.ts`             | barrel re-export              |
| `listWorkspaceConversations`        | `workspace/workspace-conversation-store.ts`     | barrel re-export              |
| `listNeutronSubagentTasks`          | `workspace/legacy-subagent-task-record.ts`      | barrel re-export              |
| `FileSystem`, `nodeFileSystem`      | `host-file-system.ts`                           | barrel re-export              |

`doctorProject` still has an optional third argument,
`validationResults`, defaulting to `[]`. The assembler calls it with two
arguments. `timelineProject` does not take a filesystem. The bindings do not
wrap either function.

There is no `packages/application/src/workspace/index.ts`. The package
export map has twelve keys and no workspace subpath:

`.` , `./model-adapter`, `./ollama-model-adapter`, `./neutron-runtime`,
`./neutron-n2`, `./neutron-context-assembly`, `./neutron-n4`,
`./neutron-scheduler`, `./neutron-graph-mutation`, `./neutron-session`,
`./engineering-assessment`, `./engineering-quality`.

### 28.4 Consumers

Direct production callers, all through `@intentloom/application`:

- `packages/cli/src/ui-command.ts` imports `getInteractiveWorkspaceState`
  and the `InteractiveWorkspaceState` type. `runUiCommand` passes
  `{ root, projectId, activeView }` and the CLI filesystem.
- `packages/cli/src/neutron-command.ts` imports `syncLocalWorkspaceState`.
  The `sync` section passes `{ root }` and the CLI filesystem. It does not
  pass `projectId`.
- `packages/cli/src/index.ts` star-re-exports `@intentloom/application`, so
  every public name stays visible from the CLI package entry.

Direct test callers of the public functions:

- `tests/workspace-read-model-p1h7.test.ts`
- `tests/security-audit-behavior-p1h6.test.ts`
- `tests/interactive-ui.test.ts`
- `tests/cli-neutron.test.ts`
- `tests/neutron-orchestration.test.ts`
- `tests/legacy-subagent-task-record-p1j-characterization.test.ts`
- `tests/v1-client-surface-equivalence.test.ts`
- `tests/v1-compatibility-contract.test.ts`

Transitive or neighboring surfaces that do **not** import these symbols:

- `apps/desktop` does not import `@intentloom/application`. Workspace views
  use `@intentloom/protocol`. This slice does not change them.
- `packages/daemon` imports other application operations. A repository search
  found no reference to `getInteractiveWorkspaceState`,
  `syncLocalWorkspaceState`, or `InteractiveWorkspaceState`.
- `packages/mcp-server` imports other application operations, including
  `nodeFileSystem`. It does not import these three declarations.

The only production definition of the two functions is the barrel. The read
model does not call them. No proposed leaf imports the barrel.

### 28.5 Domain boundaries

The ubiquitous language already has Agent Workspace. These bindings are
application composition over that read model. They are not a new bounded
context, aggregate, or domain event. `InteractiveWorkspaceState` is the
public snapshot type. `LocalWorkspaceSyncState` stays the sync snapshot
owned by the read model. The private `InteractiveWorkspaceView` union inside
the read model stays private. This slice does not unify those two spellings.

`docs/governance/DOMAIN_MODELING.md` does not require a new pattern here.
No ADR is required: the move follows ADR-0033 and ADR-0036 by keeping the
same public operations, and it follows the P1K dependency rule that a leaf
must not import the barrel.

### 28.6 Proposed architecture

```text
packages/application/src/index.ts
packages/application/src/workspace/interactive-workspace-composition.ts
packages/application/src/workspace/local-workspace-sync.ts
packages/application/src/workspace/interactive-workspace-read-model.ts
```

The first three lines are the only production files this slice changes or
adds. The read model is not edited. No `workspace/index.ts` is added. No
package export key is added. No new directory is added.

```mermaid
flowchart TB
  cliUi["CLI ui-command.ts"]
  cliNeutron["CLI neutron-command.ts"]
  cliBarrel["CLI index.ts star re-export"]
  barrel["application index.ts"]
  interactive["interactive-workspace-composition.ts"]
  sync["local-workspace-sync.ts"]
  readModel["interactive-workspace-read-model.ts"]
  inspect["project-inspection.ts"]
  doctor["doctor-project.ts"]
  diff["project-plan.ts"]
  timeline["project-root.ts"]
  conversations["workspace-conversation-store.ts"]
  tasks["legacy-subagent-task-record.ts"]
  audit["security-audit-report-store.ts"]
  sessions["agent-session.ts"]
  host["host-file-system.ts"]

  cliUi -->|"unchanged package import"| barrel
  cliNeutron -->|"unchanged package import"| barrel
  cliBarrel -->|"export star"| barrel
  barrel -->|"direct re-export"| interactive
  barrel -->|"direct re-export"| sync
  barrel -->|"export type LocalWorkspaceSyncState"| readModel
  interactive -->|"same options and fs"| readModel
  sync -->|"same options and fs"| readModel
  interactive --> inspect
  interactive --> doctor
  interactive --> diff
  interactive --> timeline
  interactive --> host
  sync --> inspect
  sync --> doctor
  sync --> conversations
  sync --> tasks
  sync --> host
  readModel --> audit
  readModel --> sessions
  readModel --> host
```

Editable source: `workspace-composition-proposed.mmd`.

Ownership after the move:

| Declaration                    | Canonical owner                                  | Barrel                                                        |
| ------------------------------ | ------------------------------------------------ | ------------------------------------------------------------- |
| `InteractiveWorkspaceState`    | `workspace/interactive-workspace-composition.ts` | `export { type InteractiveWorkspaceState }`                   |
| `getInteractiveWorkspaceState` | same file                                        | `export { getInteractiveWorkspaceState }`                     |
| `syncLocalWorkspaceState`      | `workspace/local-workspace-sync.ts`              | `export { syncLocalWorkspaceState }`                          |
| `LocalWorkspaceSyncState`      | read model, unchanged                            | `export type { LocalWorkspaceSyncState } from` the read model |

The barrel re-export is the public function. After the move,
`getInteractiveWorkspaceState` on `@intentloom/application` is the same
function object as the composition-leaf export, and
`syncLocalWorkspaceState` is the same function object as the sync-leaf
export. There is no forwarding wrapper on the barrel.

`InteractiveWorkspaceState` moves with `getInteractiveWorkspaceState`.
P1H.7 left it on the barrel because its field types were declared only
there. That reason is gone: `ProjectInspection` and `DoctorFinding` live in
`project-lifecycle-contracts.ts`, `Plan` lives in `project-change.ts`,
`ProjectTimeline` lives in `project-root.ts`, and
`ContinuousSecurityAuditReport` and `AgentSessionItem` live in
`@intentloom/protocol`. The public interface text stays the same, including
`readonly`, `null`, and the seven active-view literals
`inspect`, `doctor`, `diff`, `timeline`, `health`, `security`, and
`sessions`.

### 28.7 Dependency direction and import mapping

Neither leaf imports `index.ts`, `index.js`, or `@intentloom/application`.

`interactive-workspace-composition.ts` imports:

| Symbol                                              | Module                                                            |
| --------------------------------------------------- | ----------------------------------------------------------------- |
| `AgentSessionItem`, `ContinuousSecurityAuditReport` | `@intentloom/protocol` (type only)                                |
| `nodeFileSystem`, `FileSystem`                      | `../host-file-system.js`                                          |
| `inspectProject`                                    | `../project-lifecycle/project-inspection.js`                      |
| `doctorProject`                                     | `../project-lifecycle/doctor-project.js`                          |
| `diffProject`                                       | `../project-lifecycle/project-plan.js`                            |
| `timelineProject`, `ProjectTimeline`                | `../project-lifecycle/project-root.js`                            |
| `DoctorFinding`, `ProjectInspection`                | `../project-lifecycle/project-lifecycle-contracts.js` (type only) |
| `Plan`                                              | `../project-change.js` (type only)                                |
| `assembleInteractiveWorkspaceState`                 | `./interactive-workspace-read-model.js`                           |

The port object is exactly:

```text
{
  inspectProject,
  doctorProject,
  diffProject,
  timelineProject,
}
```

`local-workspace-sync.ts` imports:

| Symbol                                                       | Module                                       |
| ------------------------------------------------------------ | -------------------------------------------- |
| `nodeFileSystem`, `FileSystem`                               | `../host-file-system.js`                     |
| `inspectProject`                                             | `../project-lifecycle/project-inspection.js` |
| `doctorProject`                                              | `../project-lifecycle/doctor-project.js`     |
| `listWorkspaceConversations`                                 | `./workspace-conversation-store.js`          |
| `listNeutronSubagentTasks`                                   | `./legacy-subagent-task-record.js`           |
| `assembleLocalWorkspaceSyncState`, `LocalWorkspaceSyncState` | `./interactive-workspace-read-model.js`      |

The port object is exactly:

```text
{
  inspectProject,
  doctorProject,
  listWorkspaceConversations,
  listNeutronSubagentTasks,
}
```

Key order is part of the contract because `Object.keys` can observe it.
Each property is the canonical function, not a wrapper. The implementation
imports those functions from the modules above, so the leaf binding and the
existing barrel binding are the same function objects.

The barrel deletes the value import of the two assemblers. It keeps the
existing import-and-export pairs for `inspectProject`, `doctorProject`,
`diffProject`, `initProject`, `timelineProject`, the Neutron task functions,
and the conversation functions. Those pairs are still used by the public
re-exports. This slice does not convert them to `export { ... } from`.

The exact edit for `LocalWorkspaceSyncState` is this. Today the barrel has
one import block from the read model (lines 518–522 on `e377b29`, two
assemblers plus `type LocalWorkspaceSyncState`) and a separate
`export type { LocalWorkspaceSyncState };` (line 534). After the move the
whole import block is deleted, and line 534 becomes
`export type { LocalWorkspaceSyncState } from
"./workspace/interactive-workspace-read-model.js";`. The barrel keeps no
local binding of that type. The barrel line count in section 28.12 assumes
this form. The P1H.7 structure assertion
`toContain("export type { LocalWorkspaceSyncState }")` accepts it, so that
assertion does not need to change.

Two local type imports become unused once the interface leaves the barrel,
and lint would reject them:

- `import type { Plan } from "./project-change.js"`. The public type stays
  on the existing `export type { Change, ChangeKind, Plan } from
"./project-change.js"`.
- `type DoctorFinding` and `type ProjectInspection` in the local contracts
  import. The public types stay on the existing `export type` from
  `project-lifecycle-contracts.ts`.

That cleanup removes the import-only edge from `index.ts` to
`project-change.ts`. `project-change.ts` has no relative imports and is in
no strongly connected component. Removing the edge cannot add or remove a
component member. `DoctorFinding` and `ProjectInspection` remain reachable
from the barrel through the existing `export type` from the contracts
module, which is a re-export edge, not a new cycle.

`applicationCycles` counts `import type` as an import edge. The new leaves'
type imports point at modules whose closures do not include `index.ts`.

Measured on `3d641e4a8a6b066ade281ce53b215d4a522b5b39` with the same
specifier resolver as `tests/application-source-cycles.ts`. `reachesIndex`
is false for every owner the leaves import:

| Seed                                               | Closure size | Reaches `index.ts` |
| -------------------------------------------------- | -----------: | ------------------ |
| `workspace/interactive-workspace-read-model.ts`    |            6 | no                 |
| `project-lifecycle/project-inspection.ts`          |           10 | no                 |
| `project-lifecycle/doctor-project.ts`              |           38 | no                 |
| `project-lifecycle/project-plan.ts`                |           16 | no                 |
| `project-lifecycle/project-root.ts`                |            3 | no                 |
| `project-lifecycle/project-lifecycle-contracts.ts` |            5 | no                 |
| `workspace/workspace-conversation-store.ts`        |            4 | no                 |
| `workspace/legacy-subagent-task-record.ts`         |            4 | no                 |
| `host-file-system.ts`                              |            2 | no                 |
| `project-change.ts`                                |            1 | no                 |
| `agent-session/agent-session.ts`                   |            4 | no                 |
| `security/security-audit-report-store.ts`          |            4 | no                 |

The read-model closure is the module itself plus `agent-session.ts`,
`host-file-system.ts`, `security-audit-report-store.ts`, and
`project-path.ts` / `project-scan-exclusions.ts` behind those. It does not
include `continuous-security-audit.ts`. The new leaves do not add that
import.

### 28.8 Public API compatibility

| Contract        | Required result                                                                                                                                                                                 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Names           | `InteractiveWorkspaceState`, `getInteractiveWorkspaceState`, `syncLocalWorkspaceState`, and `LocalWorkspaceSyncState` stay exported from `@intentloom/application`                              |
| Value identity  | The two functions on the package are the leaf functions (`===`)                                                                                                                                 |
| Type identity   | `InteractiveWorkspaceState` is not a runtime value. `"InteractiveWorkspaceState" in application` stays false. The same is already true for `LocalWorkspaceSyncState`                            |
| Options         | `getInteractiveWorkspaceState` keeps `{ root: string; projectId?: string; activeView?: <seven literals> }`. `syncLocalWorkspaceState` keeps `{ root: string; projectId?: string }`              |
| Filesystem      | Second parameter `fs: FileSystem = nodeFileSystem`. Omitted and explicit `undefined` both select `nodeFileSystem`. Any other value is forwarded by object identity                              |
| Return          | `Promise<InteractiveWorkspaceState>` and `Promise<LocalWorkspaceSyncState>`                                                                                                                     |
| Delegation      | `return assemble...(options, fs, ports)` with the same options object, not a copy                                                                                                               |
| Active view     | The binding does not default `activeView`. The assembler still uses `options.activeView ?? "inspect"`                                                                                           |
| Project id      | The assembler still uses `options.projectId ?? "project-local"`                                                                                                                                 |
| Package exports | The twelve keys, their order, and their targets stay                                                                                                                                            |
| CLI             | `intentloom ui` and `intentloom neutron sync` keep their current calls. The UI cast that omits `health` from its local view union stays as it is. The application union still includes `health` |

`LocalWorkspaceSyncState` fields stay `projectId`, `root`, `readiness`,
`findingsCount`, `securityScore` (`number | null`), `activeConversationsCount`,
`subagentTasksCount`, and `syncedAt`, all `readonly` where they are today.
A stored health score of `0` stays `0`.

### 28.9 Execution flows

Success path for the interactive binding. Editable source:
`workspace-composition-sequence.mmd`.

```mermaid
sequenceDiagram
  participant Caller
  participant Binding as getInteractiveWorkspaceState
  participant Assemble as assembleInteractiveWorkspaceState
  participant Inspect as inspectProject
  participant Doctor as doctorProject
  participant Diff as diffProject
  participant Timeline as timelineProject
  participant Audit as getSecurityAuditReport
  participant Sessions as listAgentSessions

  Caller->>Binding: options and optional fs
  alt fs omitted or undefined
    Binding->>Binding: fs is nodeFileSystem
  else caller supplied fs
    Binding->>Binding: forward that FileSystem object
  end
  Binding->>Assemble: same options object, same fs, four canonical ports
  par concurrent reads
    Assemble->>Inspect: root and fs
    Inspect-->>Assemble: ProjectInspection
  and
    Assemble->>Doctor: root, profile generic, adapters codex, and fs
    Doctor-->>Assemble: DoctorPlan
  and
    Assemble->>Diff: root, profile generic, adapters codex, dryRun true, and fs
    Diff-->>Assemble: Plan
  and
    Assemble->>Timeline: root, caseId tui-timeline, limit 50
    Note over Timeline: timelineProject receives no filesystem argument
    Timeline-->>Assemble: ProjectTimeline
  and
    Assemble->>Audit: root and fs
    Audit-->>Assemble: stored report or null
  and
    Assemble->>Sessions: root and fs
    Sessions-->>Assemble: readonly sessions
  end
  Note over Assemble: activeView defaults to inspect inside the assembler
  Assemble-->>Binding: InteractiveWorkspaceState
  Binding-->>Caller: same promise result
```

Success and failure path for sync. Editable source:
`workspace-composition-sync-sequence.mmd`. The awaits stay sequential.
`listWorkspaceConversations` is not called when an earlier await rejects.
That matches the current assembler and
`tests/workspace-read-model-p1h7.test.ts`.

```mermaid
sequenceDiagram
  participant Caller
  participant Binding as syncLocalWorkspaceState
  participant Assemble as assembleLocalWorkspaceSyncState
  participant Inspect as inspectProject
  participant Doctor as doctorProject
  participant Audit as getSecurityAuditReport
  participant Conversations as listWorkspaceConversations
  participant Tasks as listNeutronSubagentTasks

  Caller->>Binding: options and optional fs
  alt fs omitted or undefined
    Binding->>Binding: fs is nodeFileSystem
  else caller supplied fs
    Binding->>Binding: forward that FileSystem object
  end
  Binding->>Assemble: same options object, same fs, four canonical ports
  Assemble->>Inspect: root and fs
  alt inspectProject rejects
    Inspect-->>Assemble: rejection
    Assemble-->>Binding: same rejection
    Binding-->>Caller: propagated rejection and later ports are not called
  else inspection returned
    Inspect-->>Assemble: inspection with readiness
    Assemble->>Doctor: root, profile generic, adapters codex, and fs
    alt doctorProject rejects
      Doctor-->>Assemble: rejection
      Assemble-->>Binding: same rejection
      Binding-->>Caller: propagated rejection
    else doctor returned
      Doctor-->>Assemble: DoctorPlan
      Assemble->>Audit: root and fs
      alt getSecurityAuditReport rejects
        Audit-->>Assemble: rejection
        Assemble-->>Binding: same rejection
        Binding-->>Caller: propagated rejection and conversations are not listed
      else report returned or missing
        Audit-->>Assemble: report or null
        Assemble->>Conversations: root and fs
        Conversations-->>Assemble: conversation records
        Assemble->>Tasks: root and fs
        Tasks-->>Assemble: task records
        Assemble-->>Binding: LocalWorkspaceSyncState
        Binding-->>Caller: same promise result
      end
    end
  end
```

The sync diagram draws the inspect, doctor, and audit rejections at
their own awaits, then the success path through conversations and tasks.

Failure classes for the interactive binding. Editable source:
`workspace-composition-failure-sequence.mmd`.

```mermaid
sequenceDiagram
  participant Caller
  participant Interactive as getInteractiveWorkspaceState
  participant Sync as syncLocalWorkspaceState
  participant Assemble as assembler

  Note over Caller, Assemble: Caught interactive readers still resolve
  Caller->>Interactive: getInteractiveWorkspaceState
  Interactive->>Assemble: same options, fs, and ports
  Assemble-->>Interactive: snapshot with null or an empty session list
  Interactive-->>Caller: resolved snapshot

  Note over Caller, Assemble: doctorProject rejection propagates
  Caller->>Interactive: getInteractiveWorkspaceState
  Interactive->>Assemble: same options, fs, and ports
  Assemble-->>Interactive: doctor rejection
  Interactive-->>Caller: same rejection

  Note over Caller, Assemble: sync rejection stops later awaits
  Caller->>Sync: syncLocalWorkspaceState
  Sync->>Assemble: same options, fs, and ports
  Assemble-->>Sync: rejection from the current await
  Sync-->>Caller: same rejection and later ports are not called
```

### 28.10 Error, filesystem, and security boundaries

The bindings contain no `try/catch` and no call to a `FileSystem` method.
They return the assembler promise, so the rejection object is the assembler
rejection. No new error type is introduced.

| Failure                                                            | Interactive result         | Sync result                                        |
| ------------------------------------------------------------------ | -------------------------- | -------------------------------------------------- |
| `inspectProject` rejects                                           | `inspect` is `null`        | rejection propagates; later awaits do not run      |
| `doctorProject` rejects                                            | rejection propagates       | rejection propagates                               |
| `diffProject` rejects                                              | `diff` is `null`           | not called                                         |
| `timelineProject` rejects, including `ProjectRootError`            | `timeline` is `null`       | not called                                         |
| `getSecurityAuditReport` rejects                                   | `auditReport` is `null`    | rejection propagates; conversations are not listed |
| missing or unreadable audit report                                 | `auditReport` is `null`    | `securityScore` is `null`                          |
| stored score `0`                                                   | report score stays `0`     | `securityScore` is `0`                             |
| `listAgentSessions` rejects                                        | `sessions` is `[]`         | not called                                         |
| `listWorkspaceConversations` or `listNeutronSubagentTasks` rejects | not called by this binding | rejection propagates                               |

`runContinuousSecurityAudit` is not on either path. The read model reads
the stored report through `getSecurityAuditReport`. This slice does not
change that, and it does not make the readers execute an audit.

Filesystem boundary: the caller chooses the `FileSystem`. The default is
the `nodeFileSystem` object from `host-file-system.ts`. Path containment,
symlink inspection, and timeline canonicalization stay inside the current
callees. The bindings do not resolve a root and do not write. Persistence
behavior stays whatever the unchanged callees do today. Stage A records the
public functions' mutation counts on a memory filesystem and the extraction
keeps those counts. This design does not claim a new zero-write proof beyond
the current tests and that future characterization.

Security boundary: no new trust boundary, network call, or capability.
Doctor and diff stay on the assembler inputs `profile: "generic"`,
`adapters: ["codex"]`, and, for diff, `dryRun: true`. Conversation listing
and task listing stay read paths. Secret redaction inside the conversation
store is unchanged because that store is not edited.

Accessibility, product analytics, and AI evaluation are **NOT APPLICABLE**.
This design does not change a user-facing interface, a telemetry event, or
an evaluation set. The CLI text and JSON shapes stay behind the same
functions.

Renderer note: VitePress does not render Mermaid. The `.mmd` files are the
editable source, and the fenced copies in this section match those files.
Mermaid 12.4.1 `parse` accepted all five diagrams. The three sequence
diagrams parsed in plain Node. The two flowcharts parsed after a jsdom
window was installed, because flowchart text sanitizing calls DOMPurify and
that call throws `DOMPurify.addHook is not a function` in this headless Node
process before a window exists. That exception is an environment limit of
the flowchart sanitizer, not a diagram syntax error. The failure sequence
uses notes rather than shaded `rect` blocks. `par` and `alt` follow the
sequence grammar already used in this folder.

### 28.11 Alternatives

| Option                                                                                      | Result                                                                                                                                                                                                                                             | Decision      |
| ------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| A. Leave both bindings on `index.ts`                                                        | No cycle risk and no test-path updates. The barrel keeps 52 effective lines of composition that no longer own their callees. P1K.17 still lists P1K.13 as a prerequisite, so deferring the move keeps the export-from barrel blocked on this slice | Reject        |
| B. Two leaves, direct imports from the current owners, barrel re-exports the same functions | Matches the distinct port sets. Closures do not reach the barrel, so no new component is created. Public identity is the leaf function. Test updates are path assertions, not weaker contracts                                                     | **Recommend** |
| C. Another dependency-injection composition module                                          | Justified only if a leaf otherwise had to import the barrel. P1H.7 already injected these ports for that reason. The owners are leaves now. A second seam would add a module without removing a cycle                                              | Reject        |

A one-file variant of B would also avoid the barrel, and it would stay under
the file budget. It is not recommended. The interactive binding owns a
public snapshot type and four project-lifecycle ports. The sync binding owns
no snapshot type and two workspace ports. Separate files keep that
difference visible and match the section 10 targets. The owner can still
choose one file in section 28.18; this design does not expand the slice to
make either shape fit.

Option B does not retarget Neutron, Approved Apply, or engineering-quality
imports. P1K.14 through P1K.16 keep their current prerequisites and their
section 16 membership forecasts. P1K.17 still waits for P1K.13, P1K.15, and
P1K.16.

### 28.12 Measurements and forecast

Observed on `3d641e4a8a6b066ade281ce53b215d4a522b5b39` with
`measureProductionSource`. Node v22.23.5, pnpm 10.12.4. These are
measurements, not forecasts.

| File or declaration                            | Effective | Physical |
| ---------------------------------------------- | --------: | -------: |
| `packages/application/src/index.ts`            |       629 |      659 |
| `InteractiveWorkspaceState` (lines 536–554)    |        19 |       19 |
| `getInteractiveWorkspaceState` (lines 556–577) |        22 |       22 |
| `syncLocalWorkspaceState` (lines 633–643)      |        11 |       11 |
| read model, locked by P1H.7 and not edited     |       205 |      219 |

`applicationCycles(false)` sizes are `[3]`. `applicationCycles(true)` sizes
are `[4, 27, 3]`. Member lists match section 8.1 exactly, including file
order. The comparison was the arrays, not only the sizes.

Forecast, separate from the measurement. A Prettier 3.9.6 formatting of the
proposed barrel and the two leaves was measured in a temporary copy. It was
not written into the repository.

| Forecast file                                                 | Effective | Physical |
| ------------------------------------------------------------- | --------: | -------: |
| `index.ts` after the move and the unused type-import deletion |       574 |      602 |
| `interactive-workspace-composition.ts`                        |        59 |       61 |
| `getInteractiveWorkspaceState` inside that leaf               |        22 |       22 |
| `local-workspace-sync.ts`                                     |        20 |       21 |
| `syncLocalWorkspaceState` inside that leaf                    |        11 |       11 |

The net barrel change is 55 effective lines (629 − 574), not the section 10
sketch of about 46. The difference is the assembler import and the two
unused type imports leaving with the 52 lines of interface and function
text, minus six re-export lines. Section 15's cell of 569 was a running
estimate that assumed a post-P1K.12 barrel near 615. The observed
post-P1K.12 barrel is 629. The 569 cell stays historical. Stage B locks the
measured file, not 574 and not 569. A different import grouping may change
physical lines by a few blanks. It must not change the function texts, so
the 22, 19, and 11 line function and interface figures stay unless a
formatter wraps a signature. If that happens, Stage B records the observed
function size and still enforces the 40-line preference and the 80-line hard
limit.

Both leaves are under the 250-line preference. Neither function exceeds 40
effective lines. `quality-exceptions.json` is not edited. The existing
exception and its P1J hash stay.

### 28.13 Strongly connected components

Current membership is section 8.1, re-measured on this commit. P1K.13 must
leave that membership unchanged:

- Import-only: the Neutron mutation trio only.
- Re-export size 4: the four extension-update files.
- Re-export size 27: the Approved Apply component that still contains
  `index.ts`, ending with `inception-flow.ts` and `index.ts` in the section
  8.1 order.
- Re-export size 3: the same Neutron trio.

Both new files stay outside every component. The read model stays outside
every component. No cycle allowlist is extended. P1K.14's predicted drop
from 27 to 19 files is unchanged because this slice does not retarget the
engine, harness, quality, or adoption back-edges.

### 28.14 Planning

Objective: remove barrel-owned workspace composition now that every port has
a leaf owner, without any user-facing change. Engineering value is a smaller
barrel, one owner per declaration, and a P1K.17 prerequisite that does not
enlarge the Approved Apply component. This is not a new product capability.

Work breakdown:

1. This design, independent review, and explicit section 28.18 acceptance.
2. Separate implementation authorization after the design merge and
   successful main verification of that merge commit.
3. Stage A characterization, committed before the production move.
4. Add the two leaves, re-export them, and delete only the unused type
   imports named in section 28.7.
5. Stage B structural assertions, including the seventeen barrel-size locks.
6. `pnpm verify` and pull-request review. The owner merges.

SWOT, for this extraction rather than for a generic refactor:

- Strength: the P1H.7 seam and the later leaf moves already removed the
  reason to keep the bindings on the barrel. Closures measured in section
  28.7 do not reach `index.ts`.
- Weakness: the barrel remains above 400 effective lines after the forecast 574. Seventeen structure tests repeat the same size lock. The public
  snapshot type still duplicates the private view union.
- Opportunity: P1K.17 can delete the remaining value-import preamble only
  after this body, the engineering-quality retarget, and the adoption
  retarget are gone.
- Threat: a leaf import of the barrel would put the new files, and any
  module they drag in, into the 27-file component. A Stage B edit that drops
  the four-port source assertion would hide a wrapper. A cancelled macOS
  runner is neither a product regression nor a passing matrix.

Recommended decision: Alternative B, two leaves, direct owner imports.

RAID:

```text
Risk: A new leaf imports the application barrel.
Cause: A port looks more convenient from index.ts than from its leaf.
Potential impact: The 27-file component grows and later P1K forecasts become false.
Likelihood: Low. The measured closures do not require that import.
Severity: High for the stabilization program.
Mitigation: Section 28.7 import map. Stage B rejects index.js and @intentloom/application in both leaves.
Contingency: Stop the implementation pull request. Do not add a cycle allowlist.
Responsible: Coding Agent during implementation. Project Owner if the stop is hit.
Trigger: Any specifier that resolves to index.ts.
Status: Open until Stage B passes. Not an issue in the current graph.

Risk: Stage A mocks replace the assembler and stop locking real catch behavior.
Cause: One mock is used for both identity and runtime behavior.
Potential impact: A wrapper could swallow doctor errors and still pass.
Likelihood: Medium if the test design is collapsed.
Severity: Medium. Behavior preservation is the point of the slice.
Mitigation: Separate identity mocks from call-through or real filesystem cases. Keep the existing P1H.7, P1H.6, CLI, and Neutron suites.
Contingency: Add the missing case before the production commit. Do not weaken an existing assertion.
Responsible: Coding Agent.
Trigger: A characterization file that never calls the real assembler.
Status: Open for the implementation. The design requires the split.

Risk: The historical 569 or the forecast 574 is copied into a test as if it were observed.
Cause: Section 15 and section 10 are running estimates.
Potential impact: A false lock, or a lock that fails on the first format.
Likelihood: Medium if Stage B is written from the design table alone.
Severity: Low. The fix is to remeasure.
Mitigation: Stage B uses measureProductionSource on the committed files.
Contingency: Update the lock to the observed value in the same implementation pull request. Do not change quality-exceptions.json.
Responsible: Coding Agent.
Trigger: The first structure run after the move.
Status: Open until that measurement exists.

Risk: A later Compatibility job is cancelled before any step, as on 89fbcd7 macOS / Node 24.
Cause: Runner acquisition, not this design.
Potential impact: The workflow conclusion is failure even when five jobs passed their tests.
Likelihood: Already observed once on the previous main commit.
Severity: Medium for verification evidence. It is not a product defect.
Mitigation: Record runner id, step count, and conclusion. Do not edit the workflow to skip macOS.
Contingency: The owner or GitHub reruns the job. This design does not rerun it and does not change CI.
Responsible: Project Owner for a rerun decision.
Trigger: A job with runner id 0 and no steps, or any incomplete required matrix.
Status: Open as an operational record. The 89fbcd7 cancellation stays cancelled.
```

Assumptions:

- P1K.8 and P1K.10 stay merged. Both are on this `main`.
- Section 8.1 membership stays current. It was re-measured, not assumed from
  the old write-up.
- The repository search covered production callers. A later caller that
  imports the package root still compiles because the re-exports stay.
- `doctorProject`'s optional third parameter stays unused by the assembler.

Issue: project-state documents still described P1K.12 as unmerged and the
public-description pull request as unmerged. This pull request reconciles
those records. It does not rewrite the original Duty Watch entries that were
accurate when they were written.

Dependencies: P1K.8 and P1K.10 are satisfied. P1K.14 does not depend on
P1K.13. P1K.17 depends on P1K.13. Implementation depends on section 28.18
acceptance plus a separate authorization after main verification of the
design merge. Inloom, the AI Software Factory plans, Agent Intelligence,
and Project Lantern stay documentation. This slice does not authorize them.

RACI:

| Deliverable                   | Responsible                                       | Accountable   | Consulted                        | Informed     |
| ----------------------------- | ------------------------------------------------- | ------------- | -------------------------------- | ------------ |
| This design                   | Coding Agent                                      | Project Owner | Master Agent, independent review | Next watch   |
| Section 28.18 acceptance      | Project Owner                                     | Project Owner | Master Agent                     | Coding Agent |
| Future Stage A and extraction | Coding Agent, only after a separate authorization | Project Owner | Master Agent                     | Next watch   |
| Merge                         | Project Owner                                     | Project Owner | Independent reviewer             | Next watch   |

One person may hold several roles. The Coding Agent does not approve or
merge. The Master Agent reviews. The independent reviewer inspects the
implementation diff when that pull request exists. This design pull request
has no implementation diff.

Effort, distinct from calendar duration and from time already spent in this
session. Calendar duration is not estimated. The future extraction is a
small structural move: two new files, a barrel re-export, unused type-import
deletion, and characterization plus structure tests. Relative size is
smaller than P1K.12's planning rules and similar in verification weight
because `pnpm verify` and the seventeen barrel locks still run. Confidence is
high on the dependency direction and medium on the mock split, which is why
Stage A is specified before the move. This session's reading and writing are
observed execution of the design, not an estimate of the implementation.

Stages and dependencies:

1. Design review. Depends on the current main verification recorded in
   section 28.20.
2. Owner acceptance of every section 28.18 row.
3. Separate implementation authorization. Depends on step 2 and on
   successful main verification of the design merge commit.
4. Stage A commit. Depends on step 3. No production edit in that commit.
5. Production move and Stage B. Depends on Stage A being green against the
   pre-move barrel.
6. Independent implementation review and owner merge.

Acceptance for this design pull request:

- Section 28 states Alternative B, the import map, the compatibility matrix,
  and the pending owner rows.
- No production source, test, package export, CI workflow, or
  `quality-exceptions.json` change is in the diff.
- `git diff --check`, `pnpm docs:build`, and `pnpm verify` are recorded with
  the commands that actually ran.
- Duty Watch, project state, the docs index, and the stabilization plan
  match the merged P1K.12 and PR #657 evidence without marking the cancelled
  macOS job as passed.

Acceptance for a future implementation, not met by this pull request:

- Stage A was committed before the production move and passed against the
  original barrel.
- The two leaves match section 28.7, and the barrel re-exports are direct.
- Public function identity holds with `toBe`.
- Package export keys are unchanged.
- `applicationCycles` member arrays equal section 8.1.
- Both new files are outside every component.
- P1J still asserts the four port keys and the canonical function identities,
  with the source path moved to `local-workspace-sync.ts`.
- The seventeen barrel-size locks use the observed measurement. Section
  28.16 lists them.
- `tests/application-neutron-topology.test.ts` is unchanged and passes.
- `quality-exceptions.json` is unchanged.
- CLI ui and Neutron sync tests pass.
- No behavior outside this slice changes.
- All new Stage A and Stage B test files respect the budget in section 28.15.
- Section 28.22 is filled with observed values, and `PROJECT_STATE.md`,
  `DUTY_WATCH.md`, `CHANGELOG.md`, and the stabilization plan match them.

Stop conditions:

- Current main Compatibility, CodeQL, or Documentation is not successful
  before the first repository edit. This design does not start in that case.
- A leaf needs an import of the application barrel. Stop and record the
  conflict. Do not add the import.
- Measured SCC membership changes, or either new file appears in a
  component.
- A test, cycle allowlist, or quality exception would have to be weakened.
- The implementation pull request starts P1K.14 or any later slice, Undo U4,
  Desktop Undo U5, or P2–P6.
- Verification fails for a reason that would require a production or CI edit
  outside the approved design. Fix only inside the design's documentation
  scope for this pull request, and inside the approved extraction for the
  future pull request.

### 28.15 Stage A characterization

Design only. This pull request does not add the test. The future file is
`tests/workspace-composition-p1k13-characterization.test.ts`. It is committed
before the production extraction and must pass against the current barrel.
It imports the public functions from `@intentloom/application`.

Cover at least:

- Options objects are forwarded by identity to the assembler, including
  omitted `projectId` and omitted `activeView`.
- `fs` omitted, `fs` passed as `undefined`, and `fs` passed as a distinct
  object. The first two select `nodeFileSystem`. The third is the same
  object the assembler receives.
- Port keys, key order, and function identity (`===`) for both port objects
  against `inspectProject`, `doctorProject`, `diffProject`,
  `timelineProject`, `listWorkspaceConversations`, and
  `listNeutronSubagentTasks` from their canonical modules.
- `activeView` omitted yields `"inspect"` from the real assembler. Each of
  the seven literals is returned unchanged when supplied. The CLI omission
  of `health` is not "fixed".
- `projectId` omitted yields `"project-local"`.
- Interactive catch matrix: inspect, diff, timeline, audit, and sessions
  rejections still resolve; doctor rejection still rejects with the same
  error.
- Sync propagation: an inspect rejection rejects and does not call
  `listWorkspaceConversations`. An audit rejection rejects and does not
  list conversations. This can call through to the real assembler with
  mocked ports, or use the existing P1H.7 pattern.
- `runContinuousSecurityAudit` is not called by either public reader.
  Existing `tests/security-audit-behavior-p1h6.test.ts` still shows a
  stored report flowing into both public results, including score `0`.
- A memory filesystem records `write`, `mkdir`, and `remove`. After both
  public calls, those counts match the pre-call snapshot. The
  characterization records the observed counts. It does not invent a new
  write.
- Existing CLI coverage stays in `tests/interactive-ui.test.ts`,
  `tests/cli-neutron.test.ts`, and the CLI case in
  `tests/workspace-read-model-p1h7.test.ts`. Stage A does not copy those
  suites. The implementation runs them.

Use `vi.mock` only with hoisting so the barrel and the test see the same
assembler or port. Do not add a production hook so a test can see a private
port. P1K.12's `vi.doMock` note applies if a static import would capture the
real assembler before the mock: reload a fresh graph, and keep a
call-through case that is not mocked away.

Test file budget. `CODE_QUALITY_STANDARDS.md` section 3 prefers at most 400
lines per test file and sets 700 physical lines as the hard limit for a new
test file. The scenario list above is long, and the P1K.12 characterization
file reached 636 lines. One file stays the default. If the file passes 400
physical lines, split it at the scenario boundary and do not compress
assertions:

- `tests/workspace-composition-p1k13-characterization.test.ts`: option and
  `fs` forwarding, port keys, order and identity, and the `activeView` and
  `projectId` defaults.
- `tests/workspace-composition-p1k13-failure-characterization.test.ts`: the
  interactive catch matrix, sync propagation, the `runContinuousSecurityAudit`
  absence, and the memory-filesystem mutation counts.

Commit every Stage A file before the production move and run the complete
Stage A suite against the original barrel and again after the move.
Stage B follows the same file budget. A file above 700 physical
lines needs the exception record in `CODE_QUALITY_STANDARDS.md` section 7.
The Stage A and Stage B commits record the measured line counts.

Filesystem scope of the mutation counts. `timelineProject` takes no
`FileSystem`. It resolves the root through the host `nodeFileSystem` default
in `assertCanonicalProjectRoot` and then runs git through
`@intentloom/evidence-git`. The memory-filesystem counters therefore observe
only the injected `FileSystem`. They do not observe that host and git path.
On a memory root such as `/project`, the real call usually rejects with
`ProjectRootError` and `timeline` is `null`. The success branch of the
timeline port stays covered by the injected-port tests in
`tests/workspace-read-model-p1h7.test.ts`, not by Stage A through the public
binding. Stage A records this scope and does not claim a host-level zero-write
proof.

### 28.16 Stage B structural verification

Design only. The future file is
`tests/workspace-composition-p1k13-structure.test.ts`, plus updates to
existing assertions. Do not weaken them.

- One owner: `index.ts` contains no `function getInteractiveWorkspaceState`,
  no `function syncLocalWorkspaceState`, and no
  `interface InteractiveWorkspaceState`.
- The composition leaf contains the interface and
  `export async function getInteractiveWorkspaceState`.
- The sync leaf contains `export async function syncLocalWorkspaceState`
  and the exact four-port return expression.
- Barrel re-exports are direct `export { ... } from` the two leaves, and
  `export type { LocalWorkspaceSyncState } from` the read model.
- `application.getInteractiveWorkspaceState ===` the composition export.
  `application.syncLocalWorkspaceState ===` the sync export.
- Package export keys, order, and targets are unchanged.
- `existsSync("packages/application/src/workspace/index.ts")` stays false.
- Neither leaf contains `index.js`, `@intentloom/application`, or
  `continuous-security-audit`.
- `applicationCycles(false)` and `applicationCycles(true)` equal the section
  8.1 member arrays. Both new files are absent from the flattened member
  list. The read model stays absent.
- `tests/legacy-subagent-task-record-p1j-structure.test.ts` keeps the
  four-port assertion, moved from `index.ts` to
  `local-workspace-sync.ts`. It still requires the Neutron import-and-export
  pair on the barrel. It still rejects an `index.js` import in the task
  leaf. It still rejects `interactive-workspace-read-model` inside the task
  leaf. The sync leaf is allowed to import the read model; the task leaf is
  not.
- `tests/workspace-read-model-p1h7-structure.test.ts` stops requiring the
  assembler calls and the interface text on `index.ts`, and requires them
  on the new leaves. The read-model specifier list, the 205/219 lock, and
  the assembler function sizes stay.
- `tests/workspace-conversation-p1k8-structure.test.ts` stops requiring
  `export async function syncLocalWorkspaceState` on the barrel. It still
  requires `listWorkspaceConversations` on the barrel and the proposal
  wrapper. The sync function text moves to the sync leaf.
- These seventeen files update their `index.ts` lock from 629/659 to the
  observed post-move measurement, and they do not change their other
  contracts:
  `tests/bounded-project-context-p1k6-structure.test.ts`,
  `tests/generated-file-transaction-p1i1-structure.test.ts`,
  `tests/legacy-subagent-task-record-p1j-structure.test.ts`,
  `tests/plan-feature-p1k11-structure.test.ts`,
  `tests/plan-pack-update-p1k12-structure.test.ts`,
  `tests/profile-store-p1k1-structure.test.ts`,
  `tests/project-adoption-p1i3-structure.test.ts`,
  `tests/project-lifecycle-p1i2-structure.test.ts`,
  `tests/project-root-p1k10-structure.test.ts`,
  `tests/role-delegation-p1k2-structure.test.ts`,
  `tests/security-adapter-p1k7-structure.test.ts`,
  `tests/security-audit-structure-p1h6.test.ts`,
  `tests/semantic-ranking-p1k5-structure.test.ts`,
  `tests/task-checkpoint-store-p1k4-structure.test.ts`,
  `tests/task-session-summary-store-p1k3-structure.test.ts`,
  `tests/workspace-conversation-p1k8-structure.test.ts`,
  `tests/workspace-read-model-p1h7-structure.test.ts`.
- `tests/application-neutron-topology.test.ts` is not edited.
- `docs/governance/quality-exceptions.json` is not edited. The P1J hash
  assertion stays.

That list is the complete set of files that currently lock
`effectiveCodeLines: 629` and `physicalLines: 659`. The count is seventeen.
An earlier handoff said sixteen. This design uses the file search, not that
count. Do not add another barrel-size lock.

Run Stage A before the production move and rerun the same files after it.
Use the first command for the single-file suite. If Stage A is split,
use the second command so the failure scenarios run on both revisions.
Run the structure suite and full verification after the production move.

```sh
pnpm exec vitest run tests/workspace-composition-p1k13-characterization.test.ts
pnpm exec vitest run tests/workspace-composition-p1k13-characterization.test.ts tests/workspace-composition-p1k13-failure-characterization.test.ts
pnpm exec vitest run tests/workspace-composition-p1k13-structure.test.ts tests/workspace-read-model-p1h7.test.ts tests/workspace-read-model-p1h7-structure.test.ts tests/legacy-subagent-task-record-p1j-structure.test.ts tests/legacy-subagent-task-record-p1j-characterization.test.ts tests/workspace-conversation-p1k8-structure.test.ts tests/security-audit-behavior-p1h6.test.ts tests/interactive-ui.test.ts tests/cli-neutron.test.ts tests/neutron-orchestration.test.ts tests/v1-client-surface-equivalence.test.ts tests/v1-compatibility-contract.test.ts tests/application-neutron-topology.test.ts
pnpm verify
```

`pnpm verify` is `pnpm typecheck && pnpm lint && pnpm format:check && pnpm test && pnpm build && git diff --check`.

### 28.17 Migration, rollback, and non-goals

Migration sequence for the future implementation:

1. Stage A on the unchanged barrel.
2. Add the two leaves with the current function and interface text.
3. Replace the barrel bodies with direct re-exports.
4. Delete only the unused `Plan`, `DoctorFinding`, and `ProjectInspection`
   local imports named in section 28.7.
5. Update the structure assertions in section 28.16.
6. Re-run Stage A against the re-exports. It must still pass.

Rollback: revert the implementation commits. The public names and call
shapes do not change, so there is no data migration and no client rewrite.
Persisted audit reports, conversations, and task records are not rewritten
by this slice.

Non-goals:

- Implementing P1K.13 in this design pull request.
- Moving any declaration in this design pull request.
- Editing the read model, the ports, or their catch behavior.
- Adding or modifying executable tests in this design pull request.
- Changing package exports, CLI, daemon, Desktop, MCP, or Neutron
  production files.
- Changing security audit behavior or executing an audit from a reader.
- Starting P1K.14, P1K.15, P1K.16, P1K.17, Undo U4, Desktop Undo U5, or
  P2–P6.
- Modifying CI workflows or `quality-exceptions.json`.
- Adding dependencies, a workspace barrel, a package subpath, or a bounded
  context.
- Merging, publishing, or releasing.
- Authorizing Inloom, the AI Software Factory, Agent Intelligence, or
  Project Lantern.
- Treating a cancelled Compatibility job as a pass or as a product
  regression.
- Unifying the private view union with `InteractiveWorkspaceState`.
- Changing the CLI's local view cast.
- Recomputing `planId` or any P1K.12 planning rule.

### 28.18 Owner approval matrix

Rows 1 through 10 are **ACCEPTED**. Row 11 is **PENDING**. Green CI on this
design did not accept a row. The Project Owner accepts or rejects each row
explicitly. Acceptance of this matrix is not implementation authorization.
Implementation still needs the separate statement in row 11, after main
verification of the design merge.

**Acceptance record.** The Project Owner accepted rows 1 through 10 in the
supervising conversation at 2026-12-04 22:11 Europe/Berlin, in an explicit
statement that accepted those rows. That was after design PR #658 merged
(`7911573`) and after the independent review in section 28.21. The rows were
accepted as written. Their text has not changed since the design merge. This
repository has no GitHub review identifier for the acceptance. Row 11 was
not accepted and no statement authorizing implementation exists.

| #   | Proposed decision                                                                                                                                                                                                      | Rationale                                                                                                        | Evidence                                                      | Status   |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | -------- |
| 1   | Extract only `InteractiveWorkspaceState`, `getInteractiveWorkspaceState`, and `syncLocalWorkspaceState`                                                                                                                | Those are the remaining composition bindings. The assemblers and `LocalWorkspaceSyncState` already have an owner | Section 28.2 and the current barrel lines 536–577 and 633–643 | ACCEPTED |
| 2   | Own the interactive type and function in `workspace/interactive-workspace-composition.ts`, and own `syncLocalWorkspaceState` in `workspace/local-workspace-sync.ts`. Leave `LocalWorkspaceSyncState` on the read model | The port sets differ. The P1H.7 reason for keeping the snapshot type on the barrel is obsolete                   | Section 28.6 and the owner modules measured in section 28.7   | ACCEPTED |
| 3   | Adopt Alternative B and reject A and C                                                                                                                                                                                 | Direct owner imports do not reach the barrel, so another injection seam is not required                          | Section 28.11 and the closure table in section 28.7           | ACCEPTED |
| 4   | Preserve the public names, options, defaults, return types, active-view literals, nullability, and readonly contracts through direct barrel re-exports                                                                 | Callers import `@intentloom/application`. The re-export is the leaf function                                     | Section 28.4 and section 28.8                                 | ACCEPTED |
| 5   | Preserve both port objects, key order, and canonical function identity                                                                                                                                                 | A wrapper would change which function the assembler calls while tests of the assembler still pass                | Section 28.7 and the P1J four-port assertion                  | ACCEPTED |
| 6   | Forbid a leaf import of the application barrel. Keep section 8.1 membership unchanged. Keep both new files outside every component                                                                                     | Measured closures do not include `index.ts`. A barrel import would enlarge the 27-file component                 | Section 28.7 and section 28.13                                | ACCEPTED |
| 7   | Commit Stage A characterization before the production move, covering the contracts in section 28.15                                                                                                                    | The move is behavior-preserving only if the public binding is locked first                                       | Section 28.15. This design adds no test                       | ACCEPTED |
| 8   | Stage B checks ownership, direct re-exports, function identity, unchanged package exports, exact SCC members, the relocated four-port assertion, observed barrel size, and unchanged Neutron topology                  | Path updates must not weaken the contracts                                                                       | Section 28.16                                                 | ACCEPTED |
| 9   | Preserve current error propagation, filesystem defaults, read-model audit reads, and the absence of `runContinuousSecurityAudit` on these paths                                                                        | The bindings do not catch and do not call `FileSystem` methods. The assembler behavior stays                     | Section 28.9 and section 28.10                                | ACCEPTED |
| 10  | Limit the future implementation to section 28.17. Roll back by reverting those commits. Do not start later slices                                                                                                      | The public API does not change, so rollback has no migration                                                     | Section 28.17                                                 | ACCEPTED |
| 11  | Do not authorize implementation by this design, by its merge, or by main verification alone. Implementation starts only after a later Project Owner statement that names the verified design-merge commit              | P1K.11 and P1K.12 required a separate authorization after design acceptance and main verification                | Section 28.14 and section 28.17                               | PENDING  |

### 28.19 Questions resolved from the repository

These were the grilling questions whose answers are facts, not preferences.
They are recorded so the owner matrix does not ask the owner to rediscover
them.

- Can the leaves import the barrel? No. Every canonical owner listed in
  section 28.7 has a closure that excludes `index.ts`.
- Is a new injection boundary required? No. P1H.7 already injected the
  ports, and the callees are no longer barrel-owned.
- Do daemon, Desktop, or MCP call these functions? No production reference
  was found. CLI ui and Neutron sync do.
- Did P1K.12 merge? Yes. PR #655 merged as
  `89fbcd7c7656be0d6a37b06f1b70b575f19b2749`. Its own Compatibility workflow
  did not fully pass. See section 27.19.
- Did PR #657 change product code? No. The pull request files are
  `CHANGELOG.md`, `DUTY_WATCH.md`, `README.md`, `ROADMAP.md`, and
  `docs/index.md`.

The unresolved choice is approval of the proposed decisions, not a hidden
implementation option.

### 28.20 Verification record for this design

Filled in the same pull request after the commands run. A check that was
not executed is not PASS.

Baseline before edits: `main` `3d641e4a8a6b066ade281ce53b215d4a522b5b39`.
The design edits started only after this gate succeeded.

Documentation run
[47211188128](https://github.com/vitala89/Intentloom/actions/runs/47211188128)
succeeded. It completed at 2026-12-03 22:52 Europe/Berlin.
CodeQL run
[47211188193](https://github.com/vitala89/Intentloom/actions/runs/47211188193)
succeeded. It completed at 2026-12-03 22:53 Europe/Berlin.
Compatibility run
[47211188122](https://github.com/vitala89/Intentloom/actions/runs/47211188122)
succeeded. The workflow completed at 2026-12-03 23:13 Europe/Berlin.
All six jobs passed, and each `pnpm test` step succeeded:

| Job                      | Job id       |  Runner id | `pnpm test` | Completed (Europe/Berlin) |
| ------------------------ | ------------ | ---------: | ----------- | ------------------------- |
| ubuntu-latest / Node 24  | 144628707962 | 1000037581 | success     | 2026-12-03 22:57          |
| ubuntu-latest / Node 22  | 144628708372 | 1000037586 | success     | 2026-12-03 22:56          |
| windows-latest / Node 22 | 144628708484 | 1000037585 | success     | 2026-12-03 22:59          |
| windows-latest / Node 24 | 144628708444 | 1000037584 | success     | 2026-12-03 23:00          |
| macos-latest / Node 22   | 144628708352 | 1000037590 | success     | 2026-12-03 23:07          |
| macos-latest / Node 24   | 144638772061 | 1000037592 | success     | 2026-12-03 23:13          |

`macos-latest / Node 24` is a separate job that waits for
`macos-latest / Node 22`. It ran its own test step. It is not the cancelled
job from `89fbcd7`.

Local verification on this design branch, Node v22.23.5 and pnpm 10.12.4.
`pnpm docs:build` exited 0. VitePress 1.6.4 reported build complete in
5.88s, with the existing Rolldown plugin warnings and the existing chunk-size
warning. VitePress does not render Mermaid. `pnpm verify` exited 0.
Typecheck passed. Lint passed with 307 existing warnings and none in the
design files. Format check passed. Vitest 5.0.0 reported 404 files, 3413
passed, and 3 skipped in 203.88s. Build passed. `git diff --check` passed
as the last step of `pnpm verify`. This paragraph was added after that run.
Prettier left the file unchanged, and a second `git diff --check` exited 0.
The pre-push hook then ran `pnpm verify` again on the committed tree. It
exited 0. Vitest reported 404 files, 3413 passed, and 3 skipped in 198.61s.
Accessibility, product analytics, and AI
evaluation are **NOT APPLICABLE** for the reasons in section 28.10. No
production source, executable test, package export, CI workflow, or
`quality-exceptions.json` file is in this diff.

### 28.21 Independent review and post-merge record

At the time of this review, section 28 was **PROPOSED** and every row of
section 28.18 was **PENDING**. Section 28.18 records the later acceptance of
rows 1 through 10. This subsection records an independent read-only review of the merged design
and the main verification that section 28.14 step 3 refers to. It does not
accept a row and it does not authorize implementation.

Review: 2026-12-04, Claude Code (Claude Sonnet 5.5), at the Project Owner's
request, against `main` `e377b29c973d078c85fbcbfd4d457a56e316cb23`. Code and
tests on `main` are unchanged since the design baseline `3d641e4`. Only
documentation changed in `7911573`, `26bb786`, and `e377b29`. No branch named
for a P1K.13 implementation exists on `origin`, and no pull request for one is
open.

The review confirmed these design claims against the code:

- the barrel lines for the interface and both bindings, and the exact port
  objects and key order;
- the callers: `packages/cli/src/ui-command.ts` and
  `packages/cli/src/neutron-command.ts` only, with no production reference in
  daemon, MCP server, or Desktop;
- the closure sizes in section 28.7, none of which reaches `index.ts`, and
  the section 8.1 cycle sizes `[3]` and `[4, 27, 3]`;
- the twelve package export keys and the seventeen barrel-size locks;
- that the five fenced Mermaid blocks equal the five `.mmd` files.

Main verification by commit. Times are Europe/Berlin.

| Commit    | Workflow      | Run         | Result  | Note                                                                                                                                                                                                  |
| --------- | ------------- | ----------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `7911573` | Compatibility | 47229566929 | success | design merge (PR #658). All six jobs and their `pnpm test` steps passed. Completed 2026-12-04 00:55                                                                                                   |
| `7911573` | CodeQL        | 47229566861 | success |                                                                                                                                                                                                       |
| `7911573` | Documentation | 47229566657 | success |                                                                                                                                                                                                       |
| `26bb786` | Compatibility | 47391527373 | failure | PR #659. `windows-latest / Node 24` failed in `pnpm test` (hook timeout in `tests/adapter-packed-process.test.ts`). `macos-latest / Node 22` cancelled, runner id 0. `macos-latest / Node 24` skipped |
| `26bb786` | CodeQL        | 47391527403 | success |                                                                                                                                                                                                       |
| `26bb786` | Documentation | 47391527337 | success |                                                                                                                                                                                                       |
| `e377b29` | Compatibility | 47409489334 | success | PR #660. All six jobs and their `pnpm test` steps passed. Completed 2026-12-04 20:50                                                                                                                  |
| `e377b29` | CodeQL        | 47409489498 | success |                                                                                                                                                                                                       |
| `e377b29` | Documentation | 47409489345 | success |                                                                                                                                                                                                       |

The `26bb786` failure is a Windows setup-hook timeout and a macOS runner
acquisition failure, not a product assertion. It is recorded as a failure and
is not counted as a pass. The next main commit, `e377b29`, passed all six jobs.
No product code differs between those commits.

Local checks on `e377b29`, Node v22.23.5 and pnpm 10.12.4: twelve existing test
files named in section 28.16 passed, 98 tests. `pnpm verify` exited 0 with
lint at 307 existing warnings, Vitest at 404 files, 3413 passed, and 3 skipped
in 216.56s, a passing build, and a passing `git diff --check`. The working tree
stayed clean.

Not verified by the review: the 574, 59, and 20 line forecasts in section
28.12, type checking and lint of the proposed leaves, and Mermaid parsing.
Stage A and Stage B tests do not exist yet.

The review raised these points. This documentation pull request resolves them:

- Section 28.14 counted sixteen barrel-size locks in four places, while
  section 28.16 listed seventeen. The file search gives seventeen, and the
  text now says seventeen everywhere.
- The design had no test-file budget. Section 28.15 now sets one, with a
  split point.
- The edit to the `LocalWorkspaceSyncState` import and export was
  ambiguous. Section 28.7 now states it.
- The mutation counts do not observe the host and git path of
  `timelineProject`. Section 28.15 now says so.
- The design had no implementation record or post-merge reconciliation, which
  section 27.18 and 27.19 had for P1K.12. Section 28.22 reserves them.
- `PROJECT_STATE.md` still named `3d641e4` as main and did not record the
  design merge or the `26bb786` failure. It is reconciled in this pull
  request.

Row 11 stays **PENDING**, including after the acceptance of rows 1 through 10. Main verification of the design merge commit `7911573` is recorded above. The statement that authorizes implementation is
still the Project Owner's, and it must name a verified commit.

### 28.22 Implementation record and post-merge reconciliation

Reserved for the implementation pull request. No implementation exists, so no
value is recorded here. The pull request that implements P1K.13 fills this
subsection with observed values only and keeps section 28.21 as written.

The implementation record names:

- the Stage A commit or commits, the Stage A test file or files, and their
  measured line counts;
- the production extraction commit and the two leaves;
- the Stage A command, its commit, and its result before and after the move;
- the observed `index.ts` and leaf measurements from `measureProductionSource`;
- the `applicationCycles(false)` and `applicationCycles(true)` member arrays
  compared with section 8.1;
- `pnpm verify` on the final head, and the pull request CI by job and run id.

The post-merge reconciliation names the merge commit and its time, the CI runs
on that commit by job, and any cancelled or failed job, recorded as such. It
updates `PROJECT_STATE.md`, `DUTY_WATCH.md`, `CHANGELOG.md`, and the
stabilization plan.
