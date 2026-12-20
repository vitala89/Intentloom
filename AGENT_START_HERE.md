# Intentloom Agent Entry Point

This file is the only mandatory reading list for every agent and contributor.
Do not keep a second list in `AGENTS.md`, `.cursor/rules/`, or another
document. `AGENTS.md` states standing obligations. It is not a startup index.
If you opened `AGENTS.md` first, follow this list and do not restart it.

Do not begin implementation from the user prompt alone. The documentation
index is `docs/README.md`. Use it to resolve a document this list names. Do
not substitute guessed filenames or rules remembered from another repository.

## Always

Read these before planning or editing any task:

1. `PROJECT_STATE.md` for the phase and active milestone.
2. In `DUTY_WATCH.md`, the latest entry under "Watch entries". Leave older
   entries unread unless this task needs them. Present state is in
   `PROJECT_STATE.md`, read above.
3. `docs/governance/NAMING_CONVENTIONS.md`, including
   [Source layout](docs/governance/NAMING_CONVENTIONS.md#source-layout).
4. The budget and test checklists in
   `docs/governance/CODE_QUALITY_STANDARDS.md`: sections "3. Code size
   budgets" and "4. Function and method budgets", and section "5.
   Testability requirements" through its opening checklist. Stop before
   "Test planning before implementation".
5. `AGENTS.md` for standing obligations. It does not contain a reading list.

## By scope

Read the rows that match the task. Skip the rest.

- Writing, fixing, or refactoring code: `.agents/skills/ponytail/SKILL.md` at
  its default `full` level. Make the smallest complete change: reuse what the
  repository already has, add no abstraction, option, or dependency nobody
  asked for, and still finish every caller, test, and fixture the change
  touches. It never relaxes `AGENTS.md`, the quality budgets, the test
  requirements, or Design First.
- Packages, architecture, or domain behavior:
  `docs/architecture/ARCHITECTURE.md` and
  `docs/governance/DOMAIN_MODELING.md`.
- Desktop UI: `docs/governance/REACT_BEST_PRACTICES.md` and
  `docs/governance/ACCESSIBILITY.md`.
- A new feature, an integration, or a boundary change:
  `docs/governance/DESIGN_FIRST_POLICY.md`.
- Commits and pull requests: the Authorship transition in
  `docs/governance/ENGINEERING_LIFECYCLE.md`, and
  `.agents/skills/write-pull-request/SKILL.md`.
- Non-trivial routing: `docs/governance/AGENT_TASK_TRIAGE_POLICY.md`. Print
  its verdict before planning or editing. Do not copy the rubric.

## On demand

Read these only when the task needs them:

- The rest of `docs/governance/ENGINEERING_LIFECYCLE.md` (SWOT, RACI, RAID,
  and planning).
- Other governance documents, including
  `docs/governance/ENGINEERING_PRINCIPLES.md` and
  `docs/governance/AI_AGENT_WORKFLOW.md`.
- The specification, ADRs, roadmap, package docs, and code for this task.

## Required opening check

Before changing files, record:

- the current project phase and active milestone;
- the latest Duty Watch entry;
- how the task fits the roadmap;
- which canonical documents from the tiers above apply;
- which architectural boundaries and dependency direction the task may affect;
- the owning language terms when domain behavior changes;
- the current size of touched implementation files, the budgets in the Always
  tier, and the extraction point for any oversized file;
- the technology guidance and tests this scope requires;
- whether an unanswered durable architecture choice needs an ADR or an
  explicit maintainer decision;
- whether grilling applies (new design, competing approaches, architecture, or
  Ambiguity = 2) per `docs/governance/MATT_POCOCK_SKILLS_ADOPTION.md`.

If `PROJECT_STATE.md` or `DUTY_WATCH.md` conflicts with Git history, pull
requests, tests, or CI, treat that evidence as truth and correct the stale
record in the same task.

## Required closing check

A task is complete only when the agent has:

- implemented or documented the requested change;
- run the relevant validation and reviewed the diff;
- followed the canonical documents for this scope, or recorded an accepted
  decision that changes them;
- kept new or substantially changed files inside the code-quality budgets, or
  recorded an approved exception;
- avoided growth of an oversized file, or recorded the decomposition follow-up;
- updated `PROJECT_STATE.md` when durable state changed;
- updated `DUTY_WATCH.md` with the handoff;
- updated roadmap, ADR, migration, or changelog documents when they apply;
- used atomic commits and the repository hooks or the same commands;
- opened the pull request with the repository workflow.

Never claim completion without evidence. Never invent completed milestones,
test results, versions, pull requests, or repository state.

## Diagram preflight

For a new feature, an integration, or a boundary change, follow
`docs/governance/DESIGN_FIRST_POLICY.md` before production code. The
behavior-preserving refactor track in that policy is in force. Its status
is Accepted by the Project Owner on 2026-12-05.
