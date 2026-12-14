# AI Infrastructure Assurance

Status: proposed roadmap supplement; documentation only. No implementation,
new dependency, release, network access, permission, or change to P2–P6
sequencing is authorized by this document. The Project Owner decides priorities
and approves each subsequent Design First specification.

## Purpose and baseline

Make AI capabilities safely reusable across engineering workflows and clients,
including Desktop, CLI, TUI, SDK, MCP, IDE integrations and external products.
AI is optional; deterministic operations remain available without a model.

Evidence baseline: main at `9e007d6c8f59bcf5ff138d182b8a92676cc24231`, 2026-12-14.
The [project state](../../PROJECT_STATE.md) records P1 complete and P2 B2 in
review. Preserve the active protocol stabilization plan. The following
documents retain ownership of their existing milestones:

- [Neutron runtime](NEUTRON_RUNTIME_ROADMAP.md) and
  [local AI capabilities](LOCAL_AI_RUNTIME_CAPABILITY_PLATFORM.md): provider
  contracts, bounded context, typed tools, task graphs, and future providers.
- [Agentic harness](AGENTIC_HARNESS_PLAN.md) and
  [ADR-0052](../decisions/ADR-0052-agentic-evaluation-and-execution-harness.md):
  scenario execution, evidence, scoring, adoption and isolation.
- [Memory and security](MEMORY_AND_SECURITY_ROADMAP.md) and
  [ADR-0025](../decisions/ADR-0025-semantic-memory-retrieval.md): deterministic
  local retrieval, accepted memory, optional semantic providers.
- [ADR-0054](../decisions/ADR-0054-model-adapter-boundary-and-provider-contract.md):
  provider-neutral model boundary.
- [Threat model](../security/THREAT_MODEL.md) and
  [H9 audit](../releases/H9_HARNESS_HARDENING_AUDIT.md): existing controls and
  historical evidence; neither is a blanket production-security certification.

Targeted source inspection confirms the Ollama adapter, Neutron context
projection, harness adoption gate and in-memory state store exist. The H9 audit
records deterministic evidence at its historical baseline. Real-provider
coverage, operating-system isolation, comprehensive hybrid retrieval, persistent
execution recovery and end-to-end authorization require current verification.
LangGraph is a reference pattern, not an accepted runtime dependency. LangChain
integration is not established by this inspection. No runtime tests were run
during this planning pass.

## Proposed architecture and invariants

Current bounded flow: clients use shared application operations; Neutron
assembles context and routes typed requests through its model adapter and tool
boundaries. Approved writes use the existing host approval and transaction
flow. The harness evaluates evidence and does not confer authority.

Target logical view (not a package layout):

```mermaid
flowchart TD
    C["Desktop / CLI / TUI / SDK / MCP / IDE"] --> A["Application operations"]
    A --> N["Neutron runtime"]
    N --> P["Policy and capability checks"]
    P --> R["Bounded context / retrieval / memory"]
    P --> M["Model adapter boundary"]
    P --> T["Typed tools / executor adapters"]
    P --> I["Optional orchestration adapters"]
    T --> H["Host approval / transaction"]
    R --> N
    M --> N
    I --> N
    N -. evidence .-> E["Harness / evals / local traces"]
    P -. decisions .-> E
    H -. outcomes .-> E
```

Arrows describe interactions, not import direction. Preserve canonical
[architecture](../architecture/ARCHITECTURE.md) and
[domain language](../governance/DOMAIN_MODELING.md). No new package, duplicate
runner, scoring engine, or RAG authority is implied.

- Model outputs, external graphs, retrieved text, tool results and imported
  memory are untrusted data. A model cannot grant access or approve a mutation.
- Host-side checks precede retrieval, disclosure, tool execution, delegation
  and mutation. Enforce least privilege, project identity, explicit data scope,
  bounded budgets and deny-by-default network policy.
- Credentials are resolved outside prompts and project metadata. Redact
  sensitive content before indexing, logging or sending it to a provider.
  Local-only mode must never fall back to a hosted model.
- Human approval binds the actual operation, resource, digest, scope and
  expiration. Revalidate at execution time; rollback or report incomplete
  recovery. External frameworks cannot bypass that boundary.
- A policy evaluator is not an OS sandbox. Before enabling untrusted executable
  agents, demonstrate isolation of filesystem, process, credentials and network
  using a separately approved executor and platform-specific evidence.
- Parallel agents receive bounded delegated capabilities, never the parent's
  unrestricted privileges. Use conflict detection, cancellation, idempotency,
  explicit handoffs and independent review for high-risk changes.
- Local traces are opt-in where appropriate, bounded, redacted, project-scoped
  and subject to retention and deletion. No silent external telemetry.

## Reuse and integration choices

| Capability    | Proposed approach                                                                                                    |
| ------------- | -------------------------------------------------------------------------------------------------------------------- |
| Models        | Existing ModelAdapter; evaluate hosted and local adapters individually                                               |
| Retrieval     | Extend existing context and memory operations; deterministic lexical baseline, optional vector and graph ranking     |
| Local storage | Evaluate SQLite/FTS5 and optional local vector indexes against current storage; no migration selected                |
| Graph context | Optional Graphify-derived evidence; never a source of policy or canonical memory                                     |
| LangChain     | Optional interoperability adapter for model, retrieval or structured-tool capabilities; no core dependency           |
| LangGraph     | Optional graph-executor adapter for orchestration and checkpoint interoperability; retain Neutron authority          |
| Evals         | First-party harness and deterministic scorers; evaluate Promptfoo, Ragas and Inspect AI only where a real gap exists |
| Observability | First-party redacted traces; evaluate OpenTelemetry or optional LangSmith export with explicit consent               |

External dependencies require compatibility, license, provenance, supply-chain,
maintenance and privacy review. Frameworks may execute approved workflows but
must never own permissions, approval, canonical memory, or release decisions.
An unsupported capability returns an explicit unsupported or inconclusive result.

## Secure retrieval and lifecycle

Filter permitted sources before indexing and querying. Preserve source identity,
project scope, trust class, revision, content digest and retrieval provenance.
Use lexical, optional semantic and optional graph retrieval over the same
authorized corpus, with bounded graph fan-out and context size. Recheck access
and freshness before reranking and context assembly. Excluded and secret-bearing
content must not reach embeddings, remote rankers, model prompts or traces.
Derived indexes are rebuildable; deletion, supersession, and permission
revocation invalidate derived state. Canonical memory acceptance remains explicit.

For errors, timeout, cancellation, unavailable providers, stale context, missing
approval or uncertain evaluation, fail closed for consequential actions. Retry
only bounded idempotent operations; never silently repeat a mutation. Persist
checkpoint state only in approved storage with scoped lookup and retention.

## Candidate work packages

AIA labels are coordination identifiers, not a second implementation roadmap.
AIA-0 must map each item to existing H/N/M/S/AO milestones and identify overlaps,
dependencies and actual gaps before scheduling. Priorities are provisional.

| Candidate | Priority | Scope and exit evidence                                                                       |
| --------- | -------- | --------------------------------------------------------------------------------------------- |
| AIA-0     | P0       | Current-state audit, threat review and capability matrix; reconcile existing milestones       |
| AIA-1     | P0       | Validate and remediate security findings through private review and approved regression tests |
| AIA-2     | P1       | Provider contracts, capability discovery, data policy and adapter conformance                 |
| AIA-3     | P0       | Executor isolation, resource controls and OS-level negative tests                             |
| AIA-4     | P1       | Secure hybrid retrieval, provenance, quality and permission-aware indexing                    |
| AIA-5     | P1       | Memory lifecycle, poisoning defenses, retention and deletion evidence                         |
| AIA-6     | P2       | LangChain interoperability feasibility and adapter conformance                                |
| AIA-7     | P2       | LangGraph interoperability feasibility, checkpoint and cancellation conformance               |
| AIA-8     | P1       | Multi-agent delegation, isolation, conflict handling and independent evaluation               |
| AIA-9     | P0       | Versioned evaluation datasets, deterministic gates and AI regression tests                    |
| AIA-10    | P1       | Local observability, performance, token and cost benchmarks                                   |
| AIA-11    | P1       | Shared SDK and application operations for authorized external consumers                       |
| AIA-12    | P0       | Production-readiness evidence and independent security review                                 |

AIA-0 and AIA-1 may be considered independently of stabilization only after
Owner authorization and impact assessment. No P2 slice is reordered here.
Security remediation may use the existing expedited design path when authorized.

## Evaluation and acceptance strategy

Use synthetic, sanitized fixtures; no private repository data in remote evals by
default. Version datasets, expected behavior, policies, provider/model, tool
versions, seeds where supported, environment and scorecard provenance. Compare
baseline and candidate on identical scenarios. Distinguish deterministic
assertions, model-graded observations and human review.

- Unit and contract: schema validity, fail-closed gates, resource limits,
  approval lifecycle, retention, invalid and stale evidence.
- Integration and E2E: real adapter conformance, project isolation, authorized
  operations across clients, cancellation, recovery, idempotency and rollback.
- RAG: Recall@k, ranking quality, citation correctness, groundedness, stale
  context, poisoned documents and denied-source exclusion.
- Agent and graph: task completion, tool selection and trajectory, handoff,
  policy compliance, failure recovery, loops, parallel conflict and reviewer
  disagreement.
- Adversarial: OWASP LLM and agentic risks, indirect prompt injection, memory
  poisoning, unauthorized tool use, secret disclosure and supply-chain risks.
- Performance: token usage, latency, throughput, memory and cost, separated
  by model and environment; report unmetered usage as unknown, not zero.

Proposed initial gates: zero observed unauthorized mutations or secret
disclosures in the agreed adversarial corpus, all required security and
cross-project fixtures pass, no failed deterministic gate overridden by a model.
Recall@10 >= 90% and groundedness >= 95% are initial dataset-specific quality
targets, not measured results; calibrate dataset size, rubric and thresholds
during AIA-0. Report uncertainty and repeat stochastic evals. Passing fixtures
does not establish universal safety.

Run offline deterministic checks in normal CI. Real-provider evals are
explicitly configured, budgeted and isolated; absent credentials or unavailable
providers are reported as not run, not passing. Required activation checks must
fail closed if evidence is missing, stale or not applicable to the candidate.

## Governance, risks and next decision

The Owner is accountable for authorization and merges; the architect prepares
the design; implementation and independent security/evaluation review remain
separate. Use the existing Design First, threat review, code-quality and
release gates. Review scope: `aif-security-review` plus independent harness
and retrieval review. Specific suspected vulnerabilities and reproduction
details belong in the private reporting channel in [SECURITY.md](../../SECURITY.md),
not this public roadmap or public PR.

RAID: untrusted input and capability escalation (risk); existing shared
contracts can support integration without duplicate runtimes (assumption to
test); incomplete real-provider and isolation evidence (issue); P2 stabilization,
approved designs and reproducible evaluation fixtures (dependencies).
Mitigate through scoped discovery, explicit approvals and test evidence.

No current API, storage format, user interface, accessibility behavior,
dependencies or migration changes. Each future implementation design must
specify typed contracts, successful and rejected sequences, storage and
migration, accessibility where relevant, budget, rollback and test plan.
Rollback of this proposal is documentation-only.

Next decision: approve the planning direction, then separately authorize AIA-0.
Record a reconciled matrix and private security findings before requesting any
implementation approval.
