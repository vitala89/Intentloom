# P1K.12 Pack Update Planning — System Design

This Design First gate was section 27 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 27.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 27. P1K.12 Pack Update Planning — Design First gate

Status: section 27.17 is **ACCEPTED** after design PR #651 merged. The
implementation later merged as PR #655. Section 27.19 records that merge,
the cancelled `macos-latest / Node 24` job on `89fbcd7`, and the
documentation-only follow-up PR #657. The paragraphs below keep their
pre-merge wording. Parent design PR #627 remains
the architectural roadmap. This section records behavior verified on `main`
at `23f5176f31586518cb4d0825bdb7b3dbae682729` (P1K.11 implementation, PR #650)
and the extraction contract for slice P1K.12 only. That planner source is
unchanged on `main` at `9d2a9741d99123f11c5e45fb473e984e5ca14e0d` (PR #652,
documentation only), at `43819a8aedb40f52d31745772d308cd2fbce1194` (PR #653,
documentation only), and at `b4cfb09c5fa895be89b4bb0dd14dc76de05626f3` (PR
#654, documentation only). Design PR #651 then merged at 2026-12-02 23:20:06
Europe/Berlin as `a787faf0524414b63a4e65ad0335bb07bd65aa3d`. The design text
did not accept itself. A pull request merge, green CI, or the parent roadmap
does not accept the matrix in section 27.17.

The Project Owner accepted all eleven section 27.17 decisions after that
merge, and accepted the Compatibility workflow changes included in PR #651.
The acceptance is in the supervising conversation. This repository does not
record a GitHub review identifier or an exact acceptance timestamp.
Acceptance was after the merge, not before it. PR #651 is not
documentation-only: the Compatibility workflow change is an accepted scope
deviation. Earlier handoff text that described the design work as
documentation-only remains in the historical Duty Watch entries and is not
rewritten. Implementation was conditionally authorized upon
successful verification of `a787faf`. Documentation run 46983897938, CodeQL
run 46983897891, and Compatibility run 46983897990 succeeded. Compatibility
completed at 2026-12-02 23:37:38 Europe/Berlin. All six operating-system and
Node.js combinations passed, including their test steps. That success made
the conditional authorization effective. No further owner authorization was
required for this bounded extraction. Observed implementation results are in
section 27.18. The implementation stayed in review until the owner merged
it. Section 27.19 is that record.

P1K.11 merged on 2026-11-29. Main verification of `23f5176` succeeded:
Documentation run
[46288457468](https://github.com/vitala89/Intentloom/actions/runs/46288457468),
CodeQL run
[46288457443](https://github.com/vitala89/Intentloom/actions/runs/46288457443),
and Compatibility run
[46288457515](https://github.com/vitala89/Intentloom/actions/runs/46288457515)
all completed successfully on the `main` push for PR #650.

### 27.1 Problem and scope

P1K.12 moves only `planPackUpdate` and `PlanPackUpdateOptions` from
`packages/application/src/index.ts` into
`packages/application/src/project-adoption/plan-pack-update.ts`, then
re-exports both from the public application barrel.

The move is behavior-preserving. The wrapper stays a read-only planning
facade over `planProjectAdoption`, with an optional target pack version
assignment.

| Item                                  | This slice                                                      |
| ------------------------------------- | --------------------------------------------------------------- |
| Responsibility                        | `planPackUpdate` and `PlanPackUpdateOptions`                    |
| Target                                | `packages/application/src/project-adoption/plan-pack-update.ts` |
| Public surface                        | direct re-export from `index.ts`                                |
| Compatibility tests already on `main` | `tests/cli-pack-update.test.ts`, `tests/cli-update.test.ts`     |
| Estimated body removal                | 44 effective lines (interface 6, function 38)                   |
| Estimated glue                        | about 4 effective lines (re-exports)                            |
| Estimated net barrel reduction        | about 40 effective lines                                        |
| Cyclic components                     | unchanged                                                       |

Out of this slice: behavior changes, new root validation helpers,
consolidating the two symlink checks, recomputing `planId`, CLI edits, schema
changes, package export changes, Neutron, Daemon, Desktop, Approved Apply,
Engineering Quality, Undo, and P1K.13+ work.

### 27.2 Verified public contract

Verified from `packages/application/src/index.ts` lines 375–422 on
`23f5176`.

```ts
export interface PlanPackUpdateOptions {
  readonly root: string;
  readonly targetPackVersion?: string;
  readonly validations?: readonly ValidationRequirement[];
  readonly exceptions?: readonly AcceptedException[];
}

export async function planPackUpdate(
  options: PlanPackUpdateOptions,
  fs: FileSystem = nodeFileSystem,
): Promise<AdoptionPlan>;
```

`ValidationRequirement`, `AcceptedException`, and `AdoptionPlan` are type-only
imports from `@intentloom/core/adoption` on the barrel today. The leaf imports
those types from `@intentloom/core/adoption` directly. It does not import
`governance-adoption-contracts.ts`. `FileSystem` and the default
`nodeFileSystem` come from `../host-file-system.js`.

Preserved semantics:

- Lexical `resolve(options.root)` via `node:path` `resolve`.
- First symlink rejection with message
  `pack update planning requires a non-symbolic explicit project root`.
- Optional `validations` and `exceptions` forwarded only when
  `!== undefined`, using the same object references.
- The same `fs` instance passed through to `planProjectAdoption`.
- `targetPackVersion` uses nullish coalescing: `options.targetPackVersion ?? "1.1.0"`.
- No new normalization, root policy, or target-version validation.

### 27.3 Root validation and delegated planning

**First check (wrapper).** After `resolve(options.root)`, `planPackUpdate`
awaits `fs.isSymbolicLink(root)`. On true, it throws `new Error` with the
pack-update message above. No delegation occurs after this rejection.

**Second check (delegate).** `planProjectAdoption` resolves `options.root`
again (the wrapper passes the already-resolved string; `resolve` is idempotent
for an absolute path) and awaits `fs.isSymbolicLink(root)` with message
`adoption planning requires a non-symbolic explicit project root`.

**Distinct cases:**

| Case                                       | First check           | Second check          | What the caller observes                                                     |
| ------------------------------------------ | --------------------- | --------------------- | ---------------------------------------------------------------------------- |
| Non-symlink root                           | passes                | passes                | delegation and the artifact scan                                             |
| Symlink root                               | new wrapper `Error`   | not reached           | pack-update message; `planProjectAdoption` not called                        |
| Race: symlink only visible to second check | passes                | new delegate `Error`  | adoption-planning message; one delegation                                    |
| Wrapper `isSymbolicLink` throws            | same exception object | not reached           | propagated filesystem exception; no delegation                               |
| Delegate `isSymbolicLink` throws           | passed                | same exception object | propagated filesystem exception                                              |
| `fs.list` throws                           | passed                | passed                | same exception object; the artifact loop does not start                      |
| `fs.read` throws for one path              | passed                | passed                | `readGovernanceArtifact` returns null; that artifact omitted; scan continues |
| `inside` throws in that same try           | passed                | passed                | same swallowed failure; `fs.read` is not called; scan continues              |
| Secret-like path                           | passed                | passed                | `readGovernanceArtifact` returns null without `fs.read`                      |

A wrapper symlink rejection and a delegate symlink rejection are different
`new Error` values with different messages. A thrown `isSymbolicLink`,
`fs.list`, or other uncaught filesystem rejection is not replaced by either
message. The caller receives that same exception object.

`fs.list` and `fs.read` are not the same failure. `governanceArtifacts` awaits
`fs.list(root)` with no catch. A rejection propagates unchanged through
`planProjectAdoption` and `planPackUpdate`. The artifact loop does not start.

`projectRelativePaths` then filters the entries. Paths that normalize to `""`,
`".."`, any `"../"` prefix, or an ignored scan path are dropped and never reach
`readGovernanceArtifact`, so an ordinary `fs.list` fixture cannot drive an
`inside` path-traversal throw through the scan loop. For each path that
survives that filter, `governanceArtifacts` calls `readGovernanceArtifact`.
That function returns null for `secretLikePath` without calling `fs.read`.
Otherwise it evaluates `fs.read(inside(root, path))` inside one `try`. Any throw
from that `try`, including an `fs.read` rejection or an `inside`
path-traversal throw for a kept relative path, returns null.
`governanceArtifacts` omits that artifact and continues with the next path. A
swallowed artifact-read failure is not a propagated exception. A later readable
artifact is still collected, and `planGovernanceAdoption` still runs with the
artifacts that were kept.

`checksum`, `ownershipClassForPath`, and `roleCandidatesForPath` run after
that `try`. A throw from one of them is not caught and is not a swallowed
artifact-read failure. It propagates unchanged through `planProjectAdoption`
and `planPackUpdate`.

Do not replace either check with `assertCanonicalProjectRoot` or daemon root
validation. Do not consolidate the two checks.

**Delegated planner behavior** (wrapper does not duplicate this):

- Defaults: `projectId ?? "project"`, `packId ?? "duty-watch"`,
  `packVersion ?? "1.0.0"` inside `planProjectAdoption`.
- Calls `planGovernanceAdoption` in `@intentloom/core/adoption` with the
  artifacts that survived the scan.

### 27.4 Target version and plan transformation

After delegation returns `basePlan`:

1. `targetVersion = options.targetPackVersion ?? "1.1.0"`.
2. If `basePlan.packVersion === targetVersion`, return **`basePlan`** (same
   object reference).
3. Otherwise build:

```ts
const updatedOperations = basePlan.operations.map((op) => {
  if (op.kind === "map-existing" || op.kind === "create") {
    return op;
  }
  return op;
});

return {
  ...basePlan,
  packVersion: targetVersion,
  operations: updatedOperations,
};
```

The `map` is a no-op for every operation kind: each branch returns the
original operation reference. When versions differ, the result is a shallow
copy with a new outer object and a new `operations` array, but operation
elements keep their identities. Other fields (`planId`, `repositoryHash`,
`mappings`, `findings`, and so on) are copied by spread from `basePlan`
without mutation of `basePlan`.

Explicit `targetPackVersion: ""` uses `??` only, so `""` is the target, not
`"1.1.0"`.

### 27.5 planId and repositoryHash consistency

`planGovernanceAdoption` computes `planId` as
`deterministicId("plan", planContent)` where `planContent.packVersion` is the
**delegated** version (default `"1.0.0"` unless `PlanProjectAdoptionOptions`
override it — `planPackUpdate` does not pass `packVersion`).

When the wrapper changes `packVersion` on the returned plan without
recomputing `planId`, `planId` can describe `"1.0.0"` while `packVersion` reads
`"1.1.0"`. `repositoryHash` is artifact-derived and unchanged by the wrapper.

`parseAdoptionPlan` requires non-empty `planId`, `packVersion`, and
`repositoryHash` strings but does not validate cross-field consistency.
`applyProjectAdoption` uses per-operation `expectedCurrentHash` staleness, not
`planId` or `repositoryHash` equality, in `staleHashResult`.

Record this as an **existing consistency concern / technical-debt candidate**,
not a claimed security defect. This slice does not recompute identifiers or
redesign plan integrity.

### 27.6 Consumers

| Location                                        | Relationship                                                                                       |
| ----------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `packages/cli/src/update-command.ts`            | runtime import and `planPackUpdate({ root }, fileSystem)` on `--plan`                              |
| `tests/cli-pack-update.test.ts`                 | direct `planPackUpdate` and CLI integration                                                        |
| `tests/cli-update.test.ts`                      | CLI paths that touch update routing                                                                |
| `tests/project-adoption-p1i3-structure.test.ts` | today expects function body and `planProjectAdoption(` in `index.ts`; Stage B relocates assertions |

No runtime import under `apps/`, `packages/daemon/`, or Neutron for
`planPackUpdate`. Documentation references in stabilization and handoff
documents are not callers.

`planProjectAdoption` remains a separate public export from the barrel
(`export { planProjectAdoption }` from the existing import). Its identity is
unchanged.

### 27.7 CLI compatibility

Preserve all `runUpdateCommand` behavior without editing CLI in this Design PR.

**`update --plan`:** `planPackUpdate({ root }, fileSystem)` where `root` is
`--root` or `cwd()`. JSON via `stableStringify(plan)`; human output via
`formatGovernanceAdoptionPlan`. Optional `--output` writes through
`resolveWithin` and `fileSystem.write` (CLI I/O, not application planning).
`--strict` exit 3 when `automaticApplyAllowed` is false or findings include
`ambiguous` or `conflicting`.

**`update --apply`:** transactional apply of a plan file; unchanged.

**Bare `update`:** still falls through to `planFeature`; not this slice.

Catalog bootstrap, parser-error precedence, exit codes 0/2/3/4/5, and error
messages stay as on `23f5176`.

### 27.8 Dependency direction

```mermaid
flowchart TB
  updateCli["CLI update-command.ts"]
  packTest["tests/cli-pack-update.test.ts"]
  updateTest["tests/cli-update.test.ts"]
  barrel["application index.ts"]
  leaf["project-adoption/plan-pack-update.ts"]
  delegate["governance-adoption-plan.ts"]
  contracts["governance-adoption-contracts.ts"]
  hostFs["host-file-system.ts"]
  projectPath["project-path.js"]
  coreAdoption["@intentloom/core/adoption"]
  artifacts["governance-adoption-artifacts.ts"]

  updateCli -->|"source import and runtime call"| barrel
  packTest -->|"source import and direct call"| barrel
  updateTest -->|"CLI integration"| updateCli
  barrel -->|"direct re-export, no wrapper call"| leaf
  leaf -->|"source import and runtime call"| delegate
  leaf -->|"source import"| hostFs
  leaf -.->|"type-only ValidationRequirement, AcceptedException, and AdoptionPlan"| coreAdoption
  delegate -->|"planGovernanceAdoption runtime call"| coreAdoption
  delegate -->|"source import"| hostFs
  delegate -->|"source import"| projectPath
  delegate -->|"source import"| artifacts
  delegate -.->|"type-only PlanProjectAdoptionOptions"| contracts
```

Source: `pack-update-planning-dependencies.mmd`.

Solid edges are source imports and runtime calls. Dotted edges are type-only.
The barrel re-exports the leaf without a forwarding wrapper function.
`PlanPackUpdateOptions` is declared in the leaf. It uses
`ValidationRequirement` and `AcceptedException`, and the function returns
`AdoptionPlan`. Those three names are the leaf's only
`@intentloom/core/adoption` imports, and the dotted edge names them. The leaf
does not import `PlanPackUpdateOptions` from core. The leaf has no edge to
`governance-adoption-contracts.ts`. The delegate keeps its existing type-only
dependency on `PlanProjectAdoptionOptions` from that contracts module, and its
runtime call to `planGovernanceAdoption`.

After extraction, `index.ts` may drop the `node:path` `resolve` import when
`planPackUpdate` is the only caller (verified on `23f5176`). The leaf owns
`resolve`.

No reverse barrel imports, directory barrel under `project-adoption/`, new DI
port, or new `package.json` export.

### 27.9 Sequence

```mermaid
sequenceDiagram
  participant Caller
  participant Pack as planPackUpdate
  participant Fs as FileSystem
  participant Delegate as planProjectAdoption
  participant Scan as readGovernanceArtifact
  participant Core as planGovernanceAdoption

  Caller->>Pack: planPackUpdate options and optional fs
  Pack->>Pack: resolve options.root lexically
  Pack->>Fs: isSymbolicLink resolved root
  alt isSymbolicLink throws
    Fs-->>Pack: original exception
    Pack-->>Caller: propagated filesystem exception and no delegation
  else root is a symbolic link
    Pack-->>Caller: wrapper symlink error
  else root is not a symlink
    Pack->>Delegate: same fs, resolved root, optional keys omitted when undefined
    Delegate->>Delegate: resolve options.root lexically
    Delegate->>Fs: isSymbolicLink resolved root
    alt isSymbolicLink throws
      Fs-->>Delegate: original exception
      Delegate-->>Pack: same exception object
      Pack-->>Caller: propagated filesystem exception
    else root is a symbolic link
      Delegate-->>Pack: delegate symlink error
      Pack-->>Caller: same Error object
    else root is not a symlink
      Delegate->>Fs: governanceArtifacts awaits list root with no catch
      alt fs.list throws
        Fs-->>Delegate: original exception unchanged
        Delegate-->>Pack: same exception object
        Pack-->>Caller: propagated filesystem exception and the artifact loop does not start
      else entries returned
        loop each project-relative path
          Delegate->>Scan: readGovernanceArtifact root path and the same fs
          alt secret-like path
            Scan-->>Delegate: null and fs.read is not called
          else ordinary path
            alt inside throws before read
              Scan-->>Delegate: null from that try and fs.read is not called
            else inside returns a path
              Scan->>Fs: read the absolute path
              alt fs.read throws
                Fs-->>Scan: original rejection
                Scan-->>Delegate: null caught by readGovernanceArtifact
              else content returned
                alt checksum, ownership, or role candidates throw
                  Scan-->>Delegate: uncaught exception from after the try
                  Delegate-->>Pack: same exception object
                  Pack-->>Caller: propagated exception, not a swallowed read failure
                else those calls return
                  Scan-->>Delegate: artifact with checksum, ownership, and role candidates
                end
              end
            end
          end
        end
        Delegate->>Core: planGovernanceAdoption with surviving artifacts and defaults
        Core-->>Delegate: AdoptionPlan basePlan
        Delegate-->>Pack: basePlan same object
        Pack->>Pack: targetVersion is options.targetPackVersion when present else 1.1.0
        alt packVersion equals targetVersion
          Pack-->>Caller: return basePlan same object
        else versions differ
          Pack->>Pack: map operations keeping each original operation
          Pack-->>Caller: shallow copy new operations array updated packVersion planId unchanged
        end
      end
    end
  end
```

Source: `pack-update-planning-sequence.mmd`.

Mermaid is sufficient: labeled module graph and one call order. Excalidraw and
draw.io add no reviewable fact for this bounded move. Each fence matches its
`.mmd` source. The documentation build does not render Mermaid; equality is
not a rendering check unless someone runs an external renderer.

The sequence uses the same four failure classes as section 27.10. A wrapper
symlink error and a delegate symlink error are separate `new Error` values,
and each one stops before the artifact scan. An `isSymbolicLink` throw and an
`fs.list` throw are propagated filesystem exceptions: `governanceArtifacts`
does not catch `fs.list`, and the original object reaches the caller. The
artifact loop does not start after a list failure. `readGovernanceArtifact`
returns null for a secret-like path, for an `inside` throw, and for an
`fs.read` rejection. Those returns have no arrow to `planPackUpdate` or the
caller. The loop continues, and `planGovernanceAdoption` receives only the
artifacts that were kept. Checksum, ownership, and role candidates run only
after a successful read. A throw from those calls is a separate alt: the
original exception reaches the caller and is not the swallowed read failure.

### 27.10 Error and failure matrix

| Case                                | Class                           | Result                                                                                                                         |
| ----------------------------------- | ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Symlink root at wrapper             | wrapper symlink error           | new wrapper `Error`; `planProjectAdoption` not called                                                                          |
| Symlink root at delegate only       | delegate symlink error          | new delegate `Error`; that same `Error` object reaches the caller                                                              |
| Wrapper `isSymbolicLink` throws     | propagated filesystem exception | same exception object; no delegation                                                                                           |
| Delegate `isSymbolicLink` throws    | propagated filesystem exception | same exception object through the wrapper                                                                                      |
| `fs.list` throws                    | propagated filesystem exception | same exception object; artifact loop does not start                                                                            |
| `fs.read` throws for one path       | swallowed artifact-read failure | `readGovernanceArtifact` catches it and returns null; that artifact is omitted; scanning continues; the caller is not rejected |
| `inside` throws in that same try    | swallowed artifact-read failure | the same catch returns null; `fs.read` is not called; scanning continues                                                       |
| Secret-like path                    | omitted before read             | `readGovernanceArtifact` returns null before `fs.read`; scanning continues                                                     |
| Equal target and base `packVersion` | success                         | original `basePlan` reference                                                                                                  |
| Different versions                  | success                         | new plan object; new `operations` array; same operation object references                                                      |

The four failure classes stay distinct. A symlink rejection is a new `Error`
with the message for that layer. A propagated filesystem exception is the
original thrown object, including an `isSymbolicLink` rejection and an
`fs.list` rejection.
A swallowed artifact-read failure, including an `inside` throw in that `try`,
returns null from `readGovernanceArtifact` and does not reject the planning
promise. A throw from `checksum`, ownership classification, or role-candidate
selection is outside that `try`, so it is not this swallowed class.

### 27.11 Architecture metrics and cycles

**Baseline on `23f5176` (`measureProductionSource`):**

| File                                  | Effective | Physical |
| ------------------------------------- | --------- | -------- |
| `packages/application/src/index.ts`   | 675       | 710      |
| `PlanPackUpdateOptions`               | 6         | 6        |
| `planPackUpdate` function             | 38        | 41       |
| Combined slice (interface + function) | 44        | 49       |

**Parent forecast (not observed post-move):**

| Quantity            | Figure                           |
| ------------------- | -------------------------------- |
| Body removed        | 44 effective                     |
| Re-export glue      | about 4 effective                |
| Net reduction       | about 40 effective               |
| Forecast `index.ts` | about 635 effective (`675 - 40`) |

Implementation remeasures. This design does not claim 635 as observed.

**Observed after extraction** (`measureProductionSource` on
`da8e74927a53ce1f4bf388d3e34ee4030aa10c78`):

| File                                | Effective | Physical |
| ----------------------------------- | --------: | -------: |
| `packages/application/src/index.ts` |       629 |      659 |
| `plan-pack-update.ts`               |        52 |       57 |
| `planPackUpdate` function           |        38 |       41 |
| `PlanPackUpdateOptions` declaration |         6 |        6 |

The observed barrel is 629 effective lines, not the forecast of about 635.
The reduction from 675 is 46 effective lines. `quality-exceptions.json` was
not edited. The function remains 38 effective lines, inside the preferred
40-line budget.

**Strongly connected components** (unchanged expectation):

| Graph               | Sizes        | Notes                                 |
| ------------------- | ------------ | ------------------------------------- |
| Import-only         | `[3]`        | Neutron mutation trio per section 8.1 |
| Re-export-inclusive | `[4, 27, 3]` | same member sets as section 8.1       |

The new leaf must stay outside all components. `project-adoption/` modules
do not import the barrel today (verified on `23f5176`).

**Structure tests locking barrel at 675 / 710** (update in implementation PR to
post-move measured size):

- `tests/bounded-project-context-p1k6-structure.test.ts`
- `tests/generated-file-transaction-p1i1-structure.test.ts`
- `tests/legacy-subagent-task-record-p1j-structure.test.ts`
- `tests/profile-store-p1k1-structure.test.ts`
- `tests/project-adoption-p1i3-structure.test.ts`
- `tests/project-lifecycle-p1i2-structure.test.ts`
- `tests/project-root-p1k10-structure.test.ts`
- `tests/plan-feature-p1k11-structure.test.ts`
- `tests/role-delegation-p1k2-structure.test.ts`
- `tests/security-adapter-p1k7-structure.test.ts`
- `tests/security-audit-structure-p1h6.test.ts`
- `tests/semantic-ranking-p1k5-structure.test.ts`
- `tests/task-checkpoint-store-p1k4-structure.test.ts`
- `tests/task-session-summary-store-p1k3-structure.test.ts`
- `tests/workspace-conversation-p1k8-structure.test.ts`
- `tests/workspace-read-model-p1h7-structure.test.ts`

### 27.12 Security and filesystem trust boundaries

Planning is read-only at the application layer: list, read, and checksum
governance artifacts through the injected `FileSystem`. No `write`, `mkdir`,
or `remove` in `planPackUpdate` or its delegate path for this operation.

Trust boundaries:

- Caller-supplied `root` and optional `fs` (CLI passes project root and may
  inject a test filesystem).
- `fs.list` failures propagate. The delegate excludes `secretLikePath` and
  swallows individual `fs.read` failures. Scanning continues after an omitted
  artifact.
- CLI `--output` writes plan text; that is CLI responsibility, not the
  application planner.

Do not claim a security defect from `planId` / `packVersion` mismatch without
operational evidence.

Accessibility: **NOT APPLICABLE**. AI evaluation: **NOT APPLICABLE**. Product
discovery: **NOT APPLICABLE**.

### 27.13 Alternatives, SWOT, RACI, and RAID

| Alternative                                   | Decision                                       |
| --------------------------------------------- | ---------------------------------------------- |
| Leave wrapper in `index.ts`                   | Rejected by parent roadmap                     |
| Leaf `plan-pack-update.ts` + barrel re-export | **PROPOSED** selected shape                    |
| Merge into `governance-adoption-plan.ts`      | Rejected; separate public pack-update contract |
| New planning port or DI                       | Rejected                                       |
| Single symlink check                          | Rejected; two messages are compatibility       |

**SWOT:** Strengths — small leaf, existing CLI tests, clear delegate boundary.
Weaknesses — duplicate symlink checks, no-op operation map, `planId` drift when
version changes. Opportunities — Stage A locks delegation and identity before
move. Threats — accidental `planId` recompute, barrel import cycle, weakened
structure tests.

**RACI:** Responsible — design author. Accountable — Project Owner for
section 27.17. Consulted — independent design reviewer. Informed — next watch.

**RAID:** Risk — behavior drift; mitigation Stage A then B. Risk — leaf imports
barrel; mitigation structure tests. Assumption — `planProjectAdoption` defaults
stay. Issue — `planId` vs `packVersion` consistency (section 27.5). Dependency
— P1K.11 on `main` at `23f5176`.

**Design-stage estimates** (planning figures, not observed):

| Measure             | Estimate            |
| ------------------- | ------------------- |
| Human active effort | 5–10 minutes review |
| AI agent execution  | 30–60 minutes       |
| Calendar duration   | 1–2 hours           |

### 27.14 Stage A — planned characterization tests

**Not implemented in this Design PR.** The implementation pull request adds
this suite. Results are in section 27.18.

Proposed file: `tests/plan-pack-update-p1k12-characterization.test.ts`

Commit Stage A before production extraction. Use a test-level `vi.mock` (or
equivalent) of `./project-adoption/governance-adoption-plan.js` for exact
delegation arguments and reference identity — not a production injection port.

Keep two groups in that file. Do not mix them, and do not fold either into
`tests/cli-pack-update.test.ts`. Together they keep every characterization
case already proposed for this slice: lexical root resolution, both symlink
checks and their exact messages, propagated exception identity, the default
filesystem, delegated argument identity, optional-property omission, reference
equality of forwarded arrays, one-or-zero delegation, every target-version
case including `""`, base-plan and operation identity, preserved `planId` and
`repositoryHash`, no mutation of `basePlan`, and no `write`, `mkdir`, or
`remove`. Cases that need the real scanner stay in the integration group.

**Module-mocked delegation and identity.** `vi.mock` (or equivalent) of
`./project-adoption/governance-adoption-plan.js`. These tests do not execute
the real scanner.

- Relative and absolute `root` values after lexical `resolve`.
- Exactly one `planProjectAdoption` call after a passing first check; zero
  after first-check rejection.
- First symlink check: `isSymbolicLink` true rejects with
  `Error("pack update planning requires a non-symbolic explicit project root")`
  and does not call the delegate.
- Wrapper filesystem-error identity: `isSymbolicLink` rejects with a specific
  object, `planPackUpdate` rejects with that same object (`rejects.toBe`),
  and the delegate is not called.
- Default `fs` (`nodeFileSystem`) when omitted. That omitted call passes the
  `nodeFileSystem` reference itself as the delegate's filesystem argument.
- Unchanged filesystem reference: when the caller passes an `fs` object, the
  second argument of `planProjectAdoption` is that same object (`toBe`), not a
  clone and not `nodeFileSystem`.
- Exact optional-property omission: build the expected delegated object in the
  test. It is exactly `{ root }` when both optionals are omitted, exactly
  `{ root, validations }` when only `validations !== undefined`, exactly
  `{ root, exceptions }` when only `exceptions !== undefined`, and exactly
  `{ root, validations, exceptions }` when both are passed. Compare with
  strict equality. An omitted option is an absent key, not a key whose value
  is `undefined`. `targetPackVersion`, `projectId`, `packId`, and
  `packVersion` are never keys on that object.
- Reference equality for forwarded `validations` and `exceptions` arrays
  (`toBe` on the array, not a deep copy).
- Target version: default `"1.1.0"`, explicit value, equal to base, different
  from base, and explicit `""` via nullish semantics.
- Same `basePlan` reference when versions match; new plan and operations array
  when they differ; original operation references for every kind.
- `planId`, `repositoryHash`, and other fields preserved on version change.
- No mutation of the original `basePlan`.
- The mock filesystem records zero `write`, zero `mkdir`, and zero `remove`
  calls.

**Real planner integration.** No module mock of `planProjectAdoption`. Use the
real delegate and an injected `FileSystem`. These tests do not replace the
delegation assertions above. `projectRelativePaths` filters traversal-shaped
list entries before `readGovernanceArtifact` calls `inside`, so Stage A must
not prescribe a real-planner fixture whose sole purpose is to make `inside`
throw before `read`. The shared `try`/`catch` shape for `inside` stays in
sections 27.3, 27.10, and the sequence diagram; integration coverage for
swallowed artifact-read failures uses an ordinary kept path whose `fs.read`
throws.

- Second symlink check: `isSymbolicLink` returns false for the wrapper and
  true for the delegate. The rejection is
  `Error("adoption planning requires a non-symbolic explicit project root")`.
  The wrapper does not replace that `Error` (`rejects.toBe` on the delegate's
  error object).
- Delegate filesystem-error identity: `isSymbolicLink` throws on the delegate
  call. The caller receives that same exception object (`rejects.toBe`).
- `fs.list` failure propagation: the rejection is that same exception object
  (`rejects.toBe`). No `read` runs after that throw.
- `fs.read` failure omission and continued scanning: one ordinary path that
  survives `projectRelativePaths` has `read` throw and another ordinary kept
  path returns content. Planning fulfills. The failed artifact is absent and
  the readable artifact is still collected. The caught rejection is not the
  planning result.
- A secret-like path is omitted without `fs.read`, and a later ordinary path
  is still read.
- Unchanged filesystem reference: `list` and `read` run on the injected
  object, not on `nodeFileSystem`.
- That injected filesystem records zero `write`, zero `mkdir`, and zero
  `remove` calls.

**Symlink fixtures:** document platform limits (create real symlink fixtures
where the OS permits; otherwise mock `isSymbolicLink`). Real symlink fixtures
cover the wrapper rejection. The delegate-only rejection remains the sequenced
`isSymbolicLink` case above, because both checks see the same resolved root.

### 27.15 Stage B — planned architecture tests

**Not implemented in this Design PR.** The implementation pull request adds
this suite. Results are in section 27.18.

Proposed file: `tests/plan-pack-update-p1k12-structure.test.ts`

After extraction, assert:

- Single owning implementation in `plan-pack-update.ts`.
- Direct public re-export of function and type from `index.ts`.
- `application.planPackUpdate ===` leaf export (function identity).
- TypeScript public signature compatibility.
- Allowed dependency direction; no `../index.js` or package self-import on the
  leaf. The leaf does not import `governance-adoption-contracts.ts`. Its
  type-only adoption imports come from `@intentloom/core/adoption`. The
  delegate still imports `PlanProjectAdoptionOptions` from the contracts
  module.
- `applicationCycles` membership unchanged vs section 8.1.
- `measureProductionSource` on barrel and leaf; barrel must not contain the
  function body.
- Existing CLI coverage still passes.
- Package-export preservation. `packages/application/package.json` is not
  edited. `planPackUpdate` stays reachable only through the package root.
  The new structure test reads that file and asserts `exports` equals this
  map, including key order:

```json
{
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./ollama-model-adapter": "./src/ollama-model-adapter.ts",
  "./neutron-runtime": "./src/neutron/neutron-runtime-contracts.ts",
  "./neutron-n2": "./src/neutron/neutron-n2-loop.ts",
  "./neutron-context-assembly": "./src/neutron/context/neutron-context-assembly.ts",
  "./neutron-n4": "./src/neutron/tools/neutron-tool-router.ts",
  "./neutron-scheduler": "./src/neutron/neutron-scheduler.ts",
  "./neutron-graph-mutation": "./src/neutron/neutron-graph-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-runtime.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts"
}
```

`Object.keys(exports)` equals those keys in that order, and each key's
target equals the value above. The existing `Object.keys` equality in
`tests/project-adoption-p1i3-structure.test.ts` stays in that file at its
current strength. This slice does not move or weaken it.

Relocate these assertions from `tests/project-adoption-p1i3-structure.test.ts`
without reducing their strength:

- `/export async function planPackUpdate\(/` moves from `index.ts` to
  `plan-pack-update.ts`. After the move, `index.ts` must not match that
  function declaration.
- `/planProjectAdoption\(/` moves from `index.ts` to the leaf call. The barrel
  keeps `export { planProjectAdoption }` and is not required to contain a
  call. The leaf must still match the call.
- `expect(typeof application.planPackUpdate).toBe("function")` stays on the
  barrel binding. Do not drop it when the source assertions move.

### 27.16 Mandatory sequence and non-goals

1. Design PR (this change).
2. Independent design review.
3. Explicit Project Owner acceptance of section 27.17.
4. Owner merge.
5. Main verification.
6. Separate implementation authorization.
7. Stage A.
8. Production extraction.
9. Stage B.
10. Independent implementation review.
11. Owner merge.

This pull request stops at step 2.

The list above is the design-time gate. The actual order differed. PR #651
merged before owner acceptance. The owner then accepted section 27.17 and
the Compatibility workflow deviation, conditionally authorized
implementation, and main verification of `a787faf` succeeded. This
implementation pull request stops at step 10, independent implementation
review. It is not merged. The non-goals below still apply to behavior,
schema, package exports, CI, and later slices.

Design-PR non-goals, preserved as history: P1K.13+, production code, tests,
schema, package exports, CI, `quality-exceptions.json`, Neutron, Daemon,
Desktop, and behavior changes. The implementation pull request was
separately authorized to add this extraction and its tests. It still does
not change behavior, schema, package exports, CI, `quality-exceptions.json`,
Neutron, Daemon, Desktop, or start P1K.13.

### 27.17 Design First acceptance matrix

The rows below were **PROPOSED** in the design pull request. Green CI did
not accept them. The Project Owner accepted all eleven after PR #651 merged
at 2026-12-02 23:20:06 Europe/Berlin. The evidence is the supervising
conversation. There is no GitHub review identifier and no exact acceptance
timestamp in this repository. That acceptance was after the merge, not
before it. It includes the Compatibility workflow changes in PR #651 as a
scope deviation.

| #   | Proposed decision                                                                          | Status   |
| --- | ------------------------------------------------------------------------------------------ | -------- |
| 1   | Section 27 records the public signature and options on `23f5176`                           | ACCEPTED |
| 2   | Both root symlink checks, order, and exact error messages stay                             | ACCEPTED |
| 3   | Default `nodeFileSystem` and delegated argument contract stay                              | ACCEPTED |
| 4   | Target-version nullish semantics and `"1.1.0"` default stay                                | ACCEPTED |
| 5   | Base-plan reference on version match; shallow copy and operation identity on mismatch stay | ACCEPTED |
| 6   | Existing `planId` and `repositoryHash` behavior without recomputation stays                | ACCEPTED |
| 7   | CLI `update --plan` / `--apply` / bare update compatibility in section 27.7 stays          | ACCEPTED |
| 8   | Ownership in `plan-pack-update.ts` and dependency direction in section 27.8 stay           | ACCEPTED |
| 9   | Cyclic-component membership stays section 8.1; new leaf stays outside                      | ACCEPTED |
| 10  | Stage A characterization commits before production extraction                              | ACCEPTED |
| 11  | Implementation adds no unrelated behavioral change                                         | ACCEPTED |

### 27.18 Implementation record

The extraction was in review when this subsection was written. It is now
merged. Section 27.19 records PR #655 and does not replace the measurements
below.

| Item                  | Record                                                          |
| --------------------- | --------------------------------------------------------------- |
| Stage A commit        | `a677ac769776a379cd003ef5e08a2cc51c194ba8`                      |
| Production extraction | `da8e74927a53ce1f4bf388d3e34ee4030aa10c78`                      |
| Stage A file          | `tests/plan-pack-update-p1k12-characterization.test.ts`         |
| Stage B file          | `tests/plan-pack-update-p1k12-structure.test.ts`                |
| Leaf                  | `packages/application/src/project-adoption/plan-pack-update.ts` |
| Barrel                | direct re-export; no forwarding wrapper                         |

Stage A ran against the original barrel implementation before the production
commit. Node v22.23.5, pnpm 10.12.4, Vitest 5.0.0. `pnpm exec vitest run
tests/plan-pack-update-p1k12-characterization.test.ts` passed: 1 file, 21
tests, 0 skipped. The same file passed again after extraction. Related CLI
and adoption tests stayed green in that post-extraction run: 7 files, 54
tests, 0 skipped (`plan-pack-update` characterization and structure,
`project-adoption-p1i3` behavior and structure, `cli-pack-update`,
`cli-update`, and `plan-feature-p1k11-structure`).

Mocked delegation and real planner integration stay in one characterization
file. `vi.doMock` loads a fresh module graph. The integration group calls the
static `planPackUpdate` binding, which that mock does not replace. A second
file was not required. The delegate constructs its symlink `Error`
internally. No existing seam exposes that object before propagation, and no
production hook was added. That case asserts `Error` class and the exact
adoption-planning message. Injected filesystem rejections use `rejects.toBe`.
Linux created the real symlink fixture for the wrapper rejection. The
delegate-only rejection remains a sequenced `isSymbolicLink` double because
both checks see the same resolved root.

`applicationCycles(false)` equals the section 8.1 import-only member set:
the Neutron mutation trio. `applicationCycles(true)` equals the section 8.1
re-export member sets: the four extension-update files, the 27-file Approved
Apply component that still contains `index.ts`, and the same Neutron trio.
The structure test compares those arrays, not only the sizes `[3]` and
`[4, 27, 3]`. `project-adoption/plan-pack-update.ts` is outside every
component. The public `planProjectAdoption` export is the same function as
the delegate leaf. Package export keys, order, and targets are unchanged.
There is no `project-adoption` directory barrel. `quality-exceptions.json`
is unchanged.

`planId` is still the delegated plan's identifier. A changed `packVersion`
does not recompute it. That consistency concern remains technical debt.

Accessibility, AI evaluation, and product discovery are **NOT APPLICABLE**.
CLI production code, Neutron, Daemon, Desktop, core adoption planning, and
CI configuration were not modified. The accepted Compatibility changes from
PR #651 remain the baseline.

Local verification on Node v22.23.5 and pnpm 10.12.4: `pnpm verify` exit 0.
Typecheck passed. Lint passed with 307 existing warnings and none in the new
leaf or P1K.12 tests. Format check passed. Vitest reported 404 files, 3413
passed, and 3 skipped in 240.45s. Build passed. `git diff --check` passed.
`pnpm docs:build` exited 0 in 6.13s with the existing Rolldown plugin
warnings. VitePress does not render Mermaid. Compatibility run
[46993907291](https://github.com/vitala89/Intentloom/actions/runs/46993907291)
on `16ddec5` failed in `pnpm test` on `windows-latest` Node 22 and Node 24.
The characterization expected the POSIX string `"/project"` where
`resolve("/project")` is drive-qualified. Ubuntu passed. `macos-latest` Node
22 was cancelled before any step, and Node 24 was skipped because it needs
that job. That is runner acquisition, not a product failure. The follow-up
characterization expects the resolved path. On
`b9ecb00dc5d08848a5666cb906b6487cfe6a9834`, Compatibility run
[46996737420](https://github.com/vitala89/Intentloom/actions/runs/46996737420)
succeeded at 2026-12-03 00:50 Europe/Berlin. All six operating-system and
Node.js jobs passed, including `pnpm test`. Governance run 46996737392,
CodeQL run 46996737385, Desktop SEA run 46996737393, and harness benchmark
run 46996737698 also succeeded. Documentation does not run on pull requests.
Dependency review did not run. CI configuration was not changed.

### 27.19 Post-merge reconciliation

PR #655 merged the extraction. The merge commit is
`89fbcd7c7656be0d6a37b06f1b70b575f19b2749`, at 2026-12-03 22:02
Europe/Berlin. Section 27.18 was written while that pull request was in
review. This subsection records the merge. It does not rewrite the Stage A
evidence or the earlier CI notes above.

On `89fbcd7`, Documentation run
[47202449747](https://github.com/vitala89/Intentloom/actions/runs/47202449747)
succeeded and CodeQL run
[47202449499](https://github.com/vitala89/Intentloom/actions/runs/47202449499)
succeeded. Compatibility run
[47202449502](https://github.com/vitala89/Intentloom/actions/runs/47202449502)
finished with workflow conclusion **failure**. Five jobs passed, including
`pnpm test`: ubuntu Node 22 and Node 24, windows Node 22 and Node 24, and
macos Node 22. `macos-latest / Node 24` was **cancelled**. Its runner id was
0, its runner name was empty, and it executed no steps. The job started at
2026-12-03 22:21 Europe/Berlin and completed at 2026-12-03 22:36
Europe/Berlin. That cancellation is not a product regression and it is not
a successful test run. This reconciliation does not mark it passed.

PR #657 then merged as `3d641e4a8a6b066ade281ce53b215d4a522b5b39` at
2026-12-03 22:51 Europe/Berlin. Its files are `CHANGELOG.md`,
`DUTY_WATCH.md`, `README.md`, `ROADMAP.md`, and `docs/index.md`. It is
documentation only. Current-main verification of that commit is section
28.20. The product bytes of the P1K.12 extraction are in that tree. The
`89fbcd7` cancellation remains part of the record for that commit.
