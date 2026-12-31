# Skill Mutation Plan Integrity

Status: **approved** by Owner merge of
[PR #816](https://github.com/vitala89/Intentloom/pull/816) on
`93cd651797a6c928a7db6c586fca6767d85573eb`. Implementation evidence
is in section 14. This document still does not start P4.C4.8. A green
CI result is not merge approval.

Baseline: `main` at `42a6f5341301343c9932e0e3e64d6dad3c86686a`
(PR #815, P4.C4.7). Verify Main on that SHA succeeded for Ubuntu
Node 22, Documentation, Desktop Rust, and CodeQL. Automatic
Compatibility did not start and is not treated as passed.

The Project Owner confirmed these design choices on 2026-12-31:

- Keep the existing SHA-256 payload for backward compatibility.
- Application owns checksum verification and action-to-`targetState`
  consistency. Both checks run before any mutation or filesystem write.
- Protocol rejects unknown `SkillProposalState` values and does not
  gain a cryptographic dependency.
- Mutation-log atomicity stays a documented residual for a later
  transaction design.

## 1. Problem, scope, and non-goals

`prepareSkillMutationPlan` already writes a SHA-256 checksum.
`applySkillMutationPlan` validates plan shape, then mutates proposal
state, then writes `.aif/memory/mutations/<planId>.json`. Apply does
not recompute the checksum. Protocol accepts any non-empty
`checksum` and any non-empty `targetState`. Characterization tests
currently lock that behavior, including CLI apply of a plan whose
checksum is the literal `"tampered"`.

P1H.3 recorded those gaps as extraction residuals and required a
separate approved design before fixing them. This is that design.

Goals:

- Verify plan integrity before any Application state mutation or
  filesystem write.
- Keep deterministic checksum generation and add matching
  verification.
- Require action-to-`targetState` consistency.
- Keep plans produced by the current prepare path applicable.
- Keep checksum integrity distinct from authentication and from
  human approval.
- Keep Application ownership and the existing authorization gates.
- Define negative tests for tampered plans and rejected operations
  with zero Application side effects.

Non-goals:

- Production implementation in this pull request.
- P4.C4.8 or any remaining CLI decomposition family.
- HMAC, signatures, or a new approval protocol.
- Changing Approved Apply `planDigest` or Neutron digest checks.
- Mutation-log write atomicity after a successful proposal update.
- A `schemaVersion` bump, a new package, or a protocol crypto import.
- Desktop, daemon, MCP, Undo U4, or Desktop Undo U5.

Accessibility does not apply. This change has no user-interface
surface.

## 2. Current architecture

Consulted canon:

- `docs/governance/DESIGN_FIRST_POLICY.md`
- `docs/governance/ENGINEERING_PRINCIPLES.md`
- `docs/governance/CODE_QUALITY_STANDARDS.md`
- `docs/governance/DOMAIN_MODELING.md`
- `docs/architecture/ARCHITECTURE.md`
- `docs/designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md`
- `docs/architecture/packages-stabilization/skill-catalog-proposals.md`

Owners today:

| Concern                     | Owner                                                |
| --------------------------- | ---------------------------------------------------- |
| Plan shape                  | `@intentloom/protocol` `validateSkillMutationPlan`   |
| Checksum generation         | `@intentloom/application` `prepareSkillMutationPlan` |
| Proposal mutation and gates | `@intentloom/application` `skill-mutation.ts`        |
| CLI file read and stdout    | `packages/cli` proposal plan and apply commands      |

`packages/application/src/skills/skill-mutation.ts` is 197 physical
lines. `packages/protocol/src/skill/skill-proposal.ts` is 195
physical lines. Protocol has no `node:crypto` import.

Verified current apply path:

1. CLI `proposal apply` reads the plan file under the supplied root.
2. `applySkillMutationPlan` calls `validateSkillMutationPlan`.
3. Action `rollback` calls `rollbackSkill`. Every other action calls
   `updateSkillProposalState` with `mutationPlan.targetState`.
4. Apply then writes the mutation log.

`updateSkillProposalState` still requires non-empty
`approvalEvidence` for `approved` and `active`, and unless
`bypassEvaluationGate` is set it also requires a passing latest
evaluation. Rollback skips that evaluation gate. Those gates stay.

Editable source: [`current-apply-sequence.mmd`](current-apply-sequence.mmd).

```mermaid
sequenceDiagram
  participant CLI as proposal apply
  participant Apply as applySkillMutationPlan
  participant Protocol as validateSkillMutationPlan
  participant Mutate as updateSkillProposalState or rollbackSkill
  participant FS as FileSystem
  CLI->>FS: read plan file
  CLI->>Apply: parsed plan
  Apply->>Protocol: shape validation
  Protocol-->>Apply: checksum any non-empty string
  Note over Apply: checksum is not recomputed
  Note over Apply: action and targetState may disagree
  Apply->>Mutate: mutate using action or targetState
  Mutate->>FS: read proposal and evaluations
  Note over Mutate: approval and evaluation gates run before any proposal write
  Mutate->>FS: write proposal JSON
  Apply->>FS: write mutation log
```

Current checksum payload, generated only in Application:

```text
${planId}:${action}:${proposalId}:${targetState}:${approvalEvidence ?? ""}
```

SHA-256 hex of that UTF-8 string is `checksum`. `schemaVersion` and
`createdAt` are outside the payload.

## 3. Proposed architecture

Keep schema version `"1"`. Keep the current checksum payload and
algorithm so a plan already produced by `prepareSkillMutationPlan`
still verifies.

Protocol:

- After `targetState` is a non-empty string, reject any value that is
  not a `SkillProposalState`.
- Use the same membership set as `validateSkillProposal`:
  `proposed`, `under-review`, `approved`, `rejected`, `active`,
  `deprecated`, `archived`, `superseded`, `rolled-back`.
- Recommended error: `invalid targetState: ${targetState}` with code
  `-32602`.
- Continue to require a non-empty `checksum` string.
- Do not import `node:crypto` or recompute the digest.

Application `applySkillMutationPlan`, after protocol validation and
before `getSkillProposal`, `rollbackSkill`,
`updateSkillProposalState`, `mkdir`, or any write:

1. Recompute the SHA-256 hex digest from the validated plan fields
   by calling the same checksum function that prepare uses.
2. Reject a mismatch. Recommended error:
   `skill mutation plan checksum mismatch`. Changing
   `approvalEvidence` without updating `checksum` is a covered-field
   edit and must fail this check.
3. Require the action map: `approve` to `approved`, `activate` to
   `active`, `deprecate` to `deprecated`, and `rollback` to
   `rolled-back`.
4. Reject any other pair. Recommended error:
   `skill mutation plan action ${action} does not match targetState ${targetState}`.
5. Only then run the existing mutation functions and their gates.
   Those gates still execute before any proposal write.

Prepare and apply must share one Application checksum function, for
example `computeSkillMutationPlanChecksum` in
`skill-mutation-checksum.ts`. Prepare calls it to fill `checksum`.
Apply calls it to recompute and compare. Neither path may inline a
second payload or digest implementation. Prepare does not write.

CLI keeps reading the plan file, then calling Application. CLI does
not grow a second checksum implementation.

Keep the shared function out of `packages/application/src/index.ts`
unless a later consumer requires a public export. Do not grow that
barrel for this change.

Editable sources:
[`proposed-apply-sequence.mmd`](proposed-apply-sequence.mmd) and
[`trust-boundaries.mmd`](trust-boundaries.mmd).

```mermaid
sequenceDiagram
  participant CLI as proposal apply
  participant Apply as applySkillMutationPlan
  participant Protocol as validateSkillMutationPlan
  participant Integrity as Application integrity gate
  participant Mutate as updateSkillProposalState or rollbackSkill
  participant FS as FileSystem
  CLI->>FS: read plan file
  CLI->>Apply: parsed plan
  Apply->>Protocol: shape and SkillProposalState membership
  alt unknown targetState or other shape failure
    Protocol-->>Apply: ProtocolValidationError
    Apply-->>CLI: reject, zero writes and no directory create
  else shape accepted
    Apply->>Integrity: shared checksum function, then compare
    Integrity->>Integrity: require action to targetState map
    alt checksum mismatch or action mismatch
      Integrity-->>CLI: reject, zero writes and no directory create
    else integrity holds
      Apply->>Mutate: existing approval and evaluation gates
      Mutate->>FS: read proposal and evaluations
      alt gate fails
        Mutate-->>CLI: reject, proposal unchanged, no writes
      else gate passes
        Mutate->>FS: write proposal JSON
        Apply->>FS: write mutation log
      end
    end
  end
```

```mermaid
flowchart TB
  operator["Human operator"]
  cli["CLI proposal plan and apply"]
  application["Application mutation owner"]
  protocol["Protocol shape validation"]
  checksum["Shared SHA-256 checksum function"]
  gates["approvalEvidence and evaluation gates"]
  store[".aif/memory proposal and mutation files"]
  operator -->|"prepare plan, review, apply"| cli
  cli -->|"CLI to Application"| application
  application -->|"Application to Protocol"| protocol
  protocol -->|"legal fields only, no crypto"| application
  application --> checksum
  checksum -->|"integrity, not authentication"| gates
  gates -->|"gates run before proposal write"| store
  attacker["Caller who can edit a plan file"] -.->|"tamper fields or checksum"| cli
```

Dependency direction stays: CLI → Application → Protocol. Desktop
still must not import Application. Protocol still must not import
Application or Node crypto.

## 4. Checksum integrity, authentication, and approval

The checksum detects accidental or casual edits to the covered
fields. Anyone who can edit a plan file can also recompute the same
SHA-256 digest. The digest is not a MAC, not a signature, and not
proof of who prepared the plan.

Human approval remains `approvalEvidence` plus the evaluation gate
on approve and activate. A matching checksum does not replace those
gates. Those gates still run before any proposal write.

`approvalEvidence` is a covered checksum field. If a caller changes
`approvalEvidence` and leaves `checksum` unchanged, apply must fail
integrity verification before the gates run. Replay prevention is
out of scope: an intact previously prepared plan can still be
applied later if its covered fields and checksum remain unchanged
and the existing gates pass.

Uncovered fields: `schemaVersion` and `createdAt`. Changing only
those fields does not fail the current checksum. Protocol still
requires `schemaVersion` `"1"` and a non-empty `createdAt`.

Delimiter ambiguity: the payload joins fields with `:`.
`planId`, `proposalId`, and `approvalEvidence` may contain `:`.
`action` and, after protocol membership, `targetState` do not.
Because `targetState` sits between `proposalId` and
`approvalEvidence`, a colon that moves only from evidence into
`proposalId` does not collide. A real collision keeps a legal
`targetState` token in place and shifts surrounding text across
that token.

Verified colliding pair, with the other covered fields held at
`planId` `plan-1`, `action` `deprecate`, and `targetState`
`deprecated`:

- `proposalId` `alpha`, `approvalEvidence` `x:deprecated:y`
- `proposalId` `alpha:deprecated:x`, `approvalEvidence` `y`

Both produce
`plan-1:deprecate:alpha:deprecated:x:deprecated:y`.
`planId` can collide the same way:
`plan-skill:deprecate:alpha` with `proposalId` `beta` versus
`plan-skill` with `proposalId` `alpha:deprecate:beta`.

Verification rebuilds the payload from the validated fields of the
plan under test. It does not parse a digest back into fields. The
residual is that two different legal tuples can share one digest.
This design keeps that residual because changing the encoding would
invalidate existing prepared plans. A later schema version may adopt
an unambiguous encoding if the Owner asks.

## 5. Compatibility and migration

No stored-plan migration is required.

- Plans produced by current `prepareSkillMutationPlan` keep the same
  checksum and remain applicable when the covered fields are
  unchanged.
- Hand-edited plans, fixture plans with dummy checksums such as
  `"abc"` or `"not-recomputed"`, and plans whose checksum is
  `"tampered"` become inapplicable. That is the intended behavior
  change.
- Mutation logs already written under `.aif/memory/mutations/` are
  historical records. Apply does not re-read them as authority.
- `schemaVersion` stays `"1"`. Tightening `targetState` membership
  rejects values that prepare never emitted.
- Characterization tests that currently expect tampered apply
  success must be rewritten in the implementation PR. They are not
  rewritten here.

Operators who still hold an unused prepared plan file can apply it
if the checksum still matches. They re-prepare only when they edit
covered fields.

## 6. Threat model

Assets: skill proposal state under `.aif/memory/proposals/`, mutation
logs, and the human approval and evaluation gates.

Trust boundary: a local caller who can read or replace a plan file
and invoke `applySkillMutationPlan` or `proposal apply`. The
repository does not treat a plan file as authenticated.

Threats in scope:

| ID  | Threat                                                             | Current result                        | Proposed result                                            |
| --- | ------------------------------------------------------------------ | ------------------------------------- | ---------------------------------------------------------- |
| T1  | Replace `checksum` with another non-empty string                   | Apply succeeds                        | Reject before writes                                       |
| T2  | Change `targetState` or `action` and leave the old checksum        | Apply can mutate to the new target    | Reject on checksum or action mismatch                      |
| T3  | Pair `approve` with `deprecated` and recompute a matching checksum | Apply deprecates                      | Reject on action mismatch even if the digest matches       |
| T4  | Supply `targetState` `not-a-state`                                 | Protocol accepts the string           | Protocol rejects                                           |
| T5  | Change plan `approvalEvidence` and leave `checksum` unchanged      | Apply can use the new evidence string | Integrity fails before gates or writes                     |
| T6  | Treat a matching checksum as approval                              | Gates run before the proposal write   | Gates still run before the proposal write, after integrity |

Out of scope residuals:

- Mutation-log write failure after the proposal file is already
  updated.
- Checksum delimiter ambiguity and uncovered `createdAt`.
- Replay of an intact previously prepared plan whose covered fields
  and checksum are unchanged.
- Direct `updateSkillProposalState` and `rollbackSkill` callers that
  do not go through a mutation plan.
- Generic Approved Apply `planDigest` remaining any non-empty string.

`aif-security-review` for this design: the material findings are
T1–T5. Mitigation is fail-closed integrity in Application plus
protocol state membership. Residual risk is that a local writer can
forge a new consistent plan, and that an intact prepared plan can be
replayed; human gates and filesystem permissions remain the
authorization controls.

## 7. Acceptance criteria

| ID         | Criterion                                                                                                                                                                                                            |
| ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SMPI-AC-01 | Apply recomputes the current SHA-256 payload through the shared checksum function and rejects a mismatch before any proposal write, mutation-log write, or mutations-directory create.                               |
| SMPI-AC-02 | Apply rejects an action/`targetState` pair that is not the prepare map, even when the checksum matches the tampered fields.                                                                                          |
| SMPI-AC-03 | Protocol rejects a `targetState` that is not a `SkillProposalState` and still has no cryptographic dependency.                                                                                                       |
| SMPI-AC-04 | A plan produced by current prepare, with unchanged covered fields, still applies when the existing approval and evaluation gates pass.                                                                               |
| SMPI-AC-05 | Approve and activate still require non-empty `approvalEvidence` and, unless bypassed, a passing latest evaluation. Those gates run before any proposal write. Checksum success does not skip them.                   |
| SMPI-AC-06 | Negative tests cover tampered checksum, changed `approvalEvidence` with a stale checksum, action/state mismatch, and unknown `targetState`. Each rejected plan asserts zero file writes and zero directory creation. |
| SMPI-AC-07 | Prepare remains read-only, keeps the current checksum payload, and uses the same checksum function as apply.                                                                                                         |
| SMPI-AC-08 | This design PR contains no production implementation. Implementation waits for independent review and Owner approval.                                                                                                |

## 8. Test strategy

Design First forbids new feature tests in this pull request. The
implementation PR characterizes current insecure apply behavior
first, then changes the assertions.

Existing baseline, observed in repository tests and P4.C4.7 notes,
not re-run as a new measurement in this design session:

- `tests/skill-mutation.characterization.test.ts` expects apply of
  `checksum: "not-recomputed"` and `approve` with
  `targetState: "deprecated"` to write proposal and mutation log.
- `tests/cli-proposal-failure.characterization.test.ts` expects
  `proposal apply` of checksum `"tampered"` to exit 0, and a missing
  checksum to fail with `checksum must be a non-empty string`.
- `tests/protocol-skill-mutation-procedural.characterization.test.ts`
  expects `targetState: "not-a-state"` to be accepted.

Implementation tests, after approval:

- Protocol: unknown `targetState` throws `-32602`; legal states still
  pass; checksum remains a non-empty string check only.
- Application: prepared plans still apply; tampered checksum, altered
  `proposalId`/`action`/`targetState`/`approvalEvidence`/`id`, and
  action/state mismatch reject with no writes and no directory
  creation. Changing `approvalEvidence` without updating `checksum`
  is included in that set.
- Gates: matching checksum with missing evidence or failed evaluation
  still blocks approve/activate before any proposal write and leaves
  proposal state unchanged.
- CLI: tampered plan apply exits non-zero and does not change
  proposal state. Missing checksum keeps the current protocol error.
- Compatibility: prepare checksum fixture remains
  `planId:action:proposalId:targetState:evidence`. Prepare and apply
  tests must call or observe the shared checksum function, not two
  copied digest implementations.
- Replay of an intact prepared plan is not a required rejection.

Do not use snapshots as the only evidence for these security cases.
Keep filesystem writes and `mkdir` calls observable through the
existing memory `FileSystem`. A rejected plan must not create
`.aif/memory/mutations/`.

Validation commands for the later implementation: focused Vitest
files above, then `pnpm verify`. This design PR runs documentation
and format checks only.

## 9. Implementation slices

After design approval, keep implementation in a separate pull
request. Suggested slices, independently reviewable if the Owner
wants more than one PR:

1. Protocol `targetState` membership and characterization updates
   for unknown states.
2. Shared Application checksum function used by prepare and apply,
   the integrity gate, and Application negative tests that assert
   zero writes and zero directory creation.
3. CLI characterization updates for tampered apply, plus remaining
   gate and compatibility tests.

Do not mix this work with P4.C4.8.

RACI: AI Coding Agent prepares the later implementation. Independent
Reviewer inspects design, then code and tests. Project Owner
approves the design, merges, and decides whether implementation
starts. Security Specialist review is this threat model plus later
implementation review.

Effort, separate numbers, medium confidence: human review 1–2 hours;
agent implementation 0.5–1 day; calendar wait is review and Owner
approval. T-shirt size S for implementation after this design.

## 10. Rollback

This design PR rolls back by closing or reverting the documentation
commit. No runtime behavior changes.

The later implementation rolls back by reverting that implementation
commit. Schema version stays `"1"`, so rollback restores the current
permissive apply path. Prepared plan files remain readable. No data
migration needs undoing. Mutation logs written after a successful
apply stay historical files.

## 11. Alternatives considered

**Expand the checksum payload to `schemaVersion` and `createdAt`.**
Rejected for this change. It would invalidate already prepared
plans. Record the uncovered fields instead.

**Canonical JSON or length-prefixed encoding.** Stronger against
delimiter ambiguity. Rejected here because it breaks the current
payload. Revisit only with a schema version bump.

**HMAC or signatures.** Would add authentication. Rejected. The
Owner asked to keep checksum integrity distinct from authentication,
and the repository has no plan-signing key lifecycle.

**Verify the checksum inside protocol.** Rejected. Protocol must
stay free of a cryptographic dependency. Application already owns
generation.

**Leave protocol `targetState` as any non-empty string.** Rejected.
Unknown states should fail closed at the contract boundary.

**Fix mutation-log atomicity in the same change.** Rejected. That is
a transaction residual, not an integrity-check residual.

**Defer the fix.** Rejected. Characterization currently proves a
tampered plan can deprecate a proposal.

## 12. SWOT and RAID

Strengths: prepare already emits a deterministic digest; Application
already owns mutation; protocol already owns shape checks.

Weaknesses: apply ignores that digest; action and `targetState` can
disagree; delimiter joining is ambiguous.

Opportunities: close a P1H.3 residual without a schema bump; make
later transaction work start from a fail-closed apply path.

Threats: reviewers may mistake checksum success for approval;
implementation may skip rewriting characterization tests that
currently lock the insecure path.

```text
Risk: Implementation rewrites production apply without rewriting tests that expect tampered success.
Cause: Characterization currently locks the residual.
Potential impact: CI stays green while the security fix is incomplete, or tests are weakened later.
Likelihood: medium
Severity: high
Mitigation: SMPI-AC-06 and slice 3 require those tests to change with the behavior.
Contingency: Independent review rejects an implementation PR that leaves the old assertions.
Responsible: Independent Reviewer
Trigger: Implementation PR opened
Status: open
```

```text
Risk: A matching checksum is treated as human approval.
Cause: Integrity and authorization are easy to conflate.
Potential impact: Approve or activate without evidence or evaluation.
Likelihood: low
Severity: high
Mitigation: Keep existing gates after the integrity check; SMPI-AC-05.
Contingency: Fail the implementation review if gates move or disappear.
Responsible: Project Owner
Trigger: Implementation design deviation
Status: open
```

Assumption: local operators who hold unused prepared plans expect
those files to keep working when the covered fields are unchanged.

Issue: current apply accepts checksum `"tampered"`. Documented, not
fixed in this PR.

Dependency: Owner approval of this design before any production
edit. P4.C4.8 stays unstarted.

## 13. Decision requested

1. Approve this integrity design and the four confirmed choices in
   the header.
2. Approve keeping schema version `"1"` and the current checksum
   payload, including the documented uncovered fields and delimiter
   residual.
3. Approve a later implementation PR, or slices, that rewrites the
   characterization tests named in section 8.
4. Confirm that mutation-log atomicity, HMAC, Approved Apply
   `planDigest`, and P4.C4.8 stay out of scope.

This document does not approve itself. Implementation waits for
independent review and explicit Project Owner approval. Do not
merge from the preparing agent.

## 14. Implementation evidence

The design merged as
[PR #816](https://github.com/vitala89/Intentloom/pull/816) on
`93cd651797a6c928a7db6c586fca6767d85573eb`. Implementation starts
from that SHA. Verify Main on that SHA succeeded for Ubuntu Node 22
([53007196149](https://github.com/vitala89/Intentloom/actions/runs/53007196149)),
Documentation
([53007196092](https://github.com/vitala89/Intentloom/actions/runs/53007196092)),
and CodeQL
([53007196140](https://github.com/vitala89/Intentloom/actions/runs/53007196140)).
Desktop Rust and Governance run on pull requests. The design merge
was documentation only, so Desktop Rust did not run on that commit.
Automatic Compatibility did not start and is not treated as passed.

| Concern                | Implementation                                                                                                                                                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Protocol `targetState` | `validateSkillMutationPlan` rejects values outside the `SkillProposalState` set with `invalid targetState: ${targetState}` and `-32602`. Protocol still has no `node:crypto` import.                                     |
| Shared checksum        | `computeSkillMutationPlanChecksum` in `skill-mutation-checksum.ts` is the only digest implementation. Prepare fills `checksum`. Apply recomputes and compares. The function is not exported from the Application barrel. |
| Integrity gate         | After protocol validation and before proposal read, mutation, `mkdir`, or write, apply rejects a checksum mismatch, then rejects an action/`targetState` pair that is not the prepare map.                               |
| Compatibility          | Schema version stays `"1"`. The payload stays `planId:action:proposalId:targetState:approvalEvidence`. A prepared plan with unchanged covered fields still applies when the existing gates pass.                         |
| Gates                  | Approve and activate still require non-empty `approvalEvidence` and, unless bypassed on the direct state update path, a passing latest evaluation. Those gates still run after integrity and before any proposal write.  |

Characterization tests that previously accepted checksum
`"not-recomputed"` or `"tampered"`, and Protocol acceptance of
`not-a-state`, now expect rejection. Negative tests assert zero file
writes and zero directory creation. A legacy prepared-plan fixture
records an independently computed checksum. A valid-checksum approve
or activate plan is also rejected when the latest evaluation is failed
or unsafe, with unchanged proposal state.

SMPI-AC-01 through SMPI-AC-07 hold on this implementation branch.
SMPI-AC-08 applied to the design pull request.

Residuals stay as designed: checksum delimiter ambiguity, uncovered
`schemaVersion` and `createdAt`, replay of an intact prepared plan,
mutation-log write atomicity, direct `updateSkillProposalState` and
`rollbackSkill` callers, and generic Approved Apply `planDigest`.
P4.C4.8 is not started.

Local validation after the implementation: `pnpm verify` passed:
550 files, 4269 tests, 3 skipped. `pnpm docs:build` passed.
After the evaluation-gate regression test, `pnpm verify` passed:
550 files, 4270 tests, 3 skipped.
