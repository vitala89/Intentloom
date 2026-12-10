# Enterprise Team Workflow and Notifications Plan

## Status

Planned product increment. The current branch adds documentation only. It does
not implement organization identity, live provider access, notifications,
approval routing, hosted services, schemas, CLI commands, daemon operations,
Desktop views, MCP tools, or external mutations.

Governing documents:

- `docs/concepts/ENTERPRISE_TEAM_COORDINATION_AND_APPROVAL_GRAPH.md`
- `docs/governance/ENTERPRISE_COORDINATION_PRINCIPLES.md`
- `docs/concepts/ENGINEERING_PROCESS_INTELLIGENCE.md`
- `docs/specs/ENGINEERING_CONFORMANCE_V0_3_SPEC.md`
- `docs/concepts/PROJECT_CONNECTION_EVIDENCE_AND_MCP.md`
- `docs/concepts/INTERACTIVE_SURFACES_AND_AGENT_WORKSPACE.md`

## Product objective

Create an enterprise-capable coordination layer that helps cross-functional
teams understand:

- what work changed;
- which product, service, repository, data, model, or architecture scopes are
  affected;
- which reviews, approvals, checks, and consultations are required;
- who or which team currently owns each responsibility;
- why each recipient was selected;
- what evidence is verified, missing, conflicting, ambiguous, or unsupported;
- what action is requested next;
- where a workflow is blocked without blaming individuals.

The capability should support local, self-hosted, managed, and hybrid deployment
shapes while preserving the local-first and provider-neutral core.

## Product decision

Build the enterprise direction around four shared capabilities:

1. **Organization and responsibility graph**
   - teams, scopes, disciplines, owners, reviewers, approvers, delegates, and
     escalation contacts;
   - graph and attribute model rather than a fixed manager hierarchy.
2. **Work and approval graph**
   - explicit relationships among product briefs, designs, tasks, code changes,
     pull requests, validations, releases, and deployments.
3. **Routing and required-action engine**
   - deterministic resolution of reviews, approvals, checks, consultations, and
     notifications from policy and evidence.
4. **Enterprise Inbox and notification layer**
   - personal and team queues, deduplication, acknowledgement, delegation,
     digesting, quiet hours, and transparent escalation.

All clients consume the same application and protocol operations. Desktop, TUI,
CLI, MCP, daemon, and any hosted control plane must not implement competing route
or approval engines.

## Architectural relationship to current features

```text
canonical workflows and policies
            ↓
engineering standards and architecture scopes
            ↓
organization and responsibility mappings
            ↓
provider and local engineering evidence
            ↓
conformance + responsibility resolution
            ↓
review route + required actions
            ↓
Inbox / team queue / notification preview
            ↓
provider-verified review and approval evidence
```

The conformance engine remains responsible for comparing observed events with
canonical policy. The enterprise layer adds who should act, why, and through
which approved channel.

## First use case

The first supported enterprise case should be one pull or merge request in one
pilot organization.

Example:

```text
frontend engineer opens PR
→ changed paths and work-item links are inspected
→ affected product, service, design-system, data, and risk scopes resolve
→ required reviewers and checks are calculated
→ route preview identifies missing or conflicting ownership
→ personal Inbox and team queue display required actions
→ provider review and CI records update the case
→ conformance explains what is verified or missing
→ merge remains controlled by the source provider
```

The first milestone should remain read-only toward provider systems. It may show
who should be requested without sending review requests automatically.

## Work streams

### A. Organization contracts

Define vendor-neutral schemas for:

- organization profile;
- organization scope graph;
- teams and subjects;
- discipline and title aliases;
- responsibility relationships;
- provider identity and team mappings;
- delegation and duty rotations;
- notification preferences;
- retention and residency policy.

Important constraints:

- titles do not grant capabilities;
- manager, mentor, reviewer, owner, approver, and escalation contact are distinct;
- mappings retain source, trust, version, and expiry;
- inferred relationships cannot enforce policy without confirmation;
- organization configuration is separate from credentials and private HR data.

### B. Work graph contracts

Define:

- work-case identity and type;
- relationships among briefs, designs, tasks, changes, PRs, reviews, releases,
  incidents, and deployments;
- lifecycle state;
- source-system identity;
- affected scopes;
- current evidence;
- required actions;
- supersession and cancellation.

Do not merge unrelated case types into one timeline merely because they share a
provider ticket.

### C. Responsibility resolver

The resolver should:

- accept explicit case and changed-scope inputs;
- resolve responsibility candidates by rule precedence;
- combine project ownership, organization mapping, workflow policy, discipline,
  risk, delegation, and provider evidence;
- report conflicts and uncertainty;
- detect self-approval and circular routes;
- produce deterministic sorted output;
- explain every participant and requirement;
- remain side-effect free.

### D. Required-action and route engine

Define action types such as:

- technical-review;
- product-confirmation;
- design-review;
- accessibility-review;
- QA-validation;
- security-review;
- privacy-review;
- data-review;
- model-evaluation-review;
- architecture-review;
- documentation-review;
- release-approval;
- deployment-approval;
- machine-check;
- consultation;
- acknowledgement;
- exception-review.

Each action records:

- action ID;
- case and scope;
- policy rule;
- required discipline or responsibility;
- eligible subjects;
- assigned subject when resolved;
- independence constraint;
- ordering and dependency;
- provider mapping;
- status;
- evidence;
- response-window policy;
- escalation route;
- waiver policy;
- provenance.

### E. Inbox and team queue

The first Inbox should be read-only and local or self-hosted.

Capabilities:

- list current user's required actions;
- list team-owned or unresolved actions;
- filter by project, scope, action, severity, state, and age;
- group duplicates across providers;
- show why the item is routed to the user or team;
- show verified and missing evidence;
- acknowledge locally without fabricating provider approval;
- support local snooze and display preferences;
- show delegation candidates and unresolved ownership.

A future acknowledgement write must clearly state whether it is only local or
also written to an external provider.

### F. Notification policy

Define versioned rules for:

- immediate, digest, or silent delivery;
- severity and action class;
- scope subscription;
- quiet hours and time zone;
- deduplication and threading;
- maximum repeat frequency;
- acknowledgement and resolution;
- delegation;
- response windows;
- escalation targets and stop conditions;
- external channel redaction;
- provider and channel capability.

Notifications should be generated from required actions, not from every raw
engineering event.

### G. Provider adapters

Initial provider sequence:

1. GitHub export import;
2. GitLab export import;
3. read-only GitHub live access;
4. read-only GitLab live access;
5. review-request preview;
6. prepared and approved review-request write;
7. optional issue-tracker and messaging adapters.

Provider writes require:

- exact destination;
- exact recipients;
- content or action preview;
- capability grant;
- deduplication key;
- stale-state revalidation;
- provider response evidence;
- audit event;
- truthful failure and partial-success reporting.

### H. Identity and enterprise security

Before organization-wide deployment, specify:

- OIDC authentication;
- optional SAML federation;
- SCIM or approved directory synchronization;
- RBAC and ABAC boundaries;
- provider identity linking;
- service identities;
- least privilege;
- multi-tenant isolation;
- data residency;
- encryption in transit and at rest;
- secret storage;
- audit integrity;
- retention, deletion, export, and legal hold;
- backup and disaster recovery;
- self-hosted and private-network operation;
- incident response and revocation.

No identity provider password or token belongs in project `.aif/` metadata.

### I. Privacy and anti-surveillance controls

Enterprise readiness requires product-level restrictions:

- no individual productivity score;
- no activity leaderboard;
- no keystroke, presence, screen, or IDE monitoring;
- no automatic management inference from Git activity;
- no commit-volume performance claims;
- no hidden organization-wide collection;
- minimum disclosure in notifications;
- aggregate-only flow analytics by default;
- small-group suppression;
- role-based access to personal or sensitive data;
- auditable access to organization reports;
- explicit purpose and retention for analytics.

## Candidate configuration model

Illustrative only:

```yaml
organization:
  schemaVersion: "1"
  organizationId: example-corp
  scopes:
    - id: product:checkout
      type: product
    - id: team:checkout-web
      type: team
    - id: service:payments
      type: service
  responsibilities:
    - subject: team:checkout-web
      scope: product:checkout
      type: technical-owner
      disciplines:
        - frontend
    - subject: team:payments-platform
      scope: service:payments
      type: required-approver
      actions:
        - contract-review
    - subject: role:checkout-product-manager
      scope: product:checkout
      type: product-owner
  workflowProfiles:
    pull-request:
      notificationPolicy: review-default
```

This is not valid configuration until schemas and migration rules are accepted.

## Candidate CLI

### Read-only organization and route operations

```bash
intentloom org inspect
intentloom org scopes list
intentloom org responsibilities show --effective
intentloom org responsibility explain RESPONSIBILITY_ID
intentloom work case show CASE_ID
intentloom work graph CASE_ID
intentloom route preview CASE_ID
intentloom route explain ACTION_ID
intentloom inbox list
intentloom team queue --team TEAM_ID
intentloom notifications preview CASE_ID
```

### Import operations

```bash
intentloom org import --provider github --file github-org-export.json --dry-run
intentloom org import --provider gitlab --file gitlab-group-export.json --dry-run
intentloom responsibilities import --file responsibilities.yaml --dry-run
intentloom notification-policy import --file notifications.yaml --dry-run
```

### Future reviewed external actions

```bash
intentloom review-request prepare CASE_ID
intentloom review-request apply --plan PLAN_ID
intentloom notification prepare ACTION_ID --channel teams
intentloom notification apply --plan PLAN_ID
```

All human and JSON outputs derive from the same structured result.

## Candidate Desktop flow

### Organization Setup

```text
Connect provider export or read-only provider
→ inspect organization and repositories
→ define or import scopes and teams
→ reconcile CODEOWNERS and responsibility mappings
→ preview unresolved and conflicting ownership
→ select pilot workflow
→ save reviewed organization profile
```

### My Work

Cards show:

- action requested;
- project and scope;
- work-item summary;
- route reason;
- required evidence;
- state;
- response window when configured;
- provider source;
- safe navigation action.

### Team Queue

Shows:

- unassigned required actions;
- team-owned work;
- unavailable or expired assignments;
- missing ownership;
- delegated items;
- blocked dependencies;
- deduplicated provider state.

### Work Graph

Shows connected cases and current gates without forcing a single vertical
hierarchy. Accessible list and table forms are required.

### Responsibility Map

Shows scope, responsibility, source, trust, delegate, expiry, and conflicts. It
must not become an HR-performance view.

### Policy and Notification Settings

Shows workflow routes, review requirements, notification channels, quiet hours,
digest policy, escalation, redaction, and external side effects.

## Candidate daemon and protocol operations

Read-only first:

```text
organization.inspect
organization.responsibilities.resolve
organization.route.preview
work.case.get
work.graph.get
inbox.list
teamQueue.list
notification.preview
```

Later prepare/apply pairs:

```text
reviewRequest.prepare
reviewRequest.apply
notification.prepare
notification.apply
responsibilityMapping.prepare
responsibilityMapping.apply
```

Every apply operation revalidates organization identity, provider connection,
case state, route digest, recipients, capability grant, expiry, and deduplication
key.

## Candidate MCP surface

Read-only resources:

```text
intentloom://organization/summary
intentloom://organization/scopes
intentloom://organization/responsibilities
intentloom://organization/current-user/inbox
intentloom://organization/team-queue
intentloom://work/case
intentloom://work/graph
intentloom://work/route
intentloom://work/conformance
```

Read-only tools:

```text
intentloom_organization_inspect
intentloom_responsibility_resolve
intentloom_review_route_preview
intentloom_work_case_show
intentloom_work_graph_show
intentloom_inbox_list
intentloom_team_queue_list
intentloom_notification_preview
```

No MCP prompt or model output may approve a work item or authorize an external
message.

## Delivery phases

### Phase 0: decision, privacy, and threat model

- Accept an ADR for the responsibility and approval graph.
- Accept the enterprise coordination principles.
- Define local, self-hosted, managed, and hybrid trust boundaries.
- Complete privacy, anti-surveillance, identity, multi-tenancy, notification, and
  provider-write threat reviews.
- Define terminology and source-of-truth boundaries.

Exit gate: the model clearly separates title, responsibility, ownership,
notification, review, approval, permission, and execution.

### Phase 1: read-only organization model

- Define organization, scope, subject, responsibility, mapping, and delegation
  schemas.
- Add deterministic fixtures for teams, products, services, repositories,
  CODEOWNERS, delegates, and missing ownership.
- Import explicit GitHub and GitLab organization exports.
- Produce an organization inspection report.

Exit gate: one pilot organization can be represented without inferring hierarchy
from activity.

### Phase 2: read-only responsibility resolver

- Resolve scoped owners, reviewers, approvers, consulted, and informed subjects.
- Implement precedence, inheritance, expiry, delegation, and conflict handling.
- Detect unresolved, circular, duplicate, and self-approval conditions.
- Add explanation and golden fixtures.

Exit gate: the same inputs produce byte-identical route candidates across CLI,
application, and protocol tests.

### Phase 3: work and approval graph

- Define work-case, relationship, required-action, and route schemas.
- Connect product brief, design, implementation, pull request, checks, release,
  and deployment as distinct cases.
- Add one pull-request route using explicit exported evidence.
- Reuse conformance rather than duplicating approval evaluation.

Exit gate: a pull request resolves its required cross-functional actions and
preserves source evidence.

### Phase 4: local Inbox and team queue

- Add read-only structured operations.
- Implement CLI, TUI, and Desktop presentation over shared results.
- Add deduplication, filtering, grouping, acknowledgement display, and local
  preferences.
- Add cancellation and data-minimization tests.

Exit gate: current-user and team views are useful without writing to a provider.

### Phase 5: notification policy and preview

- Define notification policy and item schemas.
- Implement threading, deduplication, quiet hours, digest, subscriptions,
  response windows, escalation, and redaction.
- Add local Desktop notification as the first optional delivery channel.
- Keep outbound provider delivery disabled.

Exit gate: a notification preview is deterministic, actionable, and avoids
notification storms.

### Phase 6: live read-only provider integration

- Add least-privilege GitHub and GitLab read-only access.
- Normalize teams, pull requests, reviews, checks, and branch-policy evidence.
- Add webhook or bounded polling only after lifecycle, authentication, replay,
  deduplication, outage, and retention behavior are specified.
- Preserve exports as an offline path.

Exit gate: live evidence and equivalent exports produce compatible normalized
cases.

### Phase 7: prepared review requests

- Add review-request prepare, preview, approve, revalidate, and apply contracts.
- Request exact provider reviewers or teams only after explicit approval.
- Preserve provider errors and partial-success evidence.
- Never approve, merge, or dismiss review automatically.

Exit gate: one approved provider review request is sent idempotently and is fully
auditable.

### Phase 8: optional enterprise channels

- Add Slack, Microsoft Teams, email, and issue-tracker adapters incrementally.
- Require destination-scoped grants and content redaction.
- Keep channel delivery separate from approval state.
- Add channel-specific deduplication and revocation.

Exit gate: one external notification channel can be enabled without exposing
unnecessary repository content.

### Phase 9: enterprise identity and deployment

- Add OIDC and directory lifecycle contracts.
- Implement RBAC and ABAC over organization resources.
- Add self-hosted deployment evidence before managed multi-tenant operation.
- Add audit, residency, retention, backup, recovery, and key-management controls.
- Add organization administration and offboarding.

Exit gate: a pilot organization can operate with least privilege and complete
auditability.

### Phase 10: aggregated team-flow intelligence

- Add organization-safe queue, evidence-quality, workflow-variant, and dependency
  analytics.
- Apply small-group suppression and access controls.
- Keep facts, interpretations, and recommendations separate.
- Prohibit individual productivity scoring.

Exit gate: reports help improve the system and workflow without ranking people.

## Collaborative delivery extension

Proposed, dependent on existing roadmap and security gates; does not add a
W13 or reorder the active stabilization plan. Phases C1–C6 below extend
the enterprise phases rather than duplicate their contracts. Each is a
candidate for a separate Design First PR, implementation PR, independent
review and main verification. Detailed diagrams, schemas, storage and
transport choices remain unapproved.

### C1: lifecycle traceability and local work graph

After enterprise phases 0–3, link Feature Intent requirements and acceptance
criteria to approved design revisions, planned tasks, change artifacts, test
evidence, review and release/deployment observations. Reuse the enterprise
work graph and existing evidence/conformance; do not create a second graph
engine. Exit gate: one read-only fixture traces a requirement to its test and
deployment evidence, identifies missing or stale links, and never fabricates
success.

#### Requirements-to-task-graph planning

Extend C1 with a provider-neutral planning operation that accepts a
versioned product brief, Feature Intent, acceptance criteria, project
constraints, and the approved system design. An AI model may propose
epics, features and actionable engineering tasks; the application owns
validation and traceability. Keep deterministic planning available where
appropriate. The task graph must be editable and reviewable before execution.

Each proposed task should link to its source requirement/criterion and
design revision and describe its scope, dependencies, expected artifacts,
definition of done, required capabilities, suggested assignee/role, and
test or verification steps. Estimates of effort, model usage and cost are
advisory. Preserve unknowns instead of inventing requirements.

Validate missing or circular dependencies, duplicate identifiers, uncovered
criteria, incompatible contracts, overlapping write scopes, and stale source
revisions. Allow humans to split, merge, reprioritize, reject or edit tasks.
Version the accepted plan and record the actor and evidence. A requirement
change must identify affected tasks and invalidate stale approvals, not
silently overwrite accepted work. Project task and Neutron execution graphs
are linked projections, not independent sources of organizational truth.

Additional C1 exit gate: given a fixture product brief and approved design,
produce a structured task proposal covering every acceptance criterion or
explicitly flag gaps. Demonstrate human edits, validation failures, and
replanning against a changed requirement. No execution or permission grant
follows from a planning result. Detailed contracts and AI evaluation
datasets require separate Design First approval.

### C2: mixed human/agent assignments and handoffs

After C1 and the responsibility resolver, define scoped assignment and
accountability, dependencies, execution identity, capability grants, leases
and handoff artifacts. Reuse Neutron N5 task-graph execution for agent work;
human assignments remain distinct. Integrate with the existing Inbox/team
queue. Exit gate: two developers and two agents can be represented in a
deterministic local pilot; blocked dependencies and missing ownership are
visible, and no agent can satisfy a human approval.

#### Agent and Team Builder

Extend C2 with a local, provider-neutral builder over versioned agent
definitions and the existing enterprise responsibility and membership graph.
Reuse existing profiles, skill catalog, model adapter policies, memory
boundaries and Neutron execution contracts; do not create a second scheduler
or grant system.

Candidate delivery slices:

- Agent catalog: create, inspect, edit, duplicate, archive and version
  reusable definitions with role, discipline, instructions, skill references,
  model preferences, capability policy, output contract and budget.
- Team composition: create, edit and archive named specialist groups and
  cross-functional human/agent teams, reuse members across groups and save
  reviewed templates. Start with flat memberships.
- Assignment preview: select a team for a task, resolve eligible participants
  and dependencies, show scope, unavailable members, capability conflicts and
  advisory costs; permit human review and edits before approval.
- Execution integration: after applicable Neutron and C3 security gates,
  bind approved participant selections and exact definition/membership
  revisions to the existing execution graph. Enforce concurrency and budget
  limits, revocation, isolation, provenance and independent review.
- Shared team catalog: defer cross-workspace synchronization to C5 and its
  identity, tenant isolation, privacy and retention gates.

The initial C2 gate remains local and read-only toward external systems.
Demonstrate creation and versioning of definitions and flat groups in a
disposable fixture, an agent referenced by two specialist/delivery teams,
a mixed team, a reusable template, and a deterministic assignment preview.
Reject unavailable or unauthorized participants, duplicate memberships and
stale definitions; show unresolved ownership. Prove that membership does
not increase capabilities or satisfy human approvals. No execution follows
from a preview. Later C3 integration must demonstrate bounded runs, budget
enforcement, revocation and no cross-project context leakage.

Detailed schemas, persistence, lifecycle transitions, client views and
tests need phase-specific Design First approval. The builder is part of
the existing C2/C3/C5 milestones, not a new independent roadmap.

Project onboarding and settings: both new and existing project flows can
create or select existing teams, assign individual agents separately or in
combination, or skip setup. The agent editor supports description, prompts,
versioned skills, model/provider preferences and scoped policies. Preview
deduplicated effective membership and permissions; do not mutate a shared
definition from a local assignment. Include project configuration and
accessible parity in the C2 design and acceptance fixtures. See the
[workspace UX](../desktop/ENGINEERING_WORKSPACE_UX.md#future-project-agent-and-team-setup).

Agent intelligence refinement: agent definitions reference scoped memory
and learning policy, not private transcripts or credentials. C2 designs
memory scope and review controls; C3 integrates bounded retrieval and
reviewed learning with existing execution, and C5 governs shared memory
synchronization. Reuse the
[controlled learning plan](CONTROLLED_AGENT_LEARNING_ROADMAP.md#future-agent-intelligence-and-team-learning-extension)
and [persistent memory concept](../concepts/PERSISTENT_AGENT_MEMORY.md#future-agent-team-and-project-memory-scopes).
No separate memory authority or autonomous activation.

Handoff and adaptive team refinement: define concise versioned handoff
artifacts with done/next/open, artifact/evidence references, task and agent
execution identities, exact source revision, capability scope, context budget
and receiver acknowledgement. Reject stale, duplicate, unauthorized and
unresolved handoffs; do not transmit entire chats by default. A team chat
may render discussion but cannot replace the work graph or grant authority.
Allow reviewed proposals for role split/merge, reassignment, pause, archive
and restore; preserve history and independently revalidate affected
assignments and permissions. No automatic team mutation. Link the
[team intelligence increments](CONTROLLED_AGENT_LEARNING_ROADMAP.md#candidate-team-intelligence-increments).

### C3: bounded parallel work and integration

After C2 and the applicable Neutron mutation/security gates, design isolation
for simultaneous human and agent tasks (candidate: Git worktrees and scoped
sandboxes), base-revision checks, write-scope overlap detection, cancellation,
retries, lease recovery and explicit conflict resolution. Preserve host-only
approval and transaction semantics. Exit gate: independent tasks complete
without touching each other's work; conflicting or stale changes fail closed;
reviewed integration preserves provider authority.

#### Bounded code and test generation

After C1–C2 and the applicable Neutron and host mutation gates, demonstrate
one approved task producing a scoped code patch and a test proposal.
Generate tests against the accepted requirements and contracts, run allowed
checks through the existing harness and quality adapters, and capture exact
revision, results and provenance. Distinguish generated tests from executed
and independently verified tests. A passing test run alone does not approve
a change; missing checks, regressions or unauthorized edits block integration.
Use reviewed transactions and provider-authoritative CI evidence. The system
must not weaken tests or quality policy to obtain a passing outcome.

Additional C3 exit gate: a small two-developer/two-agent pilot completes
independent code and test tasks with traceability and reviewed handoffs;
a failing test or out-of-scope change is rejected. External write, merge
and deployment remain subject to their own separately approved gates.

#### Code Intelligence and human learning

Proposed complementary capability under C3/C4, not a dependency for the
existing delivery pilot. Reuse review artifacts, code knowledge providers,
Neutron bounded context, evidence, and the agentic harness. Follow the
[Engineering Academy concept](../concepts/PROJECT_DESIGN_AND_DEVELOPMENT_WORKSPACE.md#future-code-intelligence-and-engineering-academy).

- Start with read-only code/diff selection, source-bound explanation,
  evidence-based why, depth selection and follow-up questions.
- Add quiz and personal lesson records; support output prediction,
  conceptual questions and comparison of alternatives. No project mutation
  or approval from learning actions.
- Later add isolated practice tasks and independently validated test
  execution under separately approved harness/security limits.
- Extend explanation sources to architecture, contracts, tests and
  incident records. Optional external editor bridges need scope and
  privacy review; shared learning knowledge follows existing C5 gates.

Initial exit gate: a TypeScript fixture can explain a selected expression,
differentiate documented rationale from unknown rationale, cite exact
source revisions, and provide an answerable quiz. Detect changed code,
unauthorized paths, secrets, unavailable provider and misleading source
instructions. Show stale explanations as stale; no automatic code changes,
approval, hidden telemetry or private learning-history sharing. Later
practice gate proves sandbox isolation, execution limits and no production
credential access. Measure answer correctness, grounding, context cost
and accessibility. Do not equate quiz completion with engineering ability.

Each increment requires phase-specific Design First approval; the active
stabilization sequence and current C1–C6 gates are unchanged.

Architecture Live Sync refinement: under the existing C3/C4 proposal,
add a read-only TypeScript fixture linking source ranges and symbols to
approved design and observed graph nodes. Prove bidirectional selection,
many-to-many mappings, revision invalidation, unmapped and ambiguous
states, scope isolation and accessible optional split panes. An observed
code change may yield a drift finding, not an automatic design rewrite.
Defer file watching and automated graph refresh until separate performance
and security design. See the [workspace concept](../concepts/PROJECT_DESIGN_AND_DEVELOPMENT_WORKSPACE.md#future-architecture-live-sync).

### C4: quality and delivery evidence

After C1, connect the existing quality packs, harness, conformance and test
evidence with provider-authoritative checks, artifact identity, environment,
deployment outcome, health verification and rollback observation. Start
read-only and offline-capable; support explicit unknown and failed states.
Exit gate: one staged deployment can be traced to the exact approved revision
and test results; missing, stale or failed evidence never appears green.

#### Operational Duty Watch and safety

Extend C4 with the proposed
[operational Duty Watch](../concepts/PORTABLE_DUTY_WATCH_ADOPTION.md#engineering-duty-watch-and-operational-safety).
Reuse existing inspection, evidence, conformance, security and runtime
boundaries. C2 owns responsibility and delegation; C4 owns operational
evidence and read-only inspections; C5 owns optional shared watch state;
C6 and applicable runtime safety gates own separately authorized actions.

Candidate increments, each requiring phase-specific design and verification:

- Manual read-only rounds: configure scope and versioned checklists; collect
  existing Doctor, security, CI, agent and service evidence; record findings,
  missing data, responsible actor and acknowledged handover.
- Scheduled rounds: after scheduling/security design, support configurable
  morning/evening or other intervals, missed-run reporting, time zones,
  cancellation, deduplication and bounded retries; no hidden background
  service or guarantee while a local host is offline.
- Continuous alert intake: use existing provider monitoring, explicit
  threshold policies, freshness and severity, deduplicate alerts, route
  incidents to accountable roles, and require evidence before resolution.
- Local safety guards: deterministic enforcement independent of model output;
  preserve runtime capability limits and add only separately approved,
  bounded pause/cancel and emergency stop behaviors with verified recovery.
- Preventive maintenance and shared watch: propose reviewed follow-up tasks
  from recurring findings; optional cross-workspace state follows C5.
- External protection: observe provider-native circuit breakers and recovery
  first; separately designed C6 integrations may consider narrow, explicitly
  preauthorized protective actions. No general production remediation grant.

Initial C4 exit gate: a disposable fixture demonstrates a normal round,
a stale/missing observation, a threshold violation, an acknowledged handover,
an unresolved incident and a reviewed maintenance proposal. No production
writes. Subsequent gates test missed/duplicate rounds, clock changes, stale
and replayed alerts, alert storms, unavailable providers, budget overruns,
unauthorized actions, partial failure, cancellation, recovery, privacy and
client parity. An AI agent cannot clear an alarm or bypass a safety guard.

### C5: optional shared coordination

After the enterprise identity/security prerequisites in phase 9 and C2,
design authenticated, opt-in team synchronization with repository/tenant
isolation, minimal disclosure, versioned events, offline reconciliation,
revocation, retention and auditable conflict handling. No private memory or
credentials are shared by default. Exit gate: two authorized workspaces see
consistent shared task and review state across reconnects; unauthorized
access, replay and cross-tenant leakage are rejected.

### C6: separately approved delivery actions

Only after C4 and the relevant security and identity gates, consider
prepare/preview/approve/revalidate/apply operations for a specific CI/CD
provider and environment. Provider policy and protected environments remain
authoritative. Production actions require an independent explicit human
authorization, least privilege, exact artifact/environment binding,
idempotency, audit, post-deployment checks and a separately reviewed recovery
or rollback procedure. Exit gate: a sandbox-only pilot proves denial,
staleness, partial failure and recovery before any production capability is
considered. No autonomous release, deployment or merge.

### Pilot and quality gates

The [Meridian local traceability pilot](../designs/meridian-local-traceability/SYSTEM_DESIGN.md)
proposes the first C1 milestone in one local repository. It defines the
requirements-to-review evidence path, test plan and handoff for later
C2–C4 work. Implementation requires explicit Design First approval and the
existing stabilization and enterprise prerequisites. Cloud data and cloud
execution are deferred. C5 and C6 carry the optional future directions.

Use a small cross-functional feature: a product owner supplies acceptance
criteria, a developer approves the design, two developers and two agents
work on separate dependency-aware tasks, and an independent reviewer checks
the changes. Capture CI and staging evidence and a post-deployment result.
In the initial pilot all external operations are read-only; simulated
execution is explicitly labeled until the relevant execution gates pass.

Test deterministic contracts and client parity, stale base revisions,
duplicate events, concurrent claims, cancellations, lost leases, provider
outages, missing evidence, unauthorized cross-project access, self-approval,
and failed deployment/rollback observation. Include accessibility and
keyboard operation for shared work views. Track risk and cost in the
phase-specific design; avoid scoring individual employees.

The first delivery decision remains a narrow read-only pilot after the
current stabilization/release gates. Local-only collaboration is preferred
before selecting shared storage or a hosted service.

## Pilot scenarios

### Scenario 1: cross-functional frontend change

A checkout UI change requires frontend review, design review, accessibility
validation, CI, and product confirmation. Security is included only when a
payment or authentication boundary changes.

### Scenario 2: backend contract change

An API or event contract change requires service-owner review, affected consumer
teams, migration evidence, and architecture review when compatibility risk is
high.

### Scenario 3: data or model change

A dataset, schema, feature, or model change requires data ownership, privacy,
evaluation, reproducibility, and rollback evidence without exposing sensitive
payloads in notifications.

### Scenario 4: organization absence and delegation

A required owner is unavailable. A reviewed, time-bounded delegate receives the
action. The system explains the delegation source and expiry without disclosing
private leave details.

### Scenario 5: unresolved ownership

No valid owner exists for an affected scope. The work is marked blocked or
requires an explicit waiver. It is not silently routed to the highest manager.

## Acceptance criteria

The increment is enterprise-credible when:

- organization structure supports graphs and matrix teams, not only trees;
- title, responsibility, ownership, permission, approval, and execution remain
  separate;
- one pull-request case routes cross-functional actions deterministically;
- every route is explainable and source-attributed;
- self-approval, circular routes, expired delegation, and missing ownership are
  detected;
- provider state remains authoritative for provider-owned actions;
- notifications are deduplicated, actionable, configurable, and revocable;
- no employee productivity scoring or covert monitoring exists;
- local, self-hosted, and managed trust boundaries are documented;
- CLI, Desktop, TUI, daemon, MCP, and hosted clients share one resolver and one
  protocol result;
- all external writes use prepare, preview, explicit approval, revalidation,
  idempotency, audit, and truthful error reporting.

## Non-goals

This plan does not authorize:

- implementing a hidden employee-monitoring product;
- automatic manager-chain escalation for every change;
- automatic approval, merge, deployment, release, or publication;
- treating a title as a permission grant;
- replacing provider branch protection or review state;
- inferring an organization chart from commits;
- sending notifications without an explicit connection and policy;
- mandatory hosted storage;
- unrestricted cross-repository or organization access;
- opaque AI-generated routing or compliance decisions.
