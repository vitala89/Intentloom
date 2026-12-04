# Intentloom documentation

This is the documentation index and the architecture source-of-truth map.
Start here before designing, implementing, or refactoring.

## Source of truth

| Concern                                               | Canonical document                                                                          |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| Current repository structure and dependency direction | [Architecture](architecture/ARCHITECTURE.md)                                                |
| Domain language                                       | [Domain modeling](governance/DOMAIN_MODELING.md)                                            |
| Engineering boundaries and safety                     | [Engineering principles](governance/ENGINEERING_PRINCIPLES.md)                              |
| File budgets, decomposition, and testing              | [Code quality standards](governance/CODE_QUALITY_STANDARDS.md)                              |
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
| Operational state                                     | [Project state](../PROJECT_STATE.md) and [Duty Watch](../DUTY_WATCH.md)                     |

`DDD_ARCHITECTURE.md`, `UBIQUITOUS_LANGUAGE.md`, `ARCHITECTURE_GUIDELINES.md`,
`BACKEND_ARCHITECTURE.md`, `FRONTEND_ARCHITECTURE.md`, `CODE_STYLE.md`, and
`AGENT_DEVELOPMENT_RULES.md` are not separate sources of truth. Those concerns
belong to the documents above.

## Designs

Architecture stabilization R1 to R4 is complete. The active program is the
[packages stabilization plan](architecture/PACKAGES_STABILIZATION_PLAN.md).
Current status is in [`PROJECT_STATE.md`](../PROJECT_STATE.md); this index
only links documents. Earlier status text from this page is in the
[archive](archive/packages-stabilization/docs-readme-status-until-2026-12-05.md).

Each Design First task has its own folder under `designs/`.

| Task     | Design                                                                                                                |
| -------- | --------------------------------------------------------------------------------------------------------------------- |
| P1G.3    | [Foundation workshop dependency cycle](designs/p1g3-foundation-workshop-cycle/SYSTEM_DESIGN.md)                       |
| P1H.1    | [Persistent memory extraction](designs/p1h1-persistent-memory/SYSTEM_DESIGN.md)                                       |
| P1H.2    | [Agent Session extraction](designs/p1h2-agent-session/SYSTEM_DESIGN.md)                                               |
| P1H.3    | [Skill Catalog and Proposals extraction](designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md)                       |
| P1H.4    | [Security Findings and SARIF Import extraction](designs/p1h4-security-findings-sarif/SYSTEM_DESIGN.md)                |
| P1H.5    | [Security Policy and Sandbox extraction](designs/p1h5-security-policy-sandbox/SYSTEM_DESIGN.md)                       |
| P1H.6    | [Continuous Security Audit extraction](designs/p1h6-continuous-security-audit/SYSTEM_DESIGN.md)                       |
| P1H.7    | [Interactive Workspace read model extraction](designs/p1h7-interactive-workspace-read-model/SYSTEM_DESIGN.md)         |
| P1I.1    | [Generated-file transaction extraction](designs/p1i1-generated-file-transaction/SYSTEM_DESIGN.md)                     |
| P1I.2    | [Project Lifecycle extraction](designs/p1i2-project-lifecycle/SYSTEM_DESIGN.md)                                       |
| P1I.3    | [Existing Project Adoption extraction](designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md)                       |
| P1J      | [Legacy Neutron helper ownership](designs/p1j-legacy-neutron-helpers/SYSTEM_DESIGN.md)                                |
| P1K      | [Remaining application barrel completion (program design)](designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md) |
| P1K.7    | [Security adapter execution](designs/p1k7-security-adapter-execution/SYSTEM_DESIGN.md)                                |
| P1K.9    | [Workspace proposal lifecycle](designs/p1k9-workspace-proposal-lifecycle/SYSTEM_DESIGN.md)                            |
| P1K.10   | [Project root and timeline](designs/p1k10-project-root-timeline/SYSTEM_DESIGN.md)                                     |
| P1K.11   | [Feature planning extraction](designs/p1k11-feature-planning/SYSTEM_DESIGN.md)                                        |
| P1K.12   | [Pack update planning](designs/p1k12-pack-update-planning/SYSTEM_DESIGN.md)                                           |
| P1K.13   | [Workspace composition bindings](designs/p1k13-workspace-composition/SYSTEM_DESIGN.md)                                |
| Meridian | [Local traceability pilot](designs/meridian-local-traceability/SYSTEM_DESIGN.md)                                      |

## How this tree is organized

- [Architecture](architecture/ARCHITECTURE.md) — current structure and ownership.
- [Governance](governance/) — principles, domain language, quality, and agent workflow.
- [Decisions](decisions/) — accepted ADRs. Historical decisions stay historical.
- [Roadmap](../ROADMAP.md) and [docs/roadmap/](roadmap/) — current planning. Active plans stay here.
- [Releases](releases/) and [dogfooding records](releases/dogfooding/) — what shipped and what was exercised.
- [Archive](archive/implementation-plans/README.md) — historical implementation plans. Not current authority.
- [Roadmap archive](archive/roadmap/README.md) — completed roadmap plans and reviews. Not current authority.
- [Duty Watch archive](journal/duty-watch/README.md) — older Duty Watch entries by month. Not current authority.
- [Project State archive](journal/project-state/2026-12-04.md) — the full earlier `PROJECT_STATE.md`. Not current authority.
- Guides, reference, concepts, specs, desktop, compatibility, audits, security, and journal remain beside those categories.

## Start here

- [Getting Started](guides/GETTING_STARTED.md)
- [Release state](releases/RELEASE_STATE.md)
- [v0.5 readiness audit](audits/V0_5_RELEASE_READINESS.md)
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
- [Desktop v0.6 implementation plan](archive/roadmap/DESKTOP_V0_6_IMPLEMENTATION_PLAN.md)
- [Project Design and Development Workspace](concepts/PROJECT_DESIGN_AND_DEVELOPMENT_WORKSPACE.md)
- [Engineering Workspace Implementation Plan](archive/roadmap/ENGINEERING_WORKSPACE_IMPLEMENTATION_PLAN.md)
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
- [Neutron Mutation Slice 3 Security Review](archive/roadmap/NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md)
- [Neutron N6 Desktop Read-Only Brief](roadmap/NEUTRON_N6_DESKTOP_READONLY_BRIEF.md)
- [Persistent Agent Memory](concepts/PERSISTENT_AGENT_MEMORY.md)
- [Controlled Agent Learning and Procedural Memory](concepts/CONTROLLED_AGENT_LEARNING_AND_PROCEDURAL_MEMORY.md)
- [Security Analysis and Remediation](concepts/SECURITY_ANALYSIS_AND_REMEDIATION.md)
- [Memory and Security Roadmap](roadmap/MEMORY_AND_SECURITY_ROADMAP.md)
- [Controlled Agent Learning Roadmap](roadmap/CONTROLLED_AGENT_LEARNING_ROADMAP.md)
- [Public Monorepo Evolution Plan](roadmap/PUBLIC_MONOREPO_EVOLUTION_PLAN.md)

## Future Ideas / Long-Term Vision

Notes in this section are not milestones and are not approved for
implementation. They do not change the active roadmap.

- [Project Sable](concepts/PROJECT_SABLE.md) — a possible later platform
  direction. Status: FUTURE IDEA — NOT APPROVED FOR IMPLEMENTATION.

## Inloom development studio

[Inloom documentation](inloom/README.md) is the scope-specific index for the
proposed optional editor, technology evaluation, performance and delivery
gates. Repository-wide architecture and governance remain authoritative.

## Repository governance

- [Contributing guide](../CONTRIBUTING.md)
- [Engineering lifecycle](governance/ENGINEERING_LIFECYCLE.md)
- [Accessibility](governance/ACCESSIBILITY.md)
- [Security policy](../SECURITY.md)
- [Project roadmap](../ROADMAP.md)

The public documentation site is built with VitePress and deployed to GitHub Pages through [.github/workflows/docs.yml](../.github/workflows/docs.yml).

## Design First and diagram sources

[Design-first policy](governance/DESIGN_FIRST_POLICY.md) defines approval gates and diagram conventions. New task designs use `designs/<task-slug>/` for editable Excalidraw (`.excalidraw` plus `.svg`), diagrams.net (`.drawio` plus `.svg`) and/or Mermaid (`.md`/`.mmd`). Use only necessary tools; existing approved designs need not be relocated or duplicated.

[P1G.3 Foundation workshop cycle](designs/p1g3-foundation-workshop-cycle/SYSTEM_DESIGN.md) is the approved design (PR #591). Implementation is merged as PR #596 (`488067af1d39a614e718660944c7f3ae030b1be7`).

[P1H.1 Persistent memory extraction](designs/p1h1-persistent-memory/SYSTEM_DESIGN.md) is the approved design (PR #597, `eeda24d7bfba504d5ea6c7a781a6a054117a8a15`). Implementation is merged as PR #598 (`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). [P1H.2 Agent Session extraction](designs/p1h2-agent-session/SYSTEM_DESIGN.md) is the approved design (PR #599, `ff7cb79329f403220aa4b369eede4cb8f06e591b`). Implementation is merged as PR #600 (`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). [P1H.3 Skill Catalog and Proposals extraction](designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md) is the approved design (PR #601, `6b387a34c221f967a15ef670d53bea9b76e40828`). P1H.3a catalog read is merged as PR #602 (`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b proposal store and evaluation is merged as PR #603 (`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c skill mutation and procedural memory is merged as PR #604 (`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully implemented. [P1H.4 Security Findings and SARIF Import extraction](designs/p1h4-security-findings-sarif/SYSTEM_DESIGN.md) is the approved design (PR #605, `6a9d0d26015caa857c19d0d22415904d832ad818`). P1H.4a finding store and coverage is merged as PR #606 (`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b SARIF import is merged as PR #607 (`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully implemented. [P1H.5 Security Policy and Sandbox extraction](designs/p1h5-security-policy-sandbox/SYSTEM_DESIGN.md) is the approved design (PR #608, `1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). P1H.5a policy, baseline, and comparison is merged as PR #609 (`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`). P1H.5b sandbox policy and evaluation is merged as PR #610 (`2c0749dce9a31976195277971d6fb35fe663cd31`). P1H.5 is fully implemented. [P1H.6 Continuous Security Audit extraction](designs/p1h6-continuous-security-audit/SYSTEM_DESIGN.md) is the approved design (PR #611, `52b34c8b202cb07ab30c4f3e991dbce3815510a4`). Implementation is merged as PR #612 (https://github.com/vitala89/Intentloom/pull/612, `b80614d5d65fbdbd9cbc4831a6593ead6b155280`). P1H.6 is fully implemented. [P1H.7 Interactive Workspace read model extraction](designs/p1h7-interactive-workspace-read-model/SYSTEM_DESIGN.md) is the approved design (PR #613, `017cb370cf4329a96d723cd83721acbb175f1827`). Implementation is merged as PR #614 (https://github.com/vitala89/Intentloom/pull/614, `e07fddccbc771e415bc1d9056051edb9e00b4d58`). Its feasibility verdict is C: the approved dependency-injection seam is implemented. P1H is complete. [P1I.1 Generated-file transaction extraction](designs/p1i1-generated-file-transaction/SYSTEM_DESIGN.md) is the approved design (PR #615, `8bc9e07c74beb701adaae9e30dacb6aec252b58f`). Its feasibility verdict is C: composition-root dispatch with leaf-owned transaction contracts. Implementation is merged as PR #616 (`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). `synchronizeGeneratedFiles` stays on the application package root. [P1I.2 Project Lifecycle extraction](designs/p1i2-project-lifecycle/SYSTEM_DESIGN.md) is the approved design (PR #617, `e3585e8eb5f4b58bb42482e249430654375dee5b`). Its feasibility verdict is B+C: leaf-owned lifecycle contracts and operations, with one composition-root binding for `synchronizeGeneratedFiles`. Implementation is merged as PR #618 (https://github.com/vitala89/Intentloom/pull/618, `1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete. [P1I.3 Existing Project Adoption extraction](designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md) is merged as PR #620 (`e93f6b9efdba11d1dd1cd98ed7072a801595320b`). Its feasibility verdict is B. Implementation A is merged as PR #621 (https://github.com/vitala89/Intentloom/pull/621, `527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Implementation B, the Approved Apply type-import retarget, is merged as PR #622 (https://github.com/vitala89/Intentloom/pull/622, `d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete. Measured import-only cycles are the Neutron mutation trio only. Measured re-export cycles are sizes 4, 27, and 3. [P1J legacy Neutron helper ownership](designs/p1j-legacy-neutron-helpers/SYSTEM_DESIGN.md) is merged as design PR #623 (https://github.com/vitala89/Intentloom/pull/623, `8a44e342f4001bbdc7d7196f66200269af0689b7`). That design file still uses its design-stage wording that Option C was a proposal. The approved implementation decision is Option C, at `packages/application/src/workspace/legacy-subagent-task-record.ts`, with `syncLocalWorkspaceState` remaining on `index.ts`. The implementation is merged as PR #626 (https://github.com/vitala89/Intentloom/pull/626, `5efc30a0ae21525312425e69ef82ccd30e138c8a`). Later measurements and P1K status are in the source-of-truth section above. Symlink following and caller-supplied task-id traversal inside the project root remain unresolved. P1 is not complete. Undo U4 and Desktop Undo U5 have not started.
