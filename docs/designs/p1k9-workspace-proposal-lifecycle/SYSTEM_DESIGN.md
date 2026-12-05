# P1K.9 Workspace Proposal Lifecycle — System Design

This Design First gate was section 24 of the
[P1K program design](../p1k-remaining-application-barrel/SYSTEM_DESIGN.md).
It moved here unchanged on 2026-12-05. Section numbers are kept, so
references such as "section 24.1" still point into this file. Sections 1
to 21 and the diagram index stay in the program design.

## 24. P1K.9 workspace proposal lifecycle — Design First gate

Status: **proposed** (this documentation pull request). Parent design PR #627
remains the architectural roadmap. This section records behavior verified on
`main` at `d8c5f2c5c4c06e86bf6f04d4014bcf6e68f066db` (P1K.8, PR #639) and the
extraction contract for slice P1K.9 only. It does not approve implementation
and it does not change adoption, sandbox, or mutation behavior.

**Branch naming.** Pull request #640 uses
`design/p1k9-workspace-proposal-boundaries`. `AGENTS.md` allows only
`<type>/<short-kebab>` with change types such as `feat`, `fix`, `refactor`,
`docs`, `test`, `chore`, `build`, `ci`, `perf`, `security`, `release`, and
`revert`; `design/` is not in that list. Keep PR #640 and its remote branch as
is unless a maintainer explicitly authorizes a rename or a duplicate pull
request. Use an approved prefix (for example `docs/p1k9-workspace-proposal-boundaries`)
for future work on this slice.

### 24.1 Problem and scope

P1K.9 moves workspace proposal path resolution, promotion, review, and apply
orchestration out of `packages/application/src/index.ts` into
`packages/application/src/workspace/workspace-proposal-lifecycle.ts`.

Declarations:

| Name                                     | Today                 | After extraction                               |
| ---------------------------------------- | --------------------- | ---------------------------------------------- |
| `workspaceProposalPath`                  | private in `index.ts` | private in the leaf                            |
| `promoteWorkspaceConversationToProposal` | public                | public wrapper on the barrel; body on the leaf |
| `WorkspaceProposalReviewResult`          | public interface      | public type re-exported from the leaf          |
| `reviewWorkspaceProposal`                | public                | public wrapper; body on the leaf               |
| `applyWorkspaceProposal`                 | public                | public wrapper; body on the leaf               |

Conversation persistence stays in
`workspace/workspace-conversation-store.ts`. `syncLocalWorkspaceState` and
`getInteractiveWorkspaceState` stay on `index.ts`.

Measured on this baseline with `measureProductionSource`: `index.ts` is 857
effective lines and 903 physical lines. The parent forecast removes about 70
effective lines while the three public wrappers remain. Re-measure during the
implementation PR. Preferred file budget is 250 effective lines; hard limit is 400. Preferred function budget is 40 effective lines; hard limit is 80. Current
bodies are within the hard function limit (`promote` about 33 effective,
`review` about 38, `apply` about 23, path helper 3).

### 24.2 Verified current behavior

Verified by reading `packages/application/src/index.ts` and
`packages/cli/src/workspace-command.ts` on the baseline above.

**Promote**

- Loads the conversation with `getWorkspaceConversation` and the same
  `FileSystem` (implementation in `workspace-conversation-store.ts`).
- **Conversation path resolution.** `workspaceConversationPath` calls
  `inside(root, ...)` before any I/O. A conversation id that escapes the root
  throws `path traversal:` from path resolution. That error propagates; promote
  does not catch it.
- **Conversation presence and readability.** `fs.exists(path)` runs outside
  the read/parse/validate `try/catch`. An `exists` error propagates. When
  `exists` is false, `getWorkspaceConversation` returns `null`.
- **Conversation bytes and record shape.** `fs.read`, `JSON.parse`, and
  `validateWorkspaceConversationRecord` run inside a `try/catch` that returns
  `null` on any failure (unreadable file, invalid JSON, or invalid record).
  Those failures do not propagate as read or parse errors to promote's caller.
- Throws `Workspace conversation ${conversationId} not found` when the loaded
  record is `null`. Promote does not distinguish missing file, bad JSON, or
  invalid record. It does not copy conversation messages into the proposal.
- Proposal id is `options.proposalId` when supplied, otherwise
  `prop-${Date.now()}`.
- Calls `adoptProject` with `profile: "generic"`, `adapters: ["codex"]`, and
  `dryRun: true`. No `transactionOptions` argument is passed.
- Resolves `.aif/proposals/{id}.json` with `workspaceProposalPath` only after
  that dry-run adoption returns. A proposal id that escapes the root throws
  `path traversal:` at this point, after adoption and before `fs.exists`.
- Writes `JSON.stringify(proposal, null, 2)` plus a trailing newline to that
  path.
- Creates the parent directory only when `fs.exists(dirname(path))` is false.
- Returns the adoption proposal object, not a separate review record.
- Conversation `fs.read`, JSON parsing, and record validation failures are
  caught inside `getWorkspaceConversation`, which returns `null`. Promote then
  throws `Workspace conversation ${conversationId} not found`. Those failures
  do not propagate as read, parse, or validation errors.
- Conversation path resolution (`workspaceConversationPath` / `inside`) and
  conversation `fs.exists` failures outside that catch propagate unchanged.
- After a conversation record is loaded, adoption failures, proposal parent
  directory creation (`mkdir`), proposal-path `fs.exists`, and proposal write
  failures propagate as implemented today. There is no retry and no rollback
  of a partial write.

**Review**

- Resolves the proposal path with `workspaceProposalPath` before `fs.exists`.
  A proposal id that escapes the root throws `path traversal:` before the
  read and before the dry-run adoption fallback.
- When the file exists, assigns `JSON.parse(await fs.read(path))` with no
  schema validator and no `try/catch`.
- When the file does not exist, calls the same dry-run `adoptProject` as
  promote and does not write that result.
- `affectedPaths` is `proposalData.items.map((item) => item.path)`.
- Sandbox input is
  `{ changes: affectedPaths.map((path) => ({ type: "modify", path })) }` with
  `{ root, projectId: options.proposalId }` and the same filesystem.
- `readyToApply` is `sandboxEval.allowed`. `schemaVersion` on the review
  result is the literal `1`, not a field read from the proposal file.
- `options.policyPath` is part of the public options object. The function body
  does not read it and does not pass it to `evaluateProposalAgainstSandbox`.
  The CLI still forwards `--policy` into that field. Preserve this unused
  argument.

**Apply**

- Throws `human approval required (--approved-by USER)` when `approvedBy` is
  missing or `approvedBy.trim()` is empty.
- A non-empty trimmed string is the only check. It is not a capability token,
  plan digest, or ADR-0053 approval.
- Then calls `adoptProject` with `profile: "generic"`, `adapters: ["codex"]`,
  and `dryRun: options.dryRun ?? false`.
- `proposalId` and `planFile` are accepted on the options object and are not
  read. Apply does not call `workspaceProposalPath` or `inside()` for the
  proposal id, does not open the stored proposal, and does not read
  `readyToApply`. A proposal id that would fail path checks does not throw
  from this function.
- Apply does not call `executeApprovedApplyPlan` or
  `evaluateApprovedApplyPlan`.
- The CLI always passes `dryRun` from the presence of `--dry-run`, so the CLI
  path does not rely on the library default. Direct library callers that omit
  `dryRun` get `false`.

These are existing semantics. Extraction must not “correct” them.

### 24.3 Port and public wrappers

`adoptProject` still lives on `index.ts` and calls `adoptGeneratedFiles` with
`syncProject`. A leaf that imported `adoptProject` from `../index.js` would
cycle as soon as the barrel re-exported the leaf.

The leaf therefore takes a typed internal port. It is not a public option on
`promoteWorkspaceConversationToProposal`, `reviewWorkspaceProposal`, or
`applyWorkspaceProposal`.

```ts
type WorkspaceProposalAdoption = (
  options: InitOptions,
  fs: FileSystem,
  transactionOptions?: TransactionOptions,
) => Promise<AdoptionProposal>;
```

Leaf operations take `(options, fs, adoptProject)`. They do not default
`adoptProject`. Barrel wrappers keep today’s public signatures, including
`fs = nodeFileSystem`, and pass the local `adoptProject`:

```ts
export async function promoteWorkspaceConversationToProposal(
  options,
  fs = nodeFileSystem,
) {
  return promoteWorkspaceConversationToProposalOperation(
    options,
    fs,
    adoptProject,
  );
}
```

The same pattern applies to review and apply. `WorkspaceProposalReviewResult`
is defined on the leaf and re-exported from the barrel. `workspaceProposalPath`
stays unexported. There is no new package, `package.json` export, workspace
directory barrel, or public dependency-injection callback.

The port does not add an authorization bypass. Callers of
`@intentloom/application` still hit the wrappers, which always pass the
existing `adoptProject`. Tests may pass a substitute only by importing the
leaf module directly. That substitute cannot widen the public CLI or package
API.

When `adoptProject` later moves to a module that does not import the barrel
(P1K.16), the port can become a direct import and the wrappers can become
re-exports. That is not part of P1K.9.

### 24.4 Dependency direction

```mermaid
flowchart TB
  cli["CLI workspace-command.ts"]
  barrel["index.ts public wrappers"]
  leaf["workspace/workspace-proposal-lifecycle.ts"]
  port["WorkspaceProposalAdoption port"]
  adopt["adoptProject on index.ts"]
  conv["workspace/workspace-conversation-store.ts"]
  sandbox["security/sandbox-proposal-evaluation.ts"]
  fs["FileSystem"]

  cli --> barrel
  barrel --> leaf
  barrel --> adopt
  leaf --> port
  port -.-> adopt
  leaf --> conv
  leaf --> sandbox
  leaf --> fs
  adopt --> fs
  sandbox --> fs
```

Source: `workspace-proposal-dependencies.mmd`.

The leaf may import `getWorkspaceConversation` from the conversation leaf and
`evaluateProposalAgainstSandbox` from
`security/sandbox-proposal-evaluation.ts`. It must not import `../index.js`,
`@intentloom/application`, Neutron modules, or Approved Apply modules.

Import-only SCC membership on this baseline is the Neutron mutation trio
(`[3]`). Re-export-inclusive membership is `[4, 27, 3]` with the same members
as P1K.8, including `index.ts` inside the 27-file component. The new leaf must
stay outside every component. Do not edit `quality-exceptions.json`.

### 24.5 Sequence

```mermaid
sequenceDiagram
  participant Caller
  participant Barrel as index.ts wrapper
  participant Leaf as proposal lifecycle leaf
  participant Conv as conversation store
  participant Adopt as adoptProject port
  participant FS as FileSystem
  participant Sandbox as sandbox evaluation

  Caller->>Barrel: promote(options, fs)
  Barrel->>Leaf: promote(options, fs, adoptProject)
  Leaf->>Conv: getWorkspaceConversation
  alt conversation missing
    Leaf-->>Caller: throw Workspace conversation id not found
  else conversation exists
    Leaf->>Adopt: profile generic, adapters codex, dryRun true
    Note over Leaf: workspaceProposalPath runs after adoption
    alt proposal path escapes the root
      Leaf-->>Caller: throw path traversal after dry-run adoption
    else path stays inside the root
      Leaf->>FS: exists parent, mkdir if absent, write proposal JSON
      Leaf-->>Caller: AdoptionProposal
    end
  end

  Caller->>Barrel: review(options, fs)
  Barrel->>Leaf: review(options, fs, adoptProject)
  Note over Leaf: workspaceProposalPath runs before exists
  alt proposal path escapes the root
    Leaf-->>Caller: throw path traversal before read or adoption
  else path stays inside the root
    Leaf->>FS: exists proposal path
    alt file exists
      Leaf->>FS: read and JSON.parse
    else file missing
      Leaf->>Adopt: same dryRun true adoption
    end
    Leaf->>Sandbox: changes from item paths, root, projectId = proposalId
    Note over Leaf: policyPath is accepted and unused
    Leaf-->>Caller: readyToApply equals sandbox.allowed
  end

  Caller->>Barrel: apply(options, fs)
  Barrel->>Leaf: apply(options, fs, adoptProject)
  Note over Leaf: does not call workspaceProposalPath or inside
  alt approvedBy missing or blank after trim
    Leaf-->>Caller: throw human approval required
  else non-blank approvedBy
    Note over Leaf: proposalId and planFile are not read
    Note over Leaf: stored proposal and readyToApply are not read
    Leaf->>Adopt: dryRun defaults to false
    Leaf-->>Caller: AdoptionProposal
  end
```

Source: `workspace-proposal-sequence.mmd`.

### 24.6 Security and trust

Three classes of statement are kept separate.

**Verified today**

- Promote proves only that a conversation record loaded. It then stores a
  dry-run adoption proposal. Creating that file is not permission to mutate
  the project.
- Review reports sandbox `allowed` as `readyToApply`. A denied review is a
  report. Apply does not consult it.
- Apply checks that `approvedBy` is non-blank after trim, then runs adoption
  with `dryRun` defaulting to false. The string is an operator label, not a
  cryptographic grant and not an ADR-0053 capability.
- ADR-0053 requires plan digest, expiry, project-state digest, and
  `evaluateApprovedApplyPlan` before mutation. This workspace API does not
  call that gate and does not provide atomic rollback, transaction binding, or
  fail-closed plan identity.

**Preserve in P1K.9**

- The three behaviors above, including the unused `policyPath`, `proposalId`,
  and `planFile` fields, and the fact that apply ignores `readyToApply`.

**Future Design First, not this slice**

- Binding apply to the stored proposal, honoring `readyToApply`, forwarding
  `policyPath`, or routing workspace apply through ADR-0053. Any of those
  changes behavior and needs its own design review.

No invariant in this extraction requires a behavior change. If implementation
cannot keep apply off the Approved Apply engine without a code change, stop
and report a blocker.

### 24.7 Error and persistence matrix

| Condition                                     | Operation       | Current result                                                                                                      | Persistence                                                                                    |
| --------------------------------------------- | --------------- | ------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Proposal id escapes the root (`inside`)       | promote         | throws `path traversal:` only after the conversation load and dry-run `adoptProject` return, and before `fs.exists` | no proposal write; dry-run adoption already ran                                                |
| Proposal id escapes the root (`inside`)       | review          | throws `path traversal:` when resolving the path, before `fs.exists`, read, or the adoption fallback                | no proposal write                                                                              |
| Proposal id that would escape the root        | apply           | not checked. Apply does not call `workspaceProposalPath` or `inside()`                                              | no proposal write from this function                                                           |
| Conversation id escapes root (`inside`)       | promote         | throws `path traversal:` during `workspaceConversationPath`, before `exists` or read                                | no proposal write                                                                              |
| Conversation file absent (`exists` false)     | promote         | `getWorkspaceConversation` returns `null`; promote throws `Workspace conversation ${id} not found`                  | no proposal write                                                                              |
| Conversation `fs.read` fails (caught)         | promote         | swallowed in `getWorkspaceConversation`; promote throws the not-found error                                         | no proposal write                                                                              |
| Conversation JSON parse fails (caught)        | promote         | same as read failure: `null`, then not-found error                                                                  | no proposal write                                                                              |
| Conversation record validation fails (caught) | promote         | same: `null`, then not-found error                                                                                  | no proposal write                                                                              |
| Conversation `fs.exists` throws               | promote         | propagates (outside the catch in `getWorkspaceConversation`)                                                        | no proposal write                                                                              |
| `fs.exists` throws on proposal path           | promote, review | propagates                                                                                                          | no new write from this function                                                                |
| `adoptProject` throws                         | promote         | propagates before write                                                                                             | no proposal file from this function                                                            |
| Parent `mkdir` throws                         | promote         | propagates after dry-run adoption                                                                                   | proposal file absent                                                                           |
| Proposal `write` throws                       | promote         | propagates                                                                                                          | partial file only if the filesystem wrote before failing; this function does not roll back     |
| Proposal JSON parse throws                    | review          | propagates                                                                                                          | no write                                                                                       |
| Stored JSON has no `items`                    | review          | throws when mapping paths                                                                                           | no write                                                                                       |
| Proposal file absent                          | review          | dry-run `adoptProject` fallback                                                                                     | fallback is not written                                                                        |
| Sandbox evaluation throws                     | review          | propagates                                                                                                          | no write                                                                                       |
| `approvedBy` missing or blank                 | apply           | throws the approval error before adoption                                                                           | no write in this function                                                                      |
| `adoptProject` throws                         | apply           | propagates                                                                                                          | mutation effects are whatever `adoptProject` already performed; this function adds no rollback |
| `dryRun: true`                                | apply           | adoption dry-run                                                                                                    | no project mutation beyond what dry-run adoption already does                                  |
| `dryRun` omitted                              | apply           | treated as `false`                                                                                                  | mutating adoption, still not ADR-0053                                                          |

No new retries, caches, swallowed errors, or transactions.

### 24.8 Alternatives

| Option                                                         | Result                                                                                           |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Leave the three operations on `index.ts`                       | No cycle, but the barrel keeps proposal persistence and the P1K size gate stays missed.          |
| Leaf imports `adoptProject` from `index.ts`                    | Re-export cycle as soon as the barrel exports the leaf. Rejected.                                |
| Leaf takes `WorkspaceProposalAdoption` from the barrel wrapper | Preserves public signatures, avoids the cycle, and does not add a public injector. **Selected.** |
| Public dispatcher or `executeApprovedApplyPlan` inside apply   | Changes authorization and mutation. Rejected for P1K.9.                                          |

### 24.9 Implementation test plan

The implementation PR adds characterization tests **before** moving production
code, then structure and port tests **after** the leaf exists. Do not add those
tests in this design PR.

#### Stage A — Before extraction (baseline characterization)

Characterize the three public operations only through the current
`@intentloom/application` package API and existing filesystem or test seams
(memory filesystem, integration fixtures, CLI tests where applicable).

- Use observable behavior: public return values, thrown error messages and
  types, bytes on disk, and sandbox side effects.
- Do **not** introduce production dependency injection, optional callbacks, or
  other hooks solely to enable baseline characterization.
- Baseline characterization must pass on `main`-equivalent behavior before any
  proposal lifecycle bodies move out of `index.ts`.

Suggested file: `tests/workspace-proposal-p1k9-characterization.test.ts`.

Required Stage A cases:

- Promote succeeds and writes formatted JSON with a trailing newline.
- Conversation absent (`exists` false): promote throws the exact not-found
  error and writes nothing.
- Conversation file present but malformed JSON or invalid record: promote throws
  the same not-found error (not a parse or validation error at the promote
  boundary).
- Conversation `fs.read` failure: the file exists, `read` throws, and promote
  throws the exact `Workspace conversation ${conversationId} not found` error
  and writes nothing. Observe this through the public package API and an
  existing filesystem seam. Do not add a production test hook to force the
  failure.
- Conversation id path traversal: `path traversal:` propagates from promote
  (before not-found).
- Conversation `fs.exists` failure: propagates through promote.
- Supplied `proposalId` and generated `prop-${Date.now()}` ids.
- Observable adoption outcome on promote: persisted bytes are the formatted
  dry-run `AdoptionProposal`, not the conversation record. `AdoptionProposal`
  does not expose top-level `profile`, `adapters`, or `dryRun`; assert
  `applied: false`, `applicationStatus: "not-requested"`,
  `transactionOutcome: null`, and exact JSON with trailing newline. Exact
  internal `adoptProject` argument lists and invocation ordering belong in Stage
  B port tests when public seams cannot observe the call.
- Directory is created only when absent.
- Review of an existing file uses those bytes and does not call adoption.
- Review of a missing file calls dry-run adoption and does not write it.
- Sandbox `changes` are `{ type: "modify", path }` for each item path, and
  `projectId` is the proposal id.
- `readyToApply` follows `allowed` for both true and false.
- Passing `policyPath` does not change the sandbox call.
- Malformed proposal JSON and `exists` failures propagate.
- Blank and whitespace `approvedBy` throw the exact approval error.
- Apply with `dryRun: true` and with `dryRun` omitted (`false`).
- `proposalId` and `planFile` do not select a file or plan.
- Filesystem and adoption failures propagate.
- Promote path traversal throws only after conversation retrieval and dry-run
  adoption, and does not write the proposal file.
- Review path traversal throws before `exists`, read, and adoption.
- Apply does not throw a proposal-path traversal error. A traversal-shaped
  `proposalId` still reaches the approval check and `adoptProject`.
- CLI JSON and text output and exit codes stay as in
  `tests/cli-workspace.test.ts` (promote 0, review 0 or 3, apply approval
  failure).

Existing references: `tests/workspace-apply.test.ts`,
`tests/cli-workspace.test.ts`, `tests/workspace-agent.test.ts`.

#### Stage B — After extraction (leaf and adoption port)

Once `workspace-proposal-lifecycle.ts` exists, add tests that import the leaf
operations with a mock `WorkspaceProposalAdoption` port (not a new public API).
Do not require a production callback or other test hook before extraction.
Stage A stays on the public package API and existing filesystem seams.

When exact adoption arguments or invocation ordering cannot be asserted through
those baseline seams, Stage B port tests are the place that verifies them:

- Assert exact adoption arguments (`profile: "generic"`, `adapters: ["codex"]`,
  `dryRun: true` for promote and the review fallback; apply `dryRun` as
  passed), call count, and invocation ordering for promote, review fallback,
  and apply.
- Assert adoption errors propagate unchanged through wrappers.
- Assert public barrel wrappers preserve current signatures, default
  `nodeFileSystem`, and observable compatibility with Stage A baselines.
- Do **not** expose an additional public callback or production test hook.

Structure tests must show one implementation of each moved body, a private
path helper, no `workspace/index.ts`, no new export map, no leaf import of
`index.js`, unchanged SCC member sets, and unchanged
`quality-exceptions.json`.

Public wrappers are not the same function references as the leaf operations,
because each wrapper injects the existing `adoptProject`. Stage B structure and
compatibility assertions include:

- The public names `promoteWorkspaceConversationToProposal`,
  `reviewWorkspaceProposal`, and `applyWorkspaceProposal` stay exported from
  `@intentloom/application` with the current options and the default
  `FileSystem`.
- Each wrapper passes the caller options, the filesystem, and the existing
  `adoptProject` function into its leaf operation.
- Return values, error messages, and observable behavior stay compatible with
  Stage A.
- `WorkspaceProposalReviewResult` stays a public type.
- The internal adoption-port operations are not new package-level APIs.
- The extraction adds no import or re-export cycle. The leaf stays outside the
  existing SCC member sets.

### 24.10 Design First acceptance matrix

Implementation starts only after a maintainer checks every row. PR #643
implementation began on 2026-11-26 **before** this matrix was recorded in Git;
that was a Design First sequence deviation. Independent review accepted the
extraction architecture; explicit maintainer sign-off for every row below is
still required before merge and must be recorded in the pull request and
`DUTY_WATCH.md` — not backdated.

| #   | Maintainer confirms                                                 | Required |
| --- | ------------------------------------------------------------------- | -------- |
| 1   | Section 24 matches code on `d8c5f2c`                                | yes      |
| 2   | Public signatures and CLI error strings stay                        | yes      |
| 3   | `adoptProject` is an internal port, not a public option             | yes      |
| 4   | Apply stays off ADR-0053 and ignores `readyToApply`                 | yes      |
| 5   | Unused `policyPath`, `planFile`, and apply `proposalId` stay unused | yes      |
| 6   | Leaf stays outside SCC sets `[3]` and `[4, 27, 3]`                  | yes      |
| 7   | Characterization tests land before the move                         | yes      |
| 8   | No Neutron, Undo, or quality-exception edits                        | yes      |

### 24.11 Non-goals

P1K.10 and later slices, moving sync or interactive workspace state, Approved
Apply integration, sandbox rule changes, protocol changes, package export
maps, Undo U4, and Desktop Undo U5.
