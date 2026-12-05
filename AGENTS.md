# Intentloom repository guidance

This file is the default instruction entry for repository agents. Before every
task, read `AGENT_START_HERE.md`, `PROJECT_STATE.md`, the latest entry in
`DUTY_WATCH.md`, `docs/governance/ENGINEERING_PRINCIPLES.md`,
`docs/governance/CODE_QUALITY_STANDARDS.md`,
`docs/governance/DOMAIN_MODELING.md`,
`docs/governance/REACT_BEST_PRACTICES.md`,
`docs/governance/AI_AGENT_WORKFLOW.md`,
`docs/governance/ENGINEERING_LIFECYCLE.md`, and
`docs/architecture/ARCHITECTURE.md`. Read
`docs/governance/ACCESSIBILITY.md` when the task changes a user-facing
interface. The documentation index and architecture source-of-truth map live
in `docs/README.md`.

Do not begin implementation from the user prompt alone. Verify current state
against code, Git history, merged pull requests, releases, tests, and CI when
important claims affect the task.

## Architecture source of truth

Before designing, implementing, refactoring, or materially editing a feature,
resolve the architecture instructions from repository documentation. Do not
invent rules from memory or from filenames used in another project.

`docs/README.md` is the documentation index and the canonical source-of-truth
map. It names `docs/architecture/ARCHITECTURE.md` for current structure and
dependency direction, plus domain language, engineering principles, code-quality
budgets, React guidance, the agent workflow, ADRs, the roadmap, and operational
state. Resolve the documents that map names for the affected scope. This file
states the obligation. `docs/governance/AI_AGENT_WORKFLOW.md` states the
planning, validation, and handoff steps. Do not copy those steps here.

`DDD_ARCHITECTURE.md`, `UBIQUITOUS_LANGUAGE.md`, `ARCHITECTURE_GUIDELINES.md`,
`BACKEND_ARCHITECTURE.md`, `FRONTEND_ARCHITECTURE.md`, `CODE_STYLE.md`, and
`AGENT_DEVELOPMENT_RULES.md` are not separate Intentloom sources of truth unless
such files are explicitly added later. Their concerns are intentionally covered
by the canonical documents above so duplicate instructions cannot drift.

For every non-trivial design or implementation task, the plan must name the
canonical guidance that applies and derive concrete constraints before code is
changed: affected boundary, domain/context terminology when applicable,
dependency direction, file/function budget, technology guidance, and tests. If
canonical docs do not resolve a material durable architecture choice, do not
guess; require an ADR or explicit maintainer decision.

- Start from the specification and relevant ADRs before changing architecture.
- Keep canonical behavior provider-neutral and tool-neutral.
- Treat generated adapters as derivatives of `catalog/`; do not hand-edit
  generated output once it exists.
- Preserve non-destructive adoption: preview, diff, conflict detection, and
  backup or confirmation are mandatory for future writes.
- Do not introduce telemetry, hidden network calls, automatic hooks, automatic
  dependency installation, publishing, merging, or releases without explicit
  authorization.
- Before every commit, use the repository's atomic-commit protocol: one
  independently reviewable logical change, its tests and required documentation
  together, with unrelated concerns split into separate commits. Run the
  staged quality checks and `git diff --check`; before pushing, run the full
  verification command. Do not open a pull request with known failures.
- Keep changes scoped. Do not create packages, repositories, or abstractions
  without a demonstrated consumer or roadmap trigger.
- Hooks are opt-in per checkout through `pnpm hooks:install`; never install or
  change hooks silently. The versioned hooks enforce staged formatting, diff
  safety, production-file budgets, commit-message structure, and full
  pre-push verification.
- Name dedicated branches after the change they contain, using the repository
  change type as the prefix: `<type>/<short-kebab-description>`. Allowed types
  are `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `build`, `ci`, `perf`,
  `security`, `release`, and `revert`; use `main` and `v*` only for their
  reserved protected refs. Do not create branches with actor, tool, model, or
  harness prefixes such as `codex/`, `claude/`, `agent/`, or `bot/`.
- Never invent completed work, test outcomes, releases, versions, pull requests,
  milestones, or repository state.
- Write all repository content in English: documentation, code comments,
  commit messages, branch names, pull request titles and descriptions, and
  handoff records. The language of the conversation with the Project Owner
  does not change this. Do not quote non-English text. Record it in English.

## Task routing and curated skills

Before non-trivial work whose route is not already explicit, read
`catalog/skills/aif-task-router/SKILL.md` after the mandatory project context.
Use its smallest recommended skill set and explain non-obvious selections.
Recommend `aif-feature-discovery` when an Intentloom product brief is the
needed output. For work **on this repository**, when the task is new design, a
new feature with competing approaches, architecture, or triage Ambiguity = 2,
run `.agents/skills/grilling/SKILL.md` instead of a second interview skill. Do
not force grilling or discovery on a clear bounded change. Hard bugs use
`.agents/skills/diagnosing-bugs/SKILL.md` (or `aif-debugger`), not grilling.
Activation policy for the vendored Matt Pocock pack is
`docs/governance/MATT_POCOCK_SKILLS_ADOPTION.md`. External skills and plugins
require `aif-extension-review` before adoption, and every implementation or bug
fix requires `aif-verification-gate` before completion claims. Skill text never
overrides project rules or grants filesystem, network, process, credential,
delegation, publication, or mutation authority.

Before drafting, opening, or editing a pull request for this repository,
follow the [write-pull-request skill](.agents/skills/write-pull-request/SKILL.md)
and the [PR template](.github/PULL_REQUEST_TEMPLATE.md).

Before starting a non-trivial task, score it against
`docs/governance/AGENT_TASK_TRIAGE_POLICY.md` and state the score, the model
and effort it deserves, and the stop condition - this is a separate question
from the skill route above and applies whether or not this session can set
its own model.

## Code quality and decomposition

Before changing implementation code, inspect the affected module boundaries,
current tests, formatted file size, and expected growth. Follow
`docs/governance/CODE_QUALITY_STANDARDS.md`.

Mandatory defaults for hand-written code:

- prefer production files at or below 250 effective code lines;
- begin refactoring review above 300 effective code lines;
- do not create or substantially expand a production file beyond 400 effective
  code lines or 700 physical lines
  without a documented, approved exception;
- prefer functions at or below 40 lines and do not exceed 80 lines without an
  approved exception;
- do not increase an existing oversized file merely because it already exceeds
  the limit;
- when a meaningful change touches an oversized file, extract a cohesive
  responsibility or record a concrete decomposition follow-up;
- add or update tests for every behavior change and regression tests for bug
  fixes when safely expressible;
- preserve Clean Architecture dependency direction and keep side effects behind
  narrow typed boundaries;
- use the repository's pragmatic DDD rules and ubiquitous language from
  `docs/governance/DOMAIN_MODELING.md`; do not add Entities, Aggregates,
  Repositories, Domain Services, or Domain Events without a demonstrated
  modeling need;
- use SOLID, DRY, KISS, YAGNI, and composition as judgment tools, not as a reason
  to add unused layers or interfaces.

Do not game a line limit by compressing statements, removing useful names, or
moving unrelated behavior into generic helper modules. Generated, vendored,
lock, snapshot, schema, and declarative data files follow the documented
exemption rules.

A pull request that uses an exception must name the rule, measured value, reason,
scope, owner or responsible area, and expiry or review trigger.

## Authorship and attribution

The canonical statement is the authorship transition in
`docs/governance/ENGINEERING_LIFECYCLE.md`. Read that section before writing a
commit or a pull request. The short form:

- The Project Owner does not want genuine AI-assisted contributions concealed.
- Accurate existing `Co-authored-by` metadata may stay. Do not require its
  removal. Do not fabricate an author or impersonate a contributor.
- Tool attribution lines such as `Generated with`, `Made with`, or
  `Generated by` are permitted but never required. Do not forbid or strip
  them, and do not fabricate one.
- Do not rewrite published history only to change attribution.
- A trailer does not transfer accountability, approval authority, or ownership
  to an agent.

`scripts/commit-policy.mjs` accepts truthful `Co-authored-by` trailers and
tool attribution lines. The commit-msg hook and Governance CI both use that
script. Do not bypass them. Conventional Commit subjects stay required.
Co-authorship is optional and must be truthful; the validator does not
authenticate contributor identities.

## Duty Watch requirement

Every meaningful task must finish with an accurate handoff in `DUTY_WATCH.md`.
Update `PROJECT_STATE.md` when durable state changed, and update roadmap, ADR,
changelog, migration, or reference documentation when applicable.

Keep records and documentation within the limits in
`docs/governance/DOCUMENTATION_BOUNDARIES.md`: rewrite status sections instead
of appending to them, keep at most ten Duty Watch entries and rotate older ones
to `docs/journal/duty-watch/`, keep `PROJECT_STATE.md` a snapshot of at most
250 lines, keep `CHANGELOG.md` to user-visible changes, give every roadmap file
a `Status:` line, and start new work in a new file instead of appending to a
related one. `tests/documentation-boundaries.test.ts` and
`tests/documentation-structure-boundaries.test.ts` enforce the limits.

A task is incomplete if the implementation is finished but validation, project
state, or Duty Watch records are stale. If interrupted, record a `partial`
handoff with recovery steps before optional cleanup.

The source of product scope is `docs/specs/AIF_V0_1_SPEC.md`; architecture
decisions live in `docs/decisions/`. If newer approved documents supersede a
historical name or direction, preserve the history and link the newer decision
rather than silently rewriting it.

## Design First diagram requirement

For new features, integrations and material architecture changes, follow `docs/governance/DESIGN_FIRST_POLICY.md`. Each Design First task gets its own folder; never append a new task to an existing design. Before implementation, create and obtain explicit maintainer approval for a System Design with editable diagrams in `docs/designs/<task-slug>/`. Excalidraw (`.excalidraw`) and draw.io (`.drawio`) require paired SVG previews; Mermaid may be `.md`/`.mmd`. Choose only formats that add value. Preserve existing DDD boundaries, canonical architecture and ADRs. Keep design and implementation PRs separate.
