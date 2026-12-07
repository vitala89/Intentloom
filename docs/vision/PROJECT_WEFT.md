# Project Weft: collaborative engineering experience

Status: proposed product direction, documentation only, 2026-12-07.
Project Owner requested recording the direction, not implementation. Weft is
an internal planning codename, not a package, service, runtime, or new public
product. It does not change the active P1 stabilization sequence, replace
Meridian, or expand the approved Desktop milestone.

## Purpose

Make Intentloom a coherent workspace for people and agents across the
engineering lifecycle: intent, work planning, design, implementation,
verification, review, release evidence, and handoff. A user should be able to
understand what needs attention, what can run concurrently, what is blocked,
what was verified, and who can authorize the next action.

Weft composes existing capabilities rather than creating a second task system,
policy engine, agent runtime, approval store, or knowledge base. It serves
individual engineers first and can later expose team coordination. The platform
remains local-first, open-source, provider-neutral, and explicit about authority.

## Baseline and ownership

The published CLI and current main differ; use [release state](../releases/RELEASE_STATE.md)
and [project state](../../PROJECT_STATE.md) for capability claims. Existing
foundations include workspace operations, local evidence, catalog and skills,
agent session and checkpoint contracts, Neutron task graph and reviewed apply,
and bounded harness evaluation. Full collaborative delivery is not shipped.

Reuse these canonical directions and their approval gates:

- [Engineering Workspace](../concepts/PROJECT_DESIGN_AND_DEVELOPMENT_WORKSPACE.md)
  and its [implementation plan](../roadmap/ENGINEERING_WORKSPACE_IMPLEMENTATION_PLAN.md)
  own the project and feature lifecycle.
- [Enterprise Team Workflow](../roadmap/ENTERPRISE_TEAM_WORKFLOW_AND_NOTIFICATIONS_PLAN.md)
  owns work and responsibility graphs, required actions, Inbox, team queues,
  notifications, provider mapping, and future organization coordination.
- [Meridian local traceability pilot](../designs/meridian-local-traceability/SYSTEM_DESIGN.md)
  owns the proposed criterion-to-evidence traceability pilot. Do not fork it.
- [Neutron runtime roadmap](../roadmap/NEUTRON_RUNTIME_ROADMAP.md) owns task
  execution and mutation gates. The [harness plan](../roadmap/AGENTIC_HARNESS_PLAN.md)
  owns evaluation, executor conformance, isolation and replay gates.
- [Interactive Surfaces and Agent Workspace](../concepts/INTERACTIVE_SURFACES_AND_AGENT_WORKSPACE.md)
  and [Desktop design brief](../desktop/DESIGN_BRIEF.md) own client boundaries.
  The [Weft experience direction](../desktop/PROJECT_WEFT_EXPERIENCE.md)
  supplements these without superseding their approved scope.
- [Inloom](inloom/README.md) remains the separately proposed embedded editor.

## Product capabilities to evaluate

### Work management

Provide a project switcher, work-item list, personal and team queues, saved
views, search, filters, grouping, favorites and compact status indicators.
Candidate work relationships include initiatives, projects, milestones,
cycles, work items, subtasks, blockers and dependencies. Prefer lightweight
planning over mandatory ceremony. Investigate backlog, list, board, timeline
and dependency graph as projections of the same versioned work contracts.
No duplicate store per view; defer organization-only controls.

Task intake may capture ideas, defects, requirements, external issue references
and security findings. Product-facing triage proposes scope, type, priority,
duplicates, dependencies, affected components, risk, acceptance criteria,
required design and review routes. It must not be confused with the repository
agent model/effort triage policy. Suggestions are editable and not approval.

### Agent collaboration

Distinguish profile and role, provider and model, session, work item, execution
attempt, checkpoint, handoff, evidence and approval. Reuse existing names and
contracts; any new type requires domain review. A model change does not change
the role or confer permission. Candidate roles include coordination, architecture,
frontend, backend, testing, security, independent review and release support.

A user can inspect eligible agents, delegate bounded work, see progress and
blockers, inspect tool activity and outcomes, request cancellation, pause or
resume where supported, and review a structured handoff. Mentions and comments
are context, never capability grants. Candidate team compositions and shared
context must be reviewed before use.

Parallel work needs dependency ordering, bounded concurrency and resource
budgets, workspace isolation, explicit file/scope ownership and conflict
detection, independent review, and cancellation propagation. A failed
dependency blocks affected work, not unrelated work. Do not merge competing
changes silently. Handoffs carry approved scope and revision, completed work,
remaining work, evidence, uncertainty, blockers and next action. No secrets or
hidden reasoning. Share only necessary context; preserve per-agent memory
boundaries and explicit cross-agent sharing rules.

### Review, knowledge and operational visibility

A session inspector should connect intent, design revision, plan, task,
execution attempt, activity, diff, tests, security findings, approval and
verification. Distinguish stale evidence, proposed work, failed checks,
unverified results and verified outcomes. A green check alone is not proof of
scope compliance. Independent review and exact revision binding remain
necessary; neither an agent nor a UI status can self-approve.

Expose the existing Git-backed knowledge: policies, ADRs, System Designs,
roadmap, project state, Duty Watch, skills and relevant memory. Search and link
documents by provenance and revision; offer safe previews, diff, and reviewed
changes only through existing authorities. Do not silently rewrite project
documents or create a competing knowledge store. Memory must support bounded
context, review, retention, deletion and export through its owning contracts.

Use Process Intelligence for evidence-backed workflow views: bottlenecks,
rework, wait time and dependency visibility are candidates only where the
corresponding analytical gate is approved. No fabricated metrics, individual
productivity scores, leaderboards or surveillance.

### Automation and integrations

Candidate triggers: new work item, approved design, completed agent run, failed
check, merged PR, security finding or interrupted session. Candidate actions:
prepare triage, plan, verification, diagnosis, state-update proposal, finding or
handoff. Start with local read-only previews and dry runs. Version rules,
explain trigger and action, show scope and destination, log outcomes, support
disable/cancel, deduplicate events, bound retries and prevent loops. External
writes need separate capability, exact preview, approval and revalidation.

Keep Git and GitHub evidence as existing foundations. Future issue tracker,
messaging, CI and MCP adapters use provider-neutral mappings and explicit
opt-in credentials, import provenance, rate limits and conflict resolution.
Start with read-only import; bidirectional synchronization requires an agreed
source of truth, stable external IDs, ownership and deletion rules, idempotency
and security review. No required hosted account or silent network access.

## Proposed logical flow

```mermaid
flowchart TD
  A[Human intent or imported evidence] --> B[Work intake and triage]
  B --> C[Required design and policy review]
  C --> D{Required approval satisfied?}
  D -->|No| E[Blocked or revise]
  E --> C
  D -->|Yes| F[Bounded task graph]
  F --> G[Eligible agent runs]
  G --> H[Evidence and verification]
  H --> I{Independent review and applicable checks}
  I -->|Fail or stale| E
  I -->|Pass| J[Prepare exact change]
  J --> K{Explicit mutation approval}
  K -->|Denied or stale| E
  K -->|Valid| L[Existing reviewed apply and verification]
  L --> M[Handoff and project evidence]
```

This is a candidate journey, not a new state machine or claim of current
behavior. Read-only and low-risk work can follow shorter policy-defined routes.
A release, merge, or deployment is a separate authority, not implied by apply.

## Architecture and security constraints

Platform first, interfaces second. Desktop, CLI, TUI and MCP use existing
versioned protocol and shared application operations as applicable. UI reads
projections and submits explicit requests; it does not enforce domain policy
or bypass the authenticated daemon and host-mediated approval. No new package,
database, service, public contract or runtime is authorized by this direction.

Later designs must identify data ownership, revisioning, local persistence,
migration, rollback, access and trust boundaries. Treat repository text,
external issues, tool outputs and agent messages as untrusted evidence.
Apply least privilege, explicit root and tool scope, sandbox and network
policies where supported, secret redaction, dependency checks, prompt injection
defenses, bounded execution, audit and recovery. No claims of complete
isolation before evidence. A failed or unsupported gate fails closed for the
affected action. Log material actions without collecting hidden reasoning
or sensitive data unnecessarily.

## Candidate delivery order and exit evidence

These are dependency gates, not dates, milestone IDs, or implementation
authorization. Existing roadmap gates and Owner decisions take precedence.

1. Preserve current stabilization and separately approved work. Inventory
   existing contracts and evidence; record overlap and gaps, not duplicate
   features.
2. Desktop experience design: reconcile the approved brief and current
   capabilities, design tokens, navigation, prototypes, accessible states and
   engineering handoff. Future frames are labelled; no feature activation.
3. Local work visibility: use approved work graph and traceability foundations
   to prove one local read-only intake-to-evidence journey, including missing,
   stale and blocked states. Reuse Meridian pilot evidence.
4. Agent collaboration: prove scoped delegation, dependencies, handoff and
   independent verification with existing Neutron/harness gates; expand to
   parallel runs only after isolation, conflict, budget and recovery evidence.
5. Controlled automation: prove event previews, deduplication, failure/retry,
   permission and approval behavior before any external write.
6. Optional integrations and team expansion: prove read-only mapping and
   privacy first. Mobile, Inloom and hosted or enterprise capabilities remain
   separate directions with separate designs and release decisions.

Each step needs a separately approved System Design where applicable, tests,
threat and accessibility review, and explicit implementation authorization.
Validate with deterministic fixtures, integration and client parity tests,
negative permission tests, accessibility checks, representative dogfooding and
independent review. Keep user-facing capability claims tied to real evidence.

## Trade-offs and exclusions

A single work model reduces drift but requires careful projection contracts;
a thin initial read-only experience is preferable to a feature-complete
manager. Native local operation reduces hosted dependencies but makes
cross-device synchronization and external collaboration separate decisions.
Dense views help engineers but require accessibility and usability evidence.

Do not prioritize CRM, billing, general-purpose enterprise administration,
mandatory cloud storage, proprietary hosted execution, autonomous merge or
deployment, or a full editor implementation under this initiative. Do not
copy external branding, layouts, assets, proprietary code or terminology as
product identity. Use original Intentloom designs.

## Planning risk and open decisions

- Scope overlap: map work items to existing work graph and traceability owners
  before adding contracts; maintain one canonical roadmap.
- UX complexity: use role-appropriate progressive disclosure; test first-use
  and routine workflows before adding navigation.
- Parallel execution: require conflict and failure evidence before widening
  capability; independent reviewer is not the implementing agent.
- Synchronization and privacy: defer storage and external authority decisions
  until concrete consumers, threat models and migration plans exist.

The Project Owner decides priorities and approves each design. Architect and
product design roles prepare alternatives and scope; implementation agents
work only against approved contracts; independent reviewers verify evidence.
No new ADR is accepted here. Future unresolved storage, execution, identity,
integration or contract decisions belong in their own design/ADR review.
