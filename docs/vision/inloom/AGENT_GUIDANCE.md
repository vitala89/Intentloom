# Inloom agent guidance

Status: proposed scope-specific instructions; repository governance prevails.

Before working on Inloom, read root AGENTS.md, AGENT_START_HERE.md,
PROJECT_STATE.md, Duty Watch and the canonical governance documents.
Read this folder's architecture, technology evaluation, performance and
roadmap. Verify current main, active milestone and relevant CI; do not
assume an old handover authorizes implementation.

Perform mandatory triage, name the environment and recommended model
and effort, define stop condition and applicable skills. Follow Design
First, including dependency, data-flow, sequence and failure/recovery
diagrams in the canonical design folder. Identify source revisions,
ownership, security/privacy, accessibility, performance, compatibility,
rollback, test strategy and alternatives. Get the required approval.

Do not create a second agent runtime, memory store, graph authority,
extension marketplace, approval engine or generic shell bridge.
Keep document contracts independent of the selected renderer. Do not
copy private legacy source or upstream code without explicit publication
and license review. No automatic dependency installs or renderer choice
by reputation. Manual editing must remain available offline; agent
writes remain governed by existing transaction and review boundaries.

Use minimal independently reviewable changes and existing package
boundaries. Run pinned formatting, staged checks, diff checks and full
verification before pushing; record actual benchmark/test outcomes, not
estimates presented as evidence. Update canonical state and Duty Watch,
request independent PR review, and leave merging to the owner. If a
required check cannot run, report that limitation and do not claim readiness.
