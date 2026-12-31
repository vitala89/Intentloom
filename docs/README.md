# Intentloom documentation

This is the documentation index and the architecture source-of-truth map.
Agents follow the tiered reading list in [`AGENT_START_HERE.md`](../AGENT_START_HERE.md),
then use this index to resolve a document the list names.

## Source of truth

| Concern                                               | Canonical document                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Current repository structure and dependency direction | [Architecture](architecture/ARCHITECTURE.md)                                                |
| Domain language                                       | [Domain modeling](governance/DOMAIN_MODELING.md)                                            |
| Engineering boundaries and safety                     | [Engineering principles](governance/ENGINEERING_PRINCIPLES.md)                              |
| File budgets, decomposition, and testing              | [Code quality standards](governance/CODE_QUALITY_STANDARDS.md)                              |
| Naming conventions                                    | [Naming conventions](governance/NAMING_CONVENTIONS.md)                                      |
| Desktop and React                                     | [React best practices](governance/REACT_BEST_PRACTICES.md)                                  |
| Agent workflow                                        | [AI agent workflow](governance/AI_AGENT_WORKFLOW.md)                                        |
| Repository engineering lifecycle                      | [Engineering lifecycle](governance/ENGINEERING_LIFECYCLE.md)                                |
| Task triage                                           | [Agent task triage](governance/AGENT_TASK_TRIAGE_POLICY.md)                                 |
| Design-before-implementation gate                     | [Design-first policy](governance/DESIGN_FIRST_POLICY.md)                                    |
| Accessibility of user-facing interfaces               | [Accessibility](governance/ACCESSIBILITY.md)                                                |
| Size limits for state and handoff records             | [Documentation boundaries](governance/DOCUMENTATION_BOUNDARIES.md)                          |
| Release readiness and publication                     | [Release process](releases/RELEASE_PROCESS.md)                                              |
| Accepted decisions                                    | [ADRs](decisions/)                                                                          |
| Product scope                                         | [Roadmap](../ROADMAP.md) and current [roadmap material](roadmap/NEUTRON_RUNTIME_ROADMAP.md) |
| Current state                                         | [Project state](../PROJECT_STATE.md)                                                        |
| Handoff log                                           | [Duty Watch](../DUTY_WATCH.md)                                                              |

`DDD_ARCHITECTURE.md`, `UBIQUITOUS_LANGUAGE.md`, `ARCHITECTURE_GUIDELINES.md`,
`BACKEND_ARCHITECTURE.md`, `FRONTEND_ARCHITECTURE.md`, `CODE_STYLE.md`, and
`AGENT_DEVELOPMENT_RULES.md` are not separate sources of truth. Those concerns
belong to the documents above.

The status narrative that listed commit identifiers, pull request numbers,
and measured line counts is kept unchanged in
[the documentation index status record](journal/docs-index-status.md).
It is history, not current authority.

## How this tree is organized

- [Architecture](architecture/ARCHITECTURE.md) — current structure and ownership.
- [Packages stabilization](architecture/packages-stabilization/README.md) — phase index for the packages program.
- [Validator stabilization design](designs/validator-stabilization/SYSTEM_DESIGN.md) — accepted P3 design. The gate audit merged in PR #803. P3 is complete.
- [CLI stabilization design](designs/cli-stabilization/SYSTEM_DESIGN.md) — merged P4 design. C4.7 merged in PR #815. C4.8 is implemented on the session-decomposition branch and awaits review. Remaining C4 families and C5 wait for Owner instruction.
- [Skill Mutation Plan Integrity](designs/skill-mutation-plan-integrity/SYSTEM_DESIGN.md) — approved design merged in PR #816. Implementation evidence is in section 14.
- [Governance](governance/) — principles, domain language, quality, and agent workflow.
- [Decisions](decisions/) — accepted ADRs. Historical decisions stay historical.
- [Roadmap](../ROADMAP.md) and [docs/roadmap/](roadmap/) — current planning. Active plans stay here.
- [Releases](releases/) and [dogfooding records](releases/dogfooding/) — what shipped and what was exercised.
- [Archive](archive/implementation-plans/README.md) — historical implementation plans. Not current authority.
- [Archived v0.2 plans](archive/plans/README.md) — historical plans previously tracked under `docs/plans/`. Not current authority. `docs/plans/` stays ignored for local plans.
- [Archived v0 readiness audits](archive/audits/README.md) — historical v0.1 through v0.5 readiness records. Not current authority.
- [Duty Watch archive](journal/duty-watch/README.md) — older Duty Watch entries by month. Not current authority.
- [Project State archive](journal/project-state/2026-12-04.md) — the full earlier `PROJECT_STATE.md`. Not current authority.
- [Proposed directions](vision/README.md) — unimplemented product directions. Not implementation authority.
- Guides, reference, concepts, specs, desktop, compatibility, audits, security, and journal remain beside those categories.

## Start here

- [Getting Started](guides/GETTING_STARTED.md)
- [Release state](releases/RELEASE_STATE.md)
- [v0.5 readiness audit](archive/audits/V0_5_RELEASE_READINESS.md)
- [v1.0 readiness audit](releases/V1_0_READINESS_AUDIT.md)
- [v1.0 support policy](releases/SUPPORT_POLICY_V1.md)
- [CLI reference](reference/CLI.md)
- [Configuration and schemas](reference/SCHEMAS.md)
- [Tool adapters](guides/TOOL_ADAPTERS.md)
- [Existing project adoption](guides/EXISTING_PROJECT.md)
- [Generated files](reference/GENERATED_FILES.md)
- [Compatibility matrix](compatibility/COMPATIBILITY_MATRIX.md)
- [Migration guide](releases/MIGRATION_GUIDE.md)

## Product and platform directions

- [Desktop documentation](desktop/README.md)
- [Desktop v0.6 implementation plan](roadmap/DESKTOP_V0_6_IMPLEMENTATION_PLAN.md)
- [Project Design and Development Workspace](concepts/PROJECT_DESIGN_AND_DEVELOPMENT_WORKSPACE.md)
- [Engineering Workspace Implementation Plan](roadmap/ENGINEERING_WORKSPACE_IMPLEMENTATION_PLAN.md)
- [Engineering Workspace Principles](governance/ENGINEERING_WORKSPACE_PRINCIPLES.md)
- [Core and Client Parallel Development Protocol](governance/CORE_CLIENT_PARALLEL_DEVELOPMENT_PROTOCOL.md)
- [Engineering Workspace Desktop, CLI, and TUI UX](desktop/ENGINEERING_WORKSPACE_UX.md)
- [Project Connection, Evidence, and MCP](concepts/PROJECT_CONNECTION_EVIDENCE_AND_MCP.md)
- [Interactive Surfaces and Agent Workspace](concepts/INTERACTIVE_SURFACES_AND_AGENT_WORKSPACE.md)
- [Engineering Process Intelligence](concepts/ENGINEERING_PROCESS_INTELLIGENCE.md)
- [Engineering Assessments and Evidence-backed Audit Reports](concepts/ENGINEERING_ASSESSMENTS_AND_AUDIT_REPORTS.md)
- [Engineering Assessments Implementation Plan](roadmap/ENGINEERING_ASSESSMENTS_IMPLEMENTATION_PLAN.md)
- [Engineering Assessment Principles](governance/ENGINEERING_ASSESSMENT_PRINCIPLES.md)
- [Project Guardian and Canonical Workspace](concepts/PROJECT_GUARDIAN_AND_CANONICAL_WORKSPACE.md)
- [Project Bootstrap, Guardian, and Interactive CLI Plan](roadmap/PROJECT_BOOTSTRAP_GUARDIAN_AND_INTERACTIVE_CLI_PLAN.md)
- [Project Inception and Blueprints](concepts/PROJECT_INCEPTION_AND_BLUEPRINTS.md)
- [Project Inception and Scaffolding Plan](roadmap/PROJECT_INCEPTION_AND_SCAFFOLDING_PLAN.md)
- [Foundation Workshop and Evolutionary Architecture](concepts/FOUNDATION_WORKSHOP_AND_EVOLUTIONARY_ARCHITECTURE.md)
- [Foundation Workshop Implementation Plan](roadmap/FOUNDATION_WORKSHOP_IMPLEMENTATION_PLAN.md)
- [Foundation-First Development Principles](governance/FOUNDATION_FIRST_DEVELOPMENT_PRINCIPLES.md)
- [AI Model Routing and Effort Profiles](concepts/AI_MODEL_ROUTING_AND_EFFORT_PROFILES.md)
- [Nx Incremental Adoption Plan](roadmap/NX_INCREMENTAL_ADOPTION_PLAN.md)
- [Project Inception, Model, and Nx Principles](governance/PROJECT_INCEPTION_MODEL_AND_NX_PRINCIPLES.md)
- [Engineering Quality Packs and Checker Adapters](concepts/ENGINEERING_QUALITY_PACKS_AND_CHECKER_ADAPTERS.md)
- [Engineering Quality Packs, Marketplace, and Graph Plan](roadmap/ENGINEERING_QUALITY_PACKS_MARKETPLACE_AND_GRAPH_PLAN.md)
- [Engineering Quality Pack and Marketplace Principles](governance/ENGINEERING_QUALITY_PACK_AND_MARKETPLACE_PRINCIPLES.md)
- [Agent Session History and Memory Experience](concepts/AGENT_SESSION_HISTORY_AND_MEMORY_EXPERIENCE.md)
- [Agent Session History and Memory Implementation Plan](roadmap/AGENT_SESSION_HISTORY_AND_MEMORY_IMPLEMENTATION_PLAN.md)
- [Enterprise Team Coordination and Approval Graph](concepts/ENTERPRISE_TEAM_COORDINATION_AND_APPROVAL_GRAPH.md)
- [Enterprise Team Workflow and Notifications Plan](roadmap/ENTERPRISE_TEAM_WORKFLOW_AND_NOTIFICATIONS_PLAN.md)
- [Enterprise Coordination Principles](governance/ENTERPRISE_COORDINATION_PRINCIPLES.md)
- [Neutron Model Strategy](concepts/NEUTRON_MODEL_STRATEGY.md)
- [Neutron Runtime Roadmap](roadmap/NEUTRON_RUNTIME_ROADMAP.md)
- [Neutron N3 Context Assembly Brief](roadmap/NEUTRON_N3_CONTEXT_ASSEMBLY_BRIEF.md)
- [Neutron N5 Executable Task Graph Brief](roadmap/NEUTRON_N5_EXECUTABLE_TASK_GRAPH_BRIEF.md)
- [Neutron Mutation Routing Brief](roadmap/NEUTRON_MUTATION_ROUTING_BRIEF.md)
- [Neutron Mutation Slice 3 Security Review](roadmap/NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md)
- [Neutron N6 Desktop Read-Only Brief](roadmap/NEUTRON_N6_DESKTOP_READONLY_BRIEF.md)
- [Persistent Agent Memory](concepts/PERSISTENT_AGENT_MEMORY.md)
- [Controlled Agent Learning and Procedural Memory](concepts/CONTROLLED_AGENT_LEARNING_AND_PROCEDURAL_MEMORY.md)
- [Security Analysis and Remediation](concepts/SECURITY_ANALYSIS_AND_REMEDIATION.md)
- [Memory and Security Roadmap](roadmap/MEMORY_AND_SECURITY_ROADMAP.md)
- [AI Infrastructure Assurance](roadmap/AI_INFRASTRUCTURE_ASSURANCE_PLAN.md)
- [Controlled Agent Learning Roadmap](roadmap/CONTROLLED_AGENT_LEARNING_ROADMAP.md)
- [Public Monorepo Evolution Plan](roadmap/PUBLIC_MONOREPO_EVOLUTION_PLAN.md)

## Proposed directions

[Proposed directions](vision/README.md) indexes unimplemented product
directions, including Inloom and Project Sable. Those notes are not
milestones and do not change the active roadmap. Repository-wide architecture
and governance remain authoritative.

## Repository governance

- [Contributing guide](../CONTRIBUTING.md)
- [Engineering lifecycle](governance/ENGINEERING_LIFECYCLE.md)
- [CI/CD optimization design](designs/ci-cd-optimization/SYSTEM_DESIGN.md)
- [macOS runner stabilization design](designs/ci-macos-runner-stabilization/SYSTEM_DESIGN.md)
- [Accessibility](governance/ACCESSIBILITY.md)
- [Agent token tooling](guides/AGENT_TOKEN_TOOLING.md) — optional local tools that reduce agent token use.
- [Security policy](../SECURITY.md)
- [Project roadmap](../ROADMAP.md)

The public documentation site is built with VitePress and deployed to GitHub Pages through [.github/workflows/docs.yml](../.github/workflows/docs.yml).

## Design First and diagram sources

[Design-first policy](governance/DESIGN_FIRST_POLICY.md) defines approval gates and diagram conventions. New task designs use `designs/<task-slug>/` for editable Excalidraw (`.excalidraw` plus `.svg`), diagrams.net (`.drawio` plus `.svg`) and/or Mermaid (`.md`/`.mmd`). Use only necessary tools; existing approved designs need not be relocated or duplicated.
