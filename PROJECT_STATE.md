# Intentloom Project State

Last verified: 2026-12-19.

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
and the Duty Watch handoff. The packages stabilization program (P1 to P6) fixes the mistakes from the
first phase and is part of that experiment. P1 is complete.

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
- **Packages stabilization P1:** complete. P1A through P1K.17 merged.
  The final implementation is
  [PR #725](https://github.com/vitala89/Intentloom/pull/725) at `843a063`.
  The gate audit is
  [SYSTEM_DESIGN.md §32](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit).
  See the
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

1. **CI-O4B merged and verified; CI-O5 reporting efficiency awaits review; P2 paused after B7.**
   The [CI optimization design](docs/designs/ci-cd-optimization/SYSTEM_DESIGN.md)
   is merged ([PR #738](https://github.com/vitala89/Intentloom/pull/738) as
   `e544696`). CI-O1 is merged and verified on main
   ([PR #739](https://github.com/vitala89/Intentloom/pull/739) as
   `75c04a2`). CI-O2 is merged on main
   ([PR #741](https://github.com/vitala89/Intentloom/pull/741) as
   `77e41355`) retaining sequential macOS jobs; Verify Main
   Compatibility succeeded on rerun of
   [50197657808](https://github.com/vitala89/Intentloom/actions/runs/50197657808).
   CI-O3 shadow classifier/aggregate gate (`ci-o3-shadow-3`) is merged
   and Verify Main succeeded
   ([PR #742](https://github.com/vitala89/Intentloom/pull/742) as
   `2cb71030`); all six Compatibility jobs still run and remain
   required. CI-O3B design merged
   ([PR #743](https://github.com/vitala89/Intentloom/pull/743) as
   `aef0040c`). The trusted evaluator implementation merged
   ([PR #744](https://github.com/vitala89/Intentloom/pull/744) as
   `2724406a`). CI-O3B remains diagnostic-only: default-branch
   policy, exact workflow content, non-required
   `Compatibility aggregate` status, six jobs and shadow checks
   preserved. Pull-request merge provenance is not verified
   without independent authoritative evidence. `workflow_run` job
   checks are not pull-request Ruleset evidence, so the trusted
   result stays non-required and full verification remains the
   merge gate. Reduced mode and Ruleset migration are deferred.
   CI-O4A Desktop dependency audit and design merged
   ([PR #745](https://github.com/vitala89/Intentloom/pull/745) as
   `efa5f0b4`). CI-O4B widens Desktop SEA, Desktop Rust, and
   Dependency Review path filters and merged
   ([PR #746](https://github.com/vitala89/Intentloom/pull/746) as
   `5561454e`). Verify Main Compatibility succeeded on
   [run 50510724053](https://github.com/vitala89/Intentloom/actions/runs/50510724053).
   Native widening is coverage repair, not universal fail-closed
   startup. Simulated fixtures are not hosted execution evidence.
   Isolated protocol, catalog, lockfile, and docs-only hosted runs
   on the repaired filters are recorded on PR #746. CI-O5 executes
   each reporting benchmark sample set once and renders the summary
   from that JSON. Do not add a Desktop SEA main-push trigger or
   start CI-O6 until authorized. P1 is
   complete
   ([PR #725](https://github.com/vitala89/Intentloom/pull/725), gate
   [§32](docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md#32-p1-gate--final-stabilization-audit)).
   Protocol Revision 4 and P2.B0–B7 remain merged through
   [PR #737](https://github.com/vitala89/Intentloom/pull/737) (`34a8595`).
   The AI Infrastructure Assurance roadmap from
   [PR #732](https://github.com/vitala89/Intentloom/pull/732) remains
   merged documentation. Resume B8 after CI optimization closure or explicit
   Owner deferral; do not start B9–B22, P3 through P6, Undo U4, Desktop Undo
   U5, or AFS-6 until the Owner asks.
2. **Audit follow-up.** AFS-1 through AFS-5 and AFS-7 are complete. AFS-6
   stays deferred on stable TypeScript 7.1. See the
   [audit follow-up slices](docs/architecture/packages-stabilization/audit-follow-up-slices.md).
3. **Meridian local traceability:** design merged (PR #660). Independent review
   and Owner approval pending. No implementation.
4. **P4** may receive a separate maintainer brief. Do not start it from this
   file.
5. Keep bottleneck inference, remote ingestion, model-based judgments, and any
   autonomous mutation behind separate approved specifications and threat
   review.
6. Undo U4 and Desktop Undo U5 remain unstarted.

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
