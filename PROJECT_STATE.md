# Intentloom Project State

Last verified: 2026-12-31.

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
first phase and is part of that experiment. P1, P2, and P3 are complete.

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
- **Packages stabilization P4:** C0–C4.5 merged; C4.5 is [PR #813](https://github.com/vitala89/Intentloom/pull/813) on `1fdfa2a4`.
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
- **Packages stabilization P2:** complete. Protocol Revision 4
  implementation through L7 merged.
  [PR #789](https://github.com/vitala89/Intentloom/pull/789) landed as
  `3a2a2e4a`. PR-01 through PR-09 hold on that SHA. See the
  [protocol stabilization design](docs/designs/protocol-stabilization/SYSTEM_DESIGN.md).
- **Packages stabilization P3:** design merged as
  [PR #790](https://github.com/vitala89/Intentloom/pull/790) on
  `65b65216`. B0 barrel extraction merged as
  [PR #791](https://github.com/vitala89/Intentloom/pull/791) on
  `beb0ff56`. B1 schema-catalog extraction merged as
  [PR #792](https://github.com/vitala89/Intentloom/pull/792) on
  `c0732f0f`. B2 factory and semantic extraction merged as
  [PR #793](https://github.com/vitala89/Intentloom/pull/793) on
  `cfa0cfaa`. B3 diagnostics extraction merged as
  [PR #794](https://github.com/vitala89/Intentloom/pull/794) on
  `8ecb24f3`. S1 public package subpaths merged as
  [PR #795](https://github.com/vitala89/Intentloom/pull/795) on
  `8ab315cc`. R1 application import retargeting merged as
  [PR #796](https://github.com/vitala89/Intentloom/pull/796) on
  `b73a5fc6`. R2 test import retargeting merged as
  [PR #797](https://github.com/vitala89/Intentloom/pull/797) on
  `c04b2117`. L1 foundation module layout merged as
  [PR #798](https://github.com/vitala89/Intentloom/pull/798) on
  `20f3f4bd`. L2 inception module layout merged as
  [PR #799](https://github.com/vitala89/Intentloom/pull/799) on
  `bc614c90`. L3 harness module layout merged as
  [PR #800](https://github.com/vitala89/Intentloom/pull/800) on
  `487bcfa0`. L4 extension module layout merged as
  [PR #801](https://github.com/vitala89/Intentloom/pull/801) on
  `3b57cfb2`. L5 singleton module layout merged as
  [PR #802](https://github.com/vitala89/Intentloom/pull/802) on
  `72366ccd`. VR-01 through VR-09 hold on that SHA. The gate audit
  merged as [PR #803](https://github.com/vitala89/Intentloom/pull/803)
  on `61860ad0`. See the
  [validator stabilization design](docs/designs/validator-stabilization/SYSTEM_DESIGN.md)
  gate in section 15.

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
  `docs/governance/dependency-exceptions.json`. It runs in `pnpm verify`
  and Governance CI. Manual Compatibility dispatch still runs it on
  Ubuntu Node 22.
- Tool attribution lines are permitted. Repository text is English. Pull
  requests follow the
  [write-pull-request skill](.agents/skills/write-pull-request/SKILL.md).
- Agents start from one reading list,
  [AGENT_START_HERE.md](AGENT_START_HERE.md).
- ADR-0045 through ADR-0050 name the Project Owner as decider.

## Active focus

1. **P4.C4.6 workspace command decomposition awaits independent review.**
   P3 is complete. C4.5 merged as
   [PR #813](https://github.com/vitala89/Intentloom/pull/813) on
   `1fdfa2a4`. Verify Main on that SHA succeeded for CodeQL,
   Ubuntu Node 22, Documentation, and Desktop Rust. Automatic
   Compatibility did not start and is not treated as passed.
   C4.6 is [PR #814](https://github.com/vitala89/Intentloom/pull/814).
   Evidence is [CLI stabilization §24](docs/designs/cli-stabilization/SYSTEM_DESIGN.md#24-c46-workspace-command-decomposition-evidence).
   The Owner stopped the CI-O7 staged migration on 2026-12-25.
   Full Compatibility stays available by manual dispatch. Local
   `pnpm verify` on `pre-push` remains the complete gate.
   Hosted development CI is one Ubuntu Node 22 job plus
   Governance, CodeQL, and existing security protections. Do
   not start later CI-O7 stages. Protect main requires
   `Ubuntu Node 22`, Governance, and both CodeQL analyses.
   Actual publication stays prohibited until exact-SHA
   pre-release enforcement is implemented and independently
   verified. Do not start remaining C4 families, C5, P5, P6,
   Undo U4, Desktop Undo U5, or AFS-6 until the Owner asks.
   Do not merge C4.6 from this agent.
2. **Audit follow-up.** AFS-1 through AFS-5 and AFS-7 are complete. AFS-6
   stays deferred on stable TypeScript 7.1. See the
   [audit follow-up slices](docs/architecture/packages-stabilization/audit-follow-up-slices.md).
3. **Meridian local traceability:** design merged (PR #660). Independent review
   and Owner approval pending. No implementation.
4. **Remaining P4 C4 families and C5** wait for C4.6 review and Owner merge.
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
- Hosted macOS Compatibility acquisition still cancels jobs with
  `runner_id` 0. After PR #773 merged as `c4cec5da`, `main`
  Compatibility cancelled both macOS jobs while Ubuntu and Windows
  jobs succeeded. The Owner withdrew automatic Compatibility
  execution. Manual Compatibility runs still treat cancelled jobs
  as failures.
- Protect main no longer requires the six Compatibility OS/Node
  names. Required checks are `Ubuntu Node 22`, Commit and change
  policy, and both CodeQL analyses. Manual Compatibility runs still
  treat cancelled jobs as failures.
- Desktop SEA macOS on
  [PR #789](https://github.com/vitala89/Intentloom/pull/789)
  cancelled with `runner_id` 0. Ubuntu and Windows SEA jobs on
  that run succeeded. The cancelled macOS job is not a pass.
- Accepted residuals for Desktop adoption: crash-safe recovery, external-editor
  TOCTOU, leftover daemon processes after some recovery paths, and documented
  spawn races.
- Agent-skill validation currently accepts malformed percent-encoding such as
  `references/%zz.md`. Encoded traversal still fails closed.
- Generic Approved Apply `planDigest` remains any non-empty string. Neutron
  adds format and content-bound checks. Not a verified vulnerability.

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
