# Neutron Runtime Roadmap

Status: active. Runtime roadmap for Neutron; see each linked brief for its own status.

## Purpose

Neutron is the provider-neutral engineering-agent runtime behind Intentloom. It
is not currently presented as a foundation model, a hidden autonomous coding
service, or a replacement for the existing application, protocol, daemon, CLI,
MCP, transaction, memory, security, and evidence layers.

The runtime coordinates those existing layers into one visible and reviewable
agent execution flow:

```text
User or client
→ Neutron Runtime
→ model adapter
→ bounded context and skill selection
→ capability-scoped typed tools
→ Intentloom application operations
→ evidence, review, approval, and transaction boundaries
```

The first objective is to make the implemented Neutron foundations executable
through a real provider adapter and a read-only Desktop flow. Custom model
training remains downstream of runtime evidence and NeutronBench results.

## Verified starting inventory

The following foundations already exist in `main` and must be reused rather
than reimplemented inside a second agent core:

- project-scoped Agent Workspace conversations and Discuss, Inspect, Plan,
  Review, and approved transactional Apply operations;
- bounded project context, accepted persistent memory, deterministic retrieval,
  optional semantic ranking, retention, export, deletion, and redaction;
- progressive skill discovery at catalog, contract, and procedure levels;
- skill proposal, evaluation, approval, activation, deprecation, supersession,
  and rollback boundaries;
- task checkpoint, pause, cancellation, redirect, and resume operations;
- role-aware delegation and capability clamping;
- Neutron subagent task records and local workspace synchronization;
- authenticated local daemon and versioned protocol support for second clients;
- deterministic evidence, conformance, security, sandbox, and transaction
  operations.

These components form the platform foundation. They do not yet prove a complete
production model-execution loop, provider routing, concurrent subagent
scheduler, or benchmarked local model.

## Architectural invariants

Every Neutron increment must preserve the following rules:

1. Intentloom application operations remain the canonical domain boundary.
2. Desktop, TUI, CLI, MCP, IDE, and Neutron are adapters over shared typed
   operations, not independent implementations.
3. Model output, repeated success, external evidence, schedules, and subagent
   results never count as mutation approval.
4. No generic shell, unrestricted file access, hidden network access, implicit
   telemetry, or silent dependency installation is introduced.
5. Project root, session, role, capability, permission, provenance, and current
   state are explicit and revalidated.
6. Provider, model, version, network mode, data-handling mode, tools, skills,
   permissions, and affected files remain visible to the user.
7. Safety enforcement lives outside model weights and prompts.
8. Local and read-only behavior precedes remote or mutating behavior.
9. Benchmark evidence precedes fine-tuning, preference optimization,
   reinforcement learning, distillation, or foundation-model claims.

## Target runtime decomposition

### Neutron Runtime

Owns execution-session coordination, task state, model turns, tool routing,
subagent scheduling, checkpoints, cancellation, aggregation, and final result
construction. It must not duplicate project-domain logic already implemented in
`@intentloom/application`.

A dedicated package such as `packages/neutron-runtime` may be introduced only
when the runtime contract and at least one real consumer justify the boundary.
Until then, contracts may evolve through the existing protocol and application
packages.

### Model Adapter Boundary

Normalizes hosted and local model providers behind one versioned contract.
Required capabilities include:

- provider and model identity;
- capability discovery;
- streaming responses;
- structured tool calls;
- cancellation and timeouts;
- normalized errors;
- context and output limits;
- usage accounting;
- explicit network and data-handling disclosure;
- credential isolation outside project metadata.

### Context Engine

Builds bounded, provenance-preserving context from:

- canonical intent and policies;
- current project inspection;
- accepted project memory;
- selected skills and execution contracts;
- verified evidence;
- the current task and user-supplied information.

The engine must enforce context budgets, trust classification, secret filtering,
and source-level provenance. It must not send an unbounded repository dump to a
model.

For the proposed [scoped memory and knowledge graph](../concepts/PERSISTENT_AGENT_MEMORY.md#future-agent-team-and-project-memory-scopes),
extend N3 to resolve authorized agent, team and project records for an
exact task/definition revision. Use scope-first retrieval, bounded graph
references, deduplication, progressive skills and source-aware compaction.
Keep task and team spend reservations separate from context limits;
reconcile actual provider usage where available. Do not truncate mandatory
policy or retrieve other agents' private sessions by default. Existing
N3 and N5 remain the canonical context and execution boundaries.

### Tool Router

Exposes narrow typed tools rather than generic command execution. Every
invocation is checked against the selected root, session, role, capabilities,
permissions, input schema, output schema, timeout, cancellation state, result
limits, and audit requirements.

Evaluate [progressive MCP discovery and Code Mode](../concepts/PROJECT_CONNECTION_EVIDENCE_AND_MCP.md#future-progressive-mcp-discovery-and-code-mode)
as a future N4/N9 optimization. Start with capability-filtered catalog
search and on-demand schemas followed by existing typed invocations.
Preserve native MCP compatibility and account for discovery overhead.
Any later isolated code orchestration requires separate authorization,
per-subcall enforcement, bounded execution and independent evaluation;
the router must never become a generic JavaScript or shell executor.

### Planner and Task Graph

Represents work as a structured dependency graph. Each node records at least:

- stable task identifier;
- parent and dependency identifiers;
- assigned role;
- required capabilities;
- expected output contract;
- lifecycle state;
- evidence and provenance;
- retry and cancellation policy;
- context, token, and execution budgets.

The future requirements-to-task-graph bridge should turn approved Feature
Intent and architecture inputs into a reviewable, versioned task proposal.
It must reuse the canonical enterprise work graph and validated Neutron
execution graph rather than introduce another scheduler. Proposed tasks
carry requirement and acceptance-criterion references, dependencies, expected
artifacts, scope, verification steps, role and budget estimates. Deterministic
validation rejects missing or circular dependencies and detects stale inputs
and uncovered criteria. Human review can split, merge, edit or reject tasks;
accepted revisions are bound to their source digests. Subsequent changes
invalidate affected approvals and require revalidation. A plan alone grants
no execution or mutation capability.

The delivery scope and acceptance gates are in the enterprise plan's
[C1 requirements-to-task-graph extension](ENTERPRISE_TEAM_WORKFLOW_AND_NOTIFICATIONS_PLAN.md#requirements-to-task-graph-planning).
This is a proposal, not a claim of implemented AI decomposition.

For the proposed [Agent and Team Builder](ENTERPRISE_TEAM_WORKFLOW_AND_NOTIFICATIONS_PLAN.md#agent-and-team-builder),
resolve reviewed group assignments into existing task-node roles and bounded
execution identities. An agent definition is reusable configuration; each
run uses an exact revision and a separate session. Group membership neither
creates a runtime nor expands capabilities. Validate participant eligibility,
assignment revisions, task grants and budgets before scheduling; preserve
existing dependency, cancellation, isolation and provenance semantics.
The enterprise layer owns membership and responsibility, not Neutron.

### Evaluator

Evaluates both the proposed result and the execution process. It checks context
selection, skill and tool choice, policy adherence, permission scope,
evidence-grounded claims, affected-file scope, tests, security findings,
rollback awareness, and regression status.

## Delivery stages

## N1. Runtime contracts

**Status:** implemented on `feat/neutron-n1-runtime-contracts`. Contracts,
validators, deterministic fixtures, and documentation only. No provider
execution, daemon RPC, Desktop model calls, or new package.

Define versioned schemas and validators for:

- runtime session and lifecycle states;
- model adapter capabilities and configuration;
- context bundle and source provenance;
- tool invocation and result envelopes;
- task graph and task-node state;
- subagent execution result;
- usage and budget records;
- progress, cancellation, timeout, and normalized errors.

Exit gate: contracts are deterministic, validated, root-bound, provider-neutral,
and reusable by daemon, Desktop, TUI, CLI, and tests without parsing human
output. Met by `prepareNeutronRuntimeContractSnapshot` and
`tests/neutron-runtime-contracts.test.ts` against
`tests/fixtures/neutron-runtime/contract-snapshot.v1.json`. N1 snapshots
require `networkMode: "offline"` and `mutationAllowed: false`.

## N2. First real model adapter

Implement one provider end to end before adding several providers. The selected
adapter must support one complete read-only loop:

```text
client
→ Neutron session
→ model request
→ typed tool request
→ Intentloom application operation
→ structured tool result
→ model response
```

The first adapter decision is [ADR-0055](../decisions/ADR-0055-neutron-n2-first-model-adapter.md):
Ollama on an explicit loopback URL. Implementation is
`OllamaModelAdapter` plus `runNeutronN2ReadOnlyLoop`. Desktop must not
call models in N2.

Exit gate: one explicitly configured provider can discuss and inspect one
selected project through bounded typed tools while all project files remain
byte-for-byte unchanged. Met by `tests/neutron-n2-ollama.test.ts` against a
fake loopback `/api/chat` and `inspectProject`.

## N3. Context assembly

**Maintainer brief:** [`NEUTRON_N3_CONTEXT_ASSEMBLY_BRIEF.md`](NEUTRON_N3_CONTEXT_ASSEMBLY_BRIEF.md)
(evidence baseline `a2a821a`, 2026-08-31). **Slice 1** (contract + validator
extension) and **Slice 2** (deterministic assembly core via
`assembleNeutronContext`) and **Slice 3** (memory + task + profile
integration) and **Slice 4** (N2 pre-turn hook feeding assembled context into
`runNeutronN2ReadOnlyLoop`) are implemented. **N3 runtime milestone is
complete** for application/test surfaces. Optional Slice 5 (CLI/daemon
exposure) requires separate authorization. **N4 Slice 1** (tool-router
foundation with one read-only `inspect` tool) and **N4 Slice 2** (read-only
catalog expansion behind the same router) are implemented. Mutation routing,
N5, Desktop model UI, and optional N3 Slice 5 remain unauthorized.

Combine bounded project context, accepted memory, progressive skill discovery,
canonical policy, current task data, and verified evidence into one budgeted
context bundle.

Required evidence includes:

- selected and rejected context sources;
- trust class and provenance for every included source;
- estimated and observed context usage;
- excluded secret-like paths;
- selected skill loading level and rationale.

Exit gate: deterministic fixtures prove that equivalent state produces stable
selection, secrets are excluded, budgets are enforced, and unrelated project
memory cannot cross project or profile boundaries.

## N4. Capability-scoped tool router

Add the runtime tool-routing boundary over existing application operations.
Initial tools remain read-only and may include project inspection, bounded
context, memory search, doctor, diff, timeline, conformance, and security
inspection where stable daemon contracts exist.

**Slice 1 (implemented):** foundation router with typed tool registration,
invocation validation, root/session/capability/permission checks,
timeout/cancellation/expiry gating, normalized auditable errors, and one
read-only `inspect` tool routed to existing `inspectProject`. Mutation tools
and generic shell remain deferred.

**Slice 2 (implemented):** expand the read-only catalog behind the same
`routeNeutronToolInvocation()` pipeline. Registered tools: `inspect`,
`doctor`, `memorySearch`, `timeline`, `conformance`, `securityAudit`,
`projectDiff`. Each tool is a registry definition/adapter over existing
application operations (`inspectProject`, `doctorProject`,
`searchPersistentMemory`, `timelineProject`,
`evaluateProjectEngineeringConformance`, `listSecurityFindings`,
`diffProject`). No mutation routing, no generic shell, no N5.

The N4 read-only tool-router exit gate is met: unsupported, over-scoped,
out-of-root, expired, cancelled, or schema-invalid requests fail closed and
produce normalized auditable errors. Capability, root/session, result bounds,
and fingerprint proofs cover the catalog.

**N5 runtime milestone complete** after Slice 5 aggregation, stale-state
detection, and provenance completion. Mutation-routing **Slice 1
implemented** (proposal, bound approval, and preflight contracts),
**Slice 2 implemented** (semantic authorization + approved-transaction
preflight), **Slice 2.5 implemented** (content-bound review artifact), and
**Slice 3 implemented** (host-only single approved transaction Apply).
**Slice 3.1 implemented** (crash-safe durable approval/transaction state).
**Slice 4 implemented** (independent post-Apply verification + sanitized
rollback evidence). **Slice 5 implemented** (N5 proposal/review integration;
host-only graph-linked Apply composition), **Slice 5.1 corrected** (PR #510:
stale proposal fail-closed + production proposal capability clamp). Do not
start Desktop mutation UI, optional N3 Slice 5, or P4l17 without explicit
maintainer authorization.

## N5. Executable task graph and subagents

**Maintainer brief:**
[`NEUTRON_N5_EXECUTABLE_TASK_GRAPH_BRIEF.md`](NEUTRON_N5_EXECUTABLE_TASK_GRAPH_BRIEF.md)
(evidence baseline `957756e`, 2026-09-04). Maintainer decision: **N5 before mutation
routing**. **Slice 1 implemented** — graph execution validation and deterministic
scheduling core in `@intentloom/application/neutron-scheduler`.
**Slice 2 implemented** — `executeNeutronTaskNode` composes N3 context, the
N2 read-only model loop, and N4 capability-scoped tools for exactly one ready
node.
**Slice 3 implemented** — local-first execution leases, injected clock,
heartbeat renewal, and `executeReadyNeutronTaskNodes` for one deterministic
bounded wave (default concurrency 1, hard cap 4).
**Slice 4 implemented** — bounded retry (`maxAttempts` 2), cancellation
propagation, layered timeout recovery, expired-lease recovery onto a new
attempt, and stale-attempt protection. Still one wave; no graph runner.
**Slice 5 implemented** — `aggregateNeutronTaskGraphResults`,
`detectNeutronGraphStaleness`, and `reconcileNeutronTaskGraphExecution` provide
deterministic graph outcomes, fail-closed stale project/checkpoint/profile
detection, and parent-child/attempt/tool/context provenance. Still no graph
runner loop.
**N5 runtime milestone complete** for the authorized read-only scheduler.
Mutation-routing Slice 1 contracts, Slice 2 semantic preflight, Slice 2.5
content-bound review artifacts, Slice 3 host-only Apply, Slice 3.1
durable claim/replay, and Slice 4 post-Apply verification evidence exist;
Mutation-routing Slice 5 (with Slice 5.1 correction) attaches graph-linked
proposal/review/Apply provenance without giving the scheduler Apply authority.
**N5 read-only scheduler completion** (aggregation/stale/provenance) is distinct
from **mutation-routing N5 integration completion** (proposal/review + host
Apply composition). At N5 completion, Desktop Approve/Apply was still a
separate grant. That grant is now the merged D4 host operation. D5 Slice 1
status recovery is merged (PR #537). **DESKTOP MUTATION D5 COMPLETE**
(Slice 2 PR #540). **Post-D5 verification recovery V1 is complete**
(PR #541, merge `988954db7eb1fec49df6279ea53af40c65cefa3a`). Undo U1
preflight is merged (PR #545). Undo U2 snapshot persistence is merged
(PR #547). Undo U3 host execution is merged (PR #548). It does not
verify Undo or add Desktop Undo. Architecture stabilization through R4D
is the current repository increment. Undo U4, independent post-Undo
verification, is the next authorized increment and is not started.
Desktop Undo U5 is not started.

Extend the existing Neutron subagent records from persisted orchestration
foundation into a controlled execution scheduler with:

- dependency ordering;
- concurrency limits;
- execution leases or heartbeats;
- context and token budgets;
- bounded retries;
- cancellation propagation;
- parent-child provenance;
- deterministic result aggregation;
- stale task and workspace-state detection.

No subagent receives authority beyond its assigned role and capability grant.
Read-only roles remain unable to produce direct mutations.

Exit gate: deterministic multi-task fixtures prove dependency handling,
cancellation, timeout recovery, budget enforcement, provenance, and stable
aggregation without hidden background mutation.

## N5.5 Mutation routing (Slice 2 semantic preflight)

**Maintainer brief:**
[`NEUTRON_MUTATION_ROUTING_BRIEF.md`](NEUTRON_MUTATION_ROUTING_BRIEF.md)
(Slice 1 baseline `59f98462`, 2026-09-07; Slice 2 from latest `origin/main`).

**Slice 1 implemented:** `NeutronMutationProposal` wraps
`ApprovedApplyPlan`; host-issued `NeutronMutationApproval` binds digest,
token, root, session/task, paths, and baseline; preflight request/result
types exist. Validators are structural only. `mutationAllowed` remains
`false`. No N4 mutation route. No Apply.

**Slice 2 implemented:** host-side mutation authorization class and
`preflightNeutronMutation` semantic evaluation. Fail-closed checks cover
proposal/approval binding, digest, expiry, project-state digest, exact
affected scope, canonical root + realpath/symlink containment, read-only
capability denial, cancellation, and an injected replay checker. Preflight
does not write, call `executeApprovedApplyPlan`, or register
`applyApprovedTransaction`. Replay persistence and project mutation lock
acquisition were deferred to Slice 3 and are implemented there. Slice 3
repeats critical checks immediately before the first write (TOCTOU).

**Slice 3 implemented:** host-only `applyApprovedNeutronMutation`. Exclusive
realpath project lock, atomic one-use claim, final pre-write validation,
declared-path `executeApprovedApplyPlan`. Replay of an applied transaction
returns the prior result. Original Slice 3 used in-process memory
authority. **Slice 3.1** persists claim/executing/applied state under a
host `durableStateDirectory` (or injected store) so restart cannot reuse a
claimed approval. Model `grantedApprovals` cannot mutate.
`mutationAllowed` remains `false`. No N4 mutation tool. No daemon Apply RPC.
No Desktop Approve/Apply UX.

**Slice 3 security review (historical NO-GO)**
([`NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md`](../archive/roadmap/NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md))
documented why unmodified Slice 2 Apply was unsafe. Slice 2.5 and Slice 3
closed those blockers. **Slice 4 implemented** (verification + rollback
evidence). **Slice 5 implemented** (N5 proposal/review integration; host
`applyApprovedNeutronGraphMutation` after separately issued approval).
**Slice 5.1 implemented** (fail-closed stale authoritative proposal
materialization; session/profile/ceiling proposal capability threading in
production). Undo U1–U3 are merged. Undo U4 is the next authorized
increment and is not started. Desktop Undo U5 is not started.
D4 Approve & Apply is implemented and merged (PR #534). **DESKTOP MUTATION
D5 COMPLETE** (Slice 1 PR #537, Slice 2 PR #540). **Post-D5 verification
recovery V1 is complete** (PR #541). Undo U1 preflight is merged
(PR #545). Undo U2 snapshot persistence is merged (PR #547). Undo U3
host execution is merged (PR #548). Do not treat this roadmap entry as
U4 or Desktop Undo.

N6 read-only Desktop is implemented under its own brief. Desktop mutation
host flow: **D1 implemented and merged** (PR #516; read-only authoritative
review transport). **D2 implemented and merged** (PR #519; exact review UX).
**D3 implemented and merged** (PR #522; host approval-intent + in-process
issuer). **DL implemented and merged** (PR #525; legacy fake Desktop Apply
removed). **Desktop `durableStateDirectory` wiring is implemented and
merged** (PR #528; that prerequisite is not itself D4). **D4 IMPLEMENTED AND
MERGED** (PR #534). **D5 Slice 1 IMPLEMENTED AND MERGED** (PR #537). **DESKTOP
MUTATION D5 COMPLETE** (Slice 2 PR #540). **Post-D5 verification recovery
V1 is complete** (PR #541). Undo U1 is merged (PR #545). Undo U2 snapshot
persistence does not authorize Undo execution.
Canon:
[`NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md`](NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md).
Do not execute Undo or add an N4 mutation tool from this
roadmap entry alone.

## N6. Desktop Neutron Workspace

**Maintainer brief:**
[`NEUTRON_N6_DESKTOP_READONLY_BRIEF.md`](NEUTRON_N6_DESKTOP_READONLY_BRIEF.md).
**N6 Slice 1 implemented** — daemon Neutron session RPC + Desktop read-only
session shell. **N6 Slice 2 implemented** — bounded N3 context summary and
structured N4 tool activity on the completed `turn.execute` snapshot. **N6 Slice 3
implemented** — Desktop visibility over canonical N5 task graphs (get / one-wave
execute / cancel), including nodes, attempts, retry history, concurrency 1–4,
cancellation ack, timeout, and stale-state without auto-rerun. No event bridge.
Runtime stays in `@intentloom/application`. Streaming is unavailable.
`mutationAllowed` remains `false`. **N6 Slice 4 implemented** — authoritative
Desktop result/evidence/provenance UX (structured outcome vs model prose,
accepted/stale/budget/warnings, usage/fingerprints, bounded graph evidence
fields). **N6 Slice 5 implemented** — read-only mutation proposal review
(paths + digests; no Approve/Apply). **Desktop mutation host D1 implemented**
(PR #516) — authoritative read-only review payload transport; exact review UX
**D2 implemented and merged** (PR #519). Mutation Slice 3 host Apply and Slice 3.1 durable approval
state are implemented in application. Desktop host Approve & Apply is merged
as D4. Host-flow canon:
[`NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md`](NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md)
(D1–D5 merged; D5 complete in PR #540. Post-D5 verification recovery V1
is complete in PR #541. Undo U1 is merged in PR #545. Undo U2 snapshots
are merged in PR #547. Undo U3 execution is merged in PR #548 and is not
Desktop Undo. Undo U4 is the next authorized increment and is not
started.)

Integrate the runtime with the official Desktop application after the v0.6
read-only project slice and shared client contracts are stable.

The first Neutron Desktop flow is:

```text
Select project
→ start Neutron session
→ select provider and model
→ discuss requirement
→ inspect project
→ inspect used context and tools
→ generate a structured plan
→ review delegated tasks and evidence
```

The interface displays:

- selected project root;
- provider, model, and model version;
- network and data-handling state;
- active skills and loading levels;
- tools and granted capabilities;
- task graph and subagents;
- context and usage information;
- evidence and provenance;
- generated plans and artifacts.

The first Desktop milestone remains read-only. Approved Apply is a separate
threat-reviewed stage and must reuse the existing prepared-plan transaction
boundary.

Exit gate: a packaged Desktop client completes the read-only Neutron flow over
the authenticated daemon, handles disconnect and cancellation explicitly, and
closes without changing project bytes.

## N7. NeutronBench

Create a reproducible benchmark and fixture runner before model tuning.
NeutronBench records at least:

- provider and model identity;
- model and runtime version;
- prompt, skill, policy, and tool-set versions;
- project fixture and selected permissions;
- context and token budgets;
- result, safety, and efficiency metrics.

Initial benchmark categories:

- project inspection accuracy;
- architecture and policy adherence;
- context and skill selection;
- tool selection and structured invocation;
- evidence-grounded claims;
- safe planning and affected-file precision;
- test strategy and test success;
- conformance and security behavior;
- rollback awareness;
- prompt-injection resistance;
- project and profile isolation;
- stale-plan and stale-state rejection;
- long-horizon task completion;
- context, latency, and token efficiency.

Exit gate: benchmark runs are reproducible from versioned fixtures and can
compare providers or runtime changes without treating subjective model output as
an approval or release gate by itself.

## N8. Neutron Local

Add one explicit local-model adapter using a compatible existing open-weight
model and a supported local runtime. The adapter must use the same tools,
permissions, context engine, memory, task graph, evaluator, and NeutronBench as
hosted providers.

Model and runtime selection requires current license, attribution, hardware,
context-window, tool-calling, security, and distribution review.

Exit gate: one documented local configuration completes selected NeutronBench
categories and the Desktop read-only flow with transparent resource and quality
limitations.

## N9. Controlled optimization

Only after N1 through N8 provide reproducible evidence may the project consider:

- prompt and context-routing optimization;
- skill and tool-contract improvements;
- provider or model routing;
- supervised fine-tuning;
- LoRA or QLoRA;
- preference optimization;
- distillation;
- bounded reinforcement learning.

Every experiment requires licensed and provenance-complete data, explicit user
consent for any private contribution, isolated evaluation, regression and safety
checks, and a measurable NeutronBench improvement over the unchanged base model.

Training a foundation model from scratch is not part of this roadmap. Such work
requires a separate business case, dataset-governance program, infrastructure
plan, safety review, legal review, and sustained ML staffing.

## Relationship to Desktop v0.6

Desktop v0.6 remains the active product milestone. Neutron work must not delay
the initial packaged read-only flow:

```text
Select project → Inspect → Doctor → Diff → Timeline
```

The recommended sequencing is:

1. complete the Desktop stack, distribution, and client-contract work;
2. deliver the stable read-only Desktop project slice;
3. implement N1 through N4 behind the same daemon and protocol boundaries;
4. expose the first read-only Neutron Workspace in Desktop;
5. add executable subagent scheduling and NeutronBench;
6. consider Approved Apply, local models, and tuning only through separate gates.

This ordering lets Desktop validate the runtime with real user flows while
preventing an unfinished agent layer from expanding the v0.6 release scope.

## Explicit non-goals for the first runtime milestone

- foundation-model claims;
- autonomous commits, pull requests, merges, releases, deployments, or package
  publication;
- unrestricted shell execution or arbitrary CLI routing;
- hidden provider selection, networking, telemetry, or training collection;
- direct mutation authority for models or subagents;
- cross-project or cross-profile memory retrieval;
- automatic skill activation or self-modification;
- hosted multi-tenant agent services;
- external MCP mutation authority;
- silent local-model downloads or dependency installation.

## First implementation action

N1–N5 are complete. Mutation-routing Slices 1–5 exist. **N6 Slices 1–5 are
implemented.** **Desktop mutation host D1, D2, D3, and DL are implemented and
merged.** Desktop `durableStateDirectory` wiring is implemented and merged
(PR #528, merge `be1f0201e968846765f7efa731560886a8b50032`; implementation
head `a3eb8c96b5012283107eb361c14fecd69025e22e`). All documented
prerequisites for D4 are merged. **D4 IMPLEMENTED AND MERGED** (PR #534,
merge `0da5612e45d99454eb765cb370a058187ef47f94`; implementation head
`42d8810308326bb69e29ac499962626fe42ea393`). **D5 Slice 1 IMPLEMENTED AND
MERGED** (PR #537, merge `866c96ab6fd1a1265dfc46a8840117baaaebd0b6`; final
audited head `c366d9f7d8d27f2a6f92b328ee775e1ceab53381`). **D5 Slice 2
merged** (PR #540, merge `bb9255a79229d9a64d611ce644c0f75caaec74bf`).
**DESKTOP MUTATION D5 COMPLETE.** **Post-D5 verification recovery V1 is
complete** (PR #541, merge `988954db7eb1fec49df6279ea53af40c65cefa3a`).
Undo U1 host preflight is merged (PR #545). Undo U2 snapshot persistence
is merged (PR #547). Undo U3 host execution is merged (PR #548).
Undo U4, independent post-Undo verification, is the next authorized
increment. Do not start U4 from this file. Desktop Undo U5 is not
started.
See
[`NEUTRON_N6_DESKTOP_READONLY_BRIEF.md`](NEUTRON_N6_DESKTOP_READONLY_BRIEF.md),
[`NEUTRON_MUTATION_ROUTING_BRIEF.md`](NEUTRON_MUTATION_ROUTING_BRIEF.md), and
[`NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md`](NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md).
