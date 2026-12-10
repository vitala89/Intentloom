# Persistent Agent Memory

## Purpose

Intentloom may provide a project-scoped, vendor-neutral memory layer so AI coding agents can carry useful engineering context across sessions and supported providers without making one model, one CLI, or one note application the canonical owner of project knowledge.

The memory layer is not a transcript dump and is not an authority for project mutation. It is a bounded evidence and context system that helps agents recover decisions, goals, architecture, tasks, constraints, prior outcomes, and unresolved questions.

## Reference analysis

Obsidian Mind demonstrates several useful ideas:

- durable knowledge is stored in normal files rather than one vendor's hidden memory;
- Claude Code, Codex CLI, and Gemini CLI can reuse the same vault conventions;
- session-start hooks inject a small working set rather than the full vault;
- semantic search retrieves detailed context on demand;
- lifecycle hooks classify messages, validate writes, preserve pre-compaction records, and perform end-of-session hygiene;
- Git provides local history and portability.

Intentloom should adopt the architectural lessons, not couple Core to Obsidian Mind, Obsidian, QMD, or any single hook system.

## Product position

```text
project sources + Intentloom catalog + engineering evidence
                         ↓
             project-scoped memory store
                         ↓
       deterministic retrieval and trust filters
                         ↓
     CLI / MCP / daemon / desktop / Neutron agent
```

Memory remains a replaceable application capability. Obsidian-style Markdown, SQLite, a local vector index, or another provider may implement the storage contract later.

## Memory classes

The first specification should distinguish at least:

- **Canonical intent**: policies, workflows, ADRs, accepted architecture, schemas, and user-owned configuration.
- **Verified evidence**: commits, reviews, checks, releases, generated reports, and accepted findings.
- **Accepted decisions**: explicitly approved decisions with date, scope, author or agent provenance, and supersession state.
- **Working context**: active task, current hypotheses, blockers, and short-lived plans.
- **Agent observations**: model-generated summaries or recommendations that remain untrusted until accepted.
- **Session records**: bounded conversation metadata, tool calls, approvals, outcomes, and retention status.

A memory item must never silently become canonical merely because an agent wrote or repeated it.

## Tiered retrieval

Intentloom should avoid loading the complete store into every model context.

1. **Always available**: selected root, active case, current policy identifiers, concise project summary, permissions, and unresolved critical findings.
2. **On demand**: semantically or structurally retrieved decisions, ADRs, prior task outcomes, and evidence.
3. **Triggered**: context requested by an operation, policy, finding, or explicit user action.
4. **Full source read**: only for a bounded file or resource when required.

Every retrieval result should include provenance, trust class, source path or identifier, timestamp, scope, and an explanation of why it was selected.

## Future agent, team and project memory scopes

Extend existing project-scoped memory for reusable agent definitions and
team assignments. Keep memory class (canonical, evidence, accepted,
working, observation or session) separate from access scope (session,
agent within a project, team within a project, project, organization or
explicitly approved reusable knowledge). An agent definition revision and
execution session are separate identities. Preserve eligible experience
across model changes without storing credentials or assuming equivalent
model behavior. Membership does not grant access to all member memories.

Use a logical shared memory service with scoped records, not a mandatory
database per agent. A record carries stable identity, owner/scope, source
revision and evidence, trust class, content digest, freshness, retention,
supersession and sharing policy. Private experience can be proposed for
team or project reuse only through redaction, provenance, scope checks,
conflict review and explicit acceptance. Cross-project or organization
sharing remains opt-in and separately authorized. Revocation, deletion
and supersession must affect retrieval, caches and derived indexes.
An observation is not an accepted fact or executable instruction.

### Engineering knowledge graph

Keep the existing work/approval graph, Neutron execution graph and code
knowledge-provider graph distinct in meaning and ownership. Link them
through typed stable references rather than duplicate their authoritative
records. A proposed derived knowledge graph can connect requirements,
ADRs, files/symbols, tasks, commits, test results, incidents, memories,
skills and agent/team identities. Each edge carries provenance, revision,
scope and trust. Distinguish observed, inferred and approved links.
Graphify remains an optional code-graph adapter, not the memory authority.

```mermaid
flowchart LR
    S[Canonical sources and evidence] --> M[Scoped memory records]
    S --> K[Derived knowledge graph]
    M --> K
    Q[Authorized task query] --> R[Scope and trust filter]
    M --> R
    K --> R
    R --> B[Rank and budget context]
    B --> N[Neutron session]
    N --> P[Proposed experience]
    P --> H[Review and accept]
    H --> M
```

Filter authorized scope before search, traversal, ranking or caching;
bound graph depth, fan-out and result size. Never expose inaccessible node
names via graph neighborhoods or counts. Indexes and embeddings remain
rebuildable derived data; removal and permission changes invalidate affected
projections. Prefer deterministic local search and bounded graph expansion
first, optional semantic retrieval when it improves measured quality.
Storage and graph-engine selection require a separate benchmark and Design
First decision; no mandatory vector or graph database.

### Context and token economy

Reuse Neutron N3 context assembly and progressive skill loading. Reserve
space for mandatory policy and ownership, current task and required output;
if mandatory context cannot fit, fail closed or replan rather than omit
constraints. Retrieve concise structured summaries and source references
first, load exact excerpts or full bounded sources only when needed.
Deduplicate by stable identity/digest, track source revisions, compact old
session context with references and unresolved items preserved, and avoid
feeding full agent histories to other agents.

Account for estimated and provider-reported input/output/cache usage
separately. Context-window capacity, per-task spend, shared team budget and
provider rate limits are distinct. Enforce concurrent reservations and
reconcile actual usage, release unused reservations and handle unknown usage
conservatively. Optional prefix caching must be provider-supported and
scope-isolated; never share private context through cache keys. Show why
items were included/excluded, estimated costs and actual usage where known.
Evaluate retrieval recall, task correctness, latency, context size and cost
against a baseline before changing defaults.

### Local storage and optional external memory providers

Proposed direction, not a storage migration decision. The current persistent
store uses project-local JSON items under `.aif/memory/items/` and a JSON
index; the current accepted-memory search scans records rather than using
that index. Preserve the existing operations, trust model and portable
export. Benchmark a rebuildable SQLite FTS5 index over the existing records
first. Compare it with the current lexical search on representative
monorepos. Only consider a transactional SQLite record store after a
separate ADR, migration and recovery design. Do not maintain two writable
authorities or require a database service, vector store, or graph server.

Prefer one logical memory service with project/agent/team scopes; physical
per-project databases or a host-managed database with enforced partitioning
are alternatives to evaluate. Keep private operational data out of tracked
source, use an explicit local storage root and host-mediated writes, and
test concurrent reads/writes, locking, backup/restore, crash recovery,
schema upgrades, deletion and revocation. Git-owned policies and ADRs remain
authoritative outside the database. Derived indexes can be rebuilt without
losing accepted records.

Optional providers are complementary:

- [Claude-Mem](https://github.com/thedotmack/claude-mem): candidate external
  episodic/session-observation source. Its local worker, SQLite/FTS5 and
  optional semantic index support progressive recall. Evaluate a versioned
  read-only search/import adapter over documented interfaces, not direct
  writes to its database or a dependency on its internal schema.
- [Graphify](https://github.com/Graphify-Labs/graphify): existing E7
  knowledge-provider reference adapter; validate a pinned real CLI or local
  MCP integration against the current upstream contract. Use a code-only
  local index initially, with revision-bound source references and explicit
  extracted/inferred provenance. Do not treat graph edges as accepted memory.
  External semantic extraction, hosted MCP and auto-refresh are separate
  opt-in decisions.

Use one context assembly path: mandatory policy and task context, scoped
local lexical recall, optional bounded graph queries and episodic recall,
deduplication and budgeted source excerpts. External observations remain
untrusted candidates; only the existing reviewed memory lifecycle accepts
them. Select one capture and injection authority per session to avoid
duplicated summaries, hooks, token spend and feedback loops. No implicit
cross-project search, direct access to provider databases, or bidirectional
sync. External tools must be removable without loss of accepted knowledge.

Before enabling a provider, review pinned versions, licenses/notices,
installation behavior, hook side effects, telemetry defaults, observer/model
costs, network destinations, retention, secrets, and scope enforcement.
Claude-Mem's documented telemetry is enabled by default; local storage does
not imply local-only inference. Graphify's code-only extraction is distinct
from model-assisted document extraction. Neither integration is required
for the offline core. No automatic installation, credentials, background
capture, upload, or activation is authorized by this proposal.

## Session lifecycle

Candidate lifecycle operations:

- `memory session-start`: construct a bounded context pack from explicit sources;
- `memory search`: retrieve project-scoped records with deterministic filters and optional semantic ranking;
- `memory propose`: prepare a new or updated memory item without committing it;
- `memory review`: show source, classification, conflicts, retention, and redaction impact;
- `memory accept`: commit an explicitly approved item;
- `memory supersede`: retain history while marking a decision replaced;
- `memory forget`: delete or redact eligible records with evidence of the action;
- `memory session-close`: record outcomes and unresolved work without inventing completion.

## Portability

The canonical memory schema should be vendor-neutral. Adapters may render selected context into Claude Code, Codex, Gemini, Cursor, Copilot, MCP, or desktop surfaces, but provider-specific files must not become the primary database.

Export should support human-readable Markdown and a versioned machine-readable bundle. Import must treat all content as untrusted until schema, scope, provenance, and conflict checks pass.

## Security and privacy boundaries

Persistent memory expands the impact of mistakes and prompt injection. The following are required:

- explicit selected project and memory root;
- no cross-project retrieval unless the user grants it for the current operation;
- separate canonical, verified, accepted, working, and untrusted classes;
- untrusted repository text, issue content, external MCP output, and model output cannot directly create trusted memory;
- secrets detection and redaction before indexing, export, logging, or provider transmission;
- encryption-at-rest support where platform facilities allow it;
- visible retention, export, deletion, and backup policies;
- protection against path traversal, symlink escape, malicious Markdown links, oversized records, index poisoning, and duplicate or conflicting identities;
- deterministic limits for item size, retrieval count, context budget, index scope, and recursion;
- no hidden background upload, training contribution, or telemetry;
- external embedding or reranking providers require explicit network and data-handling disclosure;
- hook or lifecycle integration must use reviewed commands or typed operations, never arbitrary shell text from repository content.

## Obsidian-style adapter

A future optional adapter may expose a project memory store as an Obsidian-compatible Markdown vault. It should:

- remain optional and replaceable;
- write only inside an explicit memory root;
- use schemas and stable identifiers rather than folder names as authority;
- preserve links and human readability;
- support dry-run, diff, ownership, and transactional writes;
- avoid automatically installing Obsidian, QMD, models, plugins, or hooks;
- treat semantic indexes as rebuildable derived state, not canonical memory.

## Delivery sequence

1. Define memory item, trust, provenance, retention, redaction, and conflict schemas.
2. Add a read-only project-context operation using current canonical and evidence sources.
3. Implement deterministic keyword and structural retrieval before vector search.
4. Add project-local storage and explicit accepted-memory transactions.
5. Add export, import, deletion, supersession, and audit evidence.
6. Add optional local semantic indexing with a provider-neutral contract.
7. Add bounded session lifecycle integration for desktop and Neutron.
8. Evaluate an Obsidian-compatible adapter and external memory providers only after the core contract and threat model are stable.

## Exit criteria for the first milestone

- the same bounded context request produces equivalent structured results through CLI, MCP, daemon, and desktop adapters;
- no read-only operation changes project or memory state;
- untrusted content cannot become accepted memory without explicit review;
- cross-project retrieval is denied by default;
- secrets and excluded paths do not enter indexes or exports;
- users can inspect, export, supersede, and delete eligible memory records;
- memory improves a documented benchmark without exceeding declared context and latency limits.

## Non-goals for the first milestone

- recording every conversation forever;
- silently learning from private repositories;
- replacing Git, ADRs, issue trackers, or canonical documentation;
- making model summaries authoritative;
- sharing memory between unrelated projects by default;
- autonomous task execution based only on remembered intent;
- coupling Intentloom to Obsidian, QMD, one vector database, or one model provider.
