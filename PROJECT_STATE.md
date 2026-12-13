# Intentloom Project State

Last verified: 2026-12-13.

This file is a snapshot of the present state. It is not a log. Session detail
belongs in [`DUTY_WATCH.md`](DUTY_WATCH.md), pull requests, and design
documents. `DUTY_WATCH.md` holds handoff entries only. Size limits are in
[Documentation boundaries](docs/governance/DOCUMENTATION_BOUNDARIES.md). The
full earlier text of this file is kept unchanged in
[`docs/journal/project-state/2026-12-04.md`](docs/journal/project-state/2026-12-04.md).

## Product identity

Intentloom is an independent, open-source, provider-neutral infrastructure
framework for reliable agentic engineering workflows. Applye is a separate
product consumer and is not part of Intentloom.

Proposed extensions are documentation only. They do not claim implementation,
authorize new runtime or mutation capabilities, or change the stabilization
sequence. Each needs its own Design First approval. See
[proposed directions](docs/vision/README.md).

## Repository model

One public monorepo. The CLI, daemon, protocol, SDK, MCP support, schemas,
adapters, validator, memory and security contracts, and the official Desktop
application evolve in this repository unless a documented legal, operational,
or lifecycle boundary later justifies separation. New applications, packages,
and repository boundaries are introduced only when roadmap triggers and real
consumers justify them.

## Project stage

Recorded 2026-12-04 from the Project Owner. Intentloom is a personal,
experimental project in active development. Its early code was written by AI
coding agents on purpose without instructions, rules, or architecture
guidance, to observe how agents behave on their own. The current phase tests
the same agents under written rules, Design First, file and function budgets,
and the Duty Watch handoff. The packages stabilization program (P1 to P6,
currently P1K) fixes the mistakes from the first phase and is part of that
experiment.

Desktop is in development. The current screens are first sketches that check
how individual parts work. The final UI and UX design and the design system
are not defined, and the design brief handoff has not been delivered. The
Tauri host registers Neutron Approve and Apply behind explicit approval.

## Releases

- npm: `latest` is `1.0.2`, `next` is `1.0.0` (re-verified 2026-08-16). The
  published `1.0.2` tarball is commit `192fd05`, not current `main`.
- `v1.0.0` is tagged with a GitHub release. It was published manually before
  the release workflow existed and has no provenance attestation.
- Future releases go through `.github/workflows/release.yml` with npm trusted
  publishing. It is dispatch-only, accepts only `main` or a `v*` tag, runs in
  the protected `npm-publish` environment, and defaults to a dry run.
- The next published version is undecided. Do not tag `v0.6.0-beta.1` as the
  next action.

Authoritative split between `main` and npm:
[`docs/releases/RELEASE_STATE.md`](docs/releases/RELEASE_STATE.md).

## Implemented on main

Each line is merged and verified. Details are in the linked plans and in Git
history.

- **Release line:** v0.5 Engineering Process Intelligence, v0.6 Desktop
  readiness gates, v1.0 compatibility phases 1 to 5, and the `1.0.2` metadata
  release.
- **Engineering Quality Packs:** phases Q1 to Q18 (PRs #257 to #275).
- **Read-only evidence:** live GitHub and GitLab reads, external MCP evidence
  normalization, pagination, rate limits, redaction, and a bounded provider
  cache. The hardening audit is closed
  (`docs/releases/READ_ONLY_EVIDENCE_HARDENING_AUDIT.md`).
- **Agentic Evaluation and Execution Harness:** H0 to H4 complete; bounded H5
  to H8 cores implemented; H9 adoption gate merged and the hardening audit
  closed (`docs/releases/H9_HARNESS_HARDENING_AUDIT.md`). Real network,
  local-model, and CLI-agent integrations remain conditional. See
  `docs/roadmap/AGENTIC_HARNESS_PLAN.md`.
- **Managed extensions:** lifecycle phases E2 to E7.
- **Engineering Workspace:** W0 to W12 complete. Do not invent a W13.
- **Desktop Existing-Project Adoption:** complete (PRs #337 to #353).
- **P3 S8 External Specialized Pack Lifecycle:** complete (PRs #319 to #363).
- **CLI decomposition:** `command.ts` P4l1 to P4l16 complete (PR #421).
- **Neutron:** N1 to N3 and N5 runtime milestones; N4 router with seven
  read-only tools and no mutation tool; N6 slices 1 to 5 (read-only Desktop
  Neutron); mutation slices 1 to 5.1; Desktop mutation host flow D1 to D5 and
  DL, including host Approve and Apply (D4); post-D5 verification recovery V1.
- **Undo:** U1 to U3 merged. U4 and Desktop Undo U5 not started.
- **Architecture stabilization:** Desktop R1 to R3 and Backend R4A to R4D
  complete. R4A Neutron topology is frozen.
- **Packages stabilization P1:** P1A to P1K.14 merged. P1K.15 is closed
  by reconciliation with AFS-4c. See
  [`packages stabilization plan`](docs/architecture/packages-stabilization/README.md).

These statements must be revalidated against code, tags, CI, and Git history
before a new release or implementation milestone is declared complete.

## Repository governance

- [Naming conventions](docs/governance/NAMING_CONVENTIONS.md) define
  responsibility-based names and package source layout. Governance CI and
  staged checks enforce tracked path rules with a shrink-only exception list.
- `pnpm deps:check` (`scripts/check-dependencies.mjs`) enforces import and
  re-export cycles across `packages/` and `apps/desktop/src` plus workspace
  layer direction from [Architecture](docs/architecture/ARCHITECTURE.md),
  using shrink-only temporary cycle exceptions in
  `docs/governance/dependency-exceptions.json`. It runs in `pnpm verify`,
  Governance CI, and Compatibility CI.
- Tool attribution lines are permitted. Repository text is English. Pull
  requests follow the
  [write-pull-request skill](.agents/skills/write-pull-request/SKILL.md).
- Agents start from one reading list,
  [AGENT_START_HERE.md](AGENT_START_HERE.md).
- ADR-0045 through ADR-0050 name the Project Owner as decider.

## Active focus

1. **Packages stabilization audit follow-up.** AFS-1 is complete (PR #700).
   AFS-2 is complete (PR #702), and AFS-3 is complete (PR #703).
   The approved AFS-4 design merged in PR #704. AFS-4a and AFS-4b merged in
   PR #705 and [PR #706](https://github.com/vitala89/Intentloom/pull/706).
   AFS-4c merged in [PR #709](https://github.com/vitala89/Intentloom/pull/709).
   AFS-5 part 1 merged in [PR #710](https://github.com/vitala89/Intentloom/pull/710)
   and removed eight protocol, validator, and evidence-provider cycles.
   AFS-5 part 2 merged in [PR #711](https://github.com/vitala89/Intentloom/pull/711)
   and removed four CLI cycles and the application extension-update cycle.
   The application root-barrel and Neutron mutation exceptions still point to
   their stabilization work.
   The Project Owner approved the [AFS-7 CLI layout design](docs/designs/cli-source-layout/SYSTEM_DESIGN.md),
   which merged in [PR #712](https://github.com/vitala89/Intentloom/pull/712).
   The implementation merged in [PR #713](https://github.com/vitala89/Intentloom/pull/713).
   AFS-6 is separately blocked on
   stable TypeScript 7.1.
   See the [audit follow-up slices](docs/architecture/packages-stabilization/audit-follow-up-slices.md).
2. **Packages stabilization P1K.** P1K.14 merged in
   [PR #719](https://github.com/vitala89/Intentloom/pull/719).
   P1K.15 is closed from the AFS-4c evidence in
   [PR #709](https://github.com/vitala89/Intentloom/pull/709).
   P1K.16 is closed. The implementation merged in
   [PR #721](https://github.com/vitala89/Intentloom/pull/721)
   as squash `323f9d9`.
   [PR #723](https://github.com/vitala89/Intentloom/pull/723)
   merged the reviewed tree onto the recovery branch.
   [PR #722](https://github.com/vitala89/Intentloom/pull/722)
   merged the function-scoped `no-shadow` correction as `8c7522e`.
   Do not revert that implementation.
   The export-only design gate is
   [section 31](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#31-p1k17-export-only-application-barrel--design-first-gate).
   The Project Owner approved it against `dadeb8ac8bebedbd00b6ff84b538dfe38d22fa9c`.
   Implementation is in review in
   [PR #725](https://github.com/vitala89/Intentloom/pull/725)
   and is not merged.
   P1K.13 merged in
   [PR #717](https://github.com/vitala89/Intentloom/pull/717).
3. **Meridian local traceability:** design merged (PR #660). Independent review
   and Owner approval pending. No implementation.
4. **P4** may receive a separate maintainer brief. Do not start it from this
   file.
5. Keep bottleneck inference, remote ingestion, model-based judgments, and any
   autonomous mutation behind separate approved specifications and threat
   review.

## Architectural invariants

- Platform first, interfaces second.
- Desktop depends on public platform contracts. Platform code never depends on
  Desktop. The [Desktop source layout](docs/architecture/ARCHITECTURE.md#desktop-source-layout)
  places shell composition in `app/`, feature UI in `features/`, and
  the Tauri client and design system in `shared/ipc/` and `shared/ui/`.
- All interactive surfaces use shared application operations rather than
  duplicating domain logic.
- Evidence precedes mutation.
- Potentially destructive actions require explicit human approval.
- Local-first and provider-neutral behavior are defaults.
- No hidden telemetry, network calls, hooks, or dependency installation.
- Protocols and schemas have one canonical source of truth.
- Backward compatibility and safe migration are explicit concerns.

## Open blockers and unknowns

- Any expansion to bottleneck, performance, causal, actor, repository-reading,
  persisted, remote, or model-assisted analysis requires a new ADR,
  specification, and threat review.
- The npm package-level "disallow tokens" setting needs an authenticated
  package-owner action and is not verified.
- Compatibility CI has intermittent failures that are not product regressions:
  a Windows hook timeout in `tests/adapter-packed-process.test.ts` and
  cancelled macOS jobs with no steps. Record them as failures and rerun; do
  not count them as passes.
- Accepted residuals for Desktop adoption: crash-safe recovery, external-editor
  TOCTOU, leftover daemon processes after some recovery paths, and documented
  spawn races.

## State update rules

Update this file only when durable project state changes: a milestone is
completed or activated, a product or architecture decision changes, a blocker
is added or removed, a release changes the baseline, or the active focus
changes.

- Rewrite the affected line. Do not append history, CI run lists, or
  session-by-session detail. Those belong in the pull request, the design
  document, or `DUTY_WATCH.md`.
- Keep the file within the limit in
  [Documentation boundaries](docs/governance/DOCUMENTATION_BOUNDARIES.md).
- Do not erase uncertainty without repository evidence.
