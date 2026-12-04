# Intentloom Project State

Last verified: 2026-12-04 for the merged P1K.13 design (PR #658) and the
documentation-only changes after it. Main is
`e377b29c973d078c85fbcbfd4d457a56e316cb23`. The text below records earlier
states and is kept as history. Design PR #651 merged at 2026-12-02 23:20:06 Europe/Berlin
as `a787faf0524414b63a4e65ad0335bb07bd65aa3d`, on top of
`b4cfb09c5fa895be89b4bb0dd14dc76de05626f3` (PR #654),
`43819a8aedb40f52d31745772d308cd2fbce1194` (PR #653), and
`9d2a9741d99123f11c5e45fb473e984e5ca14e0d` (PR #652). After that merge the
Project Owner accepted all eleven section 27.17 decisions and the
Compatibility workflow changes in PR #651. The acceptance is in the
supervising conversation. This repository has no GitHub review identifier
and no exact acceptance timestamp for it. Acceptance was after the merge,
not before it. PR #651 is not documentation-only: the Compatibility
workflow change is an accepted scope deviation. Implementation was
conditionally authorized upon successful verification of `a787faf`.
Documentation run
[46983897938](https://github.com/vitala89/Intentloom/actions/runs/46983897938),
CodeQL run
[46983897891](https://github.com/vitala89/Intentloom/actions/runs/46983897891),
and Compatibility run
[46983897990](https://github.com/vitala89/Intentloom/actions/runs/46983897990)
succeeded. Compatibility completed at 2026-12-02 23:37:38 Europe/Berlin.
All six operating-system and Node.js combinations passed, including their
test steps. That success made the conditional authorization effective. The
implementation later merged as PR #655
(`89fbcd7c7656be0d6a37b06f1b70b575f19b2749`, 2026-12-03 22:02
Europe/Berlin). Compatibility run
[47202449502](https://github.com/vitala89/Intentloom/actions/runs/47202449502)
on that commit finished as a workflow failure: five jobs passed, including
their test steps, and `macos-latest / Node 24` was cancelled with runner id
0 and no executed steps. That cancellation is not a product regression and
not a successful test run. PR #657 then merged the documentation-only
refresh as `3d641e4` at 2026-12-03 22:51 Europe/Berlin. Documentation run
[47211188128](https://github.com/vitala89/Intentloom/actions/runs/47211188128),
CodeQL run
[47211188193](https://github.com/vitala89/Intentloom/actions/runs/47211188193),
and Compatibility run
[47211188122](https://github.com/vitala89/Intentloom/actions/runs/47211188122)
succeeded on `3d641e4`. All six Compatibility jobs passed, including
`pnpm test`. Compatibility completed at 2026-12-03 23:13 Europe/Berlin.
P1K.13 design is proposed in section 28 and is not implementation
authorization.
PR #658 merged the P1K.13 design as
`79115732fcb099d86b8b0850e7ba2fee17029261` at 2026-12-04 00:40 Europe/Berlin.
On that commit Documentation run
[47229566657](https://github.com/vitala89/Intentloom/actions/runs/47229566657),
CodeQL run
[47229566861](https://github.com/vitala89/Intentloom/actions/runs/47229566861),
and Compatibility run
[47229566929](https://github.com/vitala89/Intentloom/actions/runs/47229566929)
succeeded. All six Compatibility jobs passed, including `pnpm test`.
Compatibility completed at 2026-12-04 00:55 Europe/Berlin. PR #659 merged as
`26bb7862af86768830c778f6780e8837269faaf8`. Compatibility run
[47391527373](https://github.com/vitala89/Intentloom/actions/runs/47391527373)
on it failed: `windows-latest / Node 24` failed in `pnpm test` on a hook
timeout in `tests/adapter-packed-process.test.ts`, `macos-latest / Node 22`
was cancelled with runner id 0, and `macos-latest / Node 24` was skipped. It
is recorded as a failure and is not counted as a pass. PR #660 then merged as
`e377b29c973d078c85fbcbfd4d457a56e316cb23`. Documentation run
[47409489345](https://github.com/vitala89/Intentloom/actions/runs/47409489345),
CodeQL run
[47409489498](https://github.com/vitala89/Intentloom/actions/runs/47409489498),
and Compatibility run
[47409489334](https://github.com/vitala89/Intentloom/actions/runs/47409489334)
succeeded, with all six jobs passing. Code and tests are unchanged since
`3d641e4`. An independent review of the merged design is recorded in section
28.21. The Project Owner accepted rows 1 through 10 of section 28.18 at
2026-12-04 22:11 Europe/Berlin, in the supervising conversation. Row 11 is
still pending, and implementation of P1K.13 is not authorized. No P1K.13 implementation branch or pull request exists.
The collaboration paragraph (PR #652), the 2026-12-02 refinement paragraph
(PR #653), and the PR #654 refinement paragraphs are kept. Stage A is
`a677ac769776a379cd003ef5e08a2cc51c194ba8`. The production move is
`da8e74927a53ce1f4bf388d3e34ee4030aa10c78`. Local checks for the
2026-12-02 merge reconciliation are recorded in PR #651 for the branch head.
Earlier local checks for the design correction passed at 00:40 Europe/Berlin:
`git diff --check`, `pnpm docs:build` (build complete in 6.76s), and
`pnpm verify` (402 files, 3388 passed, 3 skipped). The
Documentation workflow does not run on pull requests. Documentation run
[46288457468](https://github.com/vitala89/Intentloom/actions/runs/46288457468),
CodeQL run
[46288457443](https://github.com/vitala89/Intentloom/actions/runs/46288457443),
and Compatibility run
[46288457515](https://github.com/vitala89/Intentloom/actions/runs/46288457515)
succeeded on that SHA. Earlier verification note from 2026-11-28 for main `78ca237e360fcef5ac045d3ce0cf691159835890`
(PR #647 post-merge documentation reconciliation) and in-flight P1K.10
test-quality closure (test-only; no production change). P1K.10 extraction
remains PR #646, `fecace86f4baf4a532d4cdd358f2cfc1e4c74cf3`. Main `78ca237`
passed Documentation, CodeQL, and Compatibility
([46191287660](https://github.com/vitala89/Intentloom/actions/runs/46191287660),
[46191287700](https://github.com/vitala89/Intentloom/actions/runs/46191287700),
[46191287705](https://github.com/vitala89/Intentloom/actions/runs/46191287705)).
The parent main `6fe72e99f53be471d1941032c74ea37c8f8c2a41` (PR #645) had
already passed those three workflows before extraction. The Project Owner accepted section 25.17 at 2026-11-28
13:20 Europe/Berlin, and at 2026-11-28 15:14 Europe/Berlin accepted the
`6fe72e9` verification in place of a Documentation rerun on `26dfe51` and
authorized the P1K.10 implementation. The 15:14 statement is later than the
15:13 merge timestamp and is not backdated. Documentation run 46143717431 on
`26dfe51` remains a failure. The 2026-08-22 phase note below was not
re-audited in this change. Earlier product-phase text remains historical
until a release audit replaces it.

This file records the durable current state of the project. It is not a
chronological log. Session history and handoff details belong in
`DUTY_WATCH.md`.

## Product identity

Intentloom is an independent, open-source, provider-neutral infrastructure
framework for reliable agentic engineering workflows. Applye is a separate
product consumer and is not part of Intentloom.

Proposed strategic extension (2026-12-01; documentation review only):
full-lifecycle human/agent collaboration, requirements-to-test traceability,
and provider-authoritative deployment evidence are recorded in the
[enterprise delivery extension](docs/roadmap/ENTERPRISE_TEAM_WORKFLOW_AND_NOTIFICATIONS_PLAN.md#collaborative-delivery-extension).
This does not claim implementation, supersede the active stabilization
sequence, authorize a W13, or grant new runtime or external mutation
permissions. Detailed Design First approval remains required.

Proposed refinement (2026-12-02): C1 explicitly includes AI-assisted
requirements-to-task-graph planning; C3 includes bounded code and test
proposal generation and independent verification. Existing lifecycle,
Neutron and enterprise boundaries remain authoritative. No new runtime
capabilities or implementation authorization are implied.

Proposed refinement (2026-12-02): extend portable Duty Watch with operational
rounds, assigned watchkeepers, evidence-backed logs, alert routing, incident
handover and deterministic safety guards. C2/C4/C5/C6 retain ownership of
responsibility, evidence, shared state and separately approved actions.
No scheduled monitor, production protection or new runtime authority is
claimed or authorized.

Proposed refinement (2026-12-02): C2 includes an Agent and Team Builder for
reusable agent definitions, specialist groups, mixed delivery teams and
assignment previews. C3 owns bounded execution integration; C5 owns optional
shared catalog synchronization. Existing local profiles and Neutron scheduling
are foundations, not a shipped team builder. No implementation authorization.

Proposed refinement: agent intelligence extends existing memory and
controlled learning with scoped agent/team experience, derived knowledge
graph references, token and spend controls, and independently evaluated
human-approved improvements. Existing L1–L8 and N3 are foundations, not
evidence of a shipped multi-agent learning system. No new runtime or
autonomous learning authority is implied.

Proposed refinement: Engineering Academy complements controlled agent
learning with source-bound code explanations, evidence-based rationale,
quizzes and optional personal learning records; isolated practice and
editor bridges require later design/security approval. Existing diff review
and context assembly are foundations, not a shipped learning editor.

Proposed refinement: Project Lantern names the human-learning concept.
Architecture Live Sync adds revision-bound bidirectional source/diagram
navigation; unified Marketplace composes existing extension/quality
catalogs; progressive MCP discovery and optional Code Mode extend the
existing tool-router optimization candidates. These are documentation
proposals, not shipped features or implementation authority.

Proposed future Inloom direction: optional embedded editor with independent
host ports, measured engine selection and native evolution if justified.
See [Inloom documentation](docs/inloom/README.md). No runtime change,
legacy repository migration or P1K.12 sequencing change is authorized.

## Repository model

The selected direction is one public monorepo. The CLI, daemon, protocol, SDK,
MCP support, schemas, adapters, validator, memory contracts, security contracts,
and future official Desktop application are intended to evolve in the same
public repository unless a documented legal, operational, or lifecycle boundary
later justifies separation.

## Project stage

Recorded 2026-12-04 from the Project Owner. Intentloom is a personal,
experimental project in active development. Its early code was written by AI
coding agents on purpose without instructions, rules or architecture
guidance, to observe how agents behave on their own. The current phase tests
the same agents under written rules, Design First, file and function budgets
and the Duty Watch handoff. The packages stabilization program (P1 to P6,
currently P1K) fixes the mistakes from the first phase and is part of that
experiment.

Desktop is in development. The current screens are first sketches that check
how individual parts work. The final UI and UX design and the design system
are not defined, and the design brief handoff has not been delivered. The
`v0.6.0-beta.1` milestone and its readiness audit cover technical scope, not
visual design.

## Current phase

`v0.5.0-beta.1` is released through Git tag and npm `next`. The `v0.6.0-beta.1`
product milestone (Tauri 2 read-only Desktop application, WCAG 2.x a11y,
cancellation, Command Palette, Settings & Diagnostics, TUI parity, and
three-platform SEA sidecar CI verification) has completed implementation, testing,
and readiness auditing (`docs/desktop/V0_6_READINESS_AUDIT.md`). The v1.0
compatibility phases 1–5 are merged into `main` and the Phase 5 release gate is
signed off.

`v1.0.0` is tagged in Git, has a
[GitHub release](https://github.com/vitala89/Intentloom/releases/tag/v1.0.0), and
was published to npm on 2026-07-30 under the `next` dist-tag.

The registry still serves `1.0.2` as the stable release under `latest`, while
`next` remains at `1.0.0`. Re-verified with `npm view intentloom` on
2026-08-16. That published tarball is commit `192fd05`, not current `main`.
See [`RELEASE_STATE.md`](docs/releases/RELEASE_STATE.md) for the authoritative
split between implemented-in-main and released-on-npm.

The publication path for future releases is `.github/workflows/release.yml`,
using npm trusted publishing so the artifact carries provenance. The `1.0.2`
publish completed successfully through this path. It is dispatch-only, refuses
any ref other than `main` or a `v*` tag, runs in the protected `npm-publish`
environment, defaults to a dry run, and now fails if an npm auth token is
present. The trusted publisher and required environment reviewer are
configured; the environment currently has no secrets or variables. The npm
package-level **disallow tokens** setting still requires an authenticated
package-owner action and is not verified in this environment.

`1.0.0` itself was published manually before that workflow existed, so it carries
no provenance attestation and cannot gain one: npm does not allow a published
version to be replaced. A local build was verified to reproduce the published
tarball byte for byte, which establishes reproducibility but not provenance.

The project must avoid premature structural migration. New applications,
packages, and repository boundaries are introduced only when roadmap triggers
and real consumers justify them.

## Current implementation baseline

- Public package and CLI foundations exist from the earlier AIF stage.
- The prepared historical release line includes `0.1.0-alpha.1`.
- Core release-readiness work previously covered packaged CLI runtime,
  filesystem safety, ownership and synchronization, rollback handling, schema
  validation, adoption and doctor fixtures, adapters, cross-platform
  compatibility, and explicit-path read-only verification.
- The repository carries architecture and roadmap documents for project
  connection, evidence, MCP, interactive surfaces, Agent Workspace, Neutron,
  persistent memory, security analysis, engineering process intelligence,
  public monorepo evolution, controlled agent learning, and portable Duty Watch adoption.
- Engineering Quality Packs phases Q1–Q4 are implemented, verified, and merged
  into `main` through PR #257 (`1271ee1`):
  versioned quality contracts, deterministic artifact metrics, reviewed
  legacy-baseline preview and approval, non-growing ratchet comparison,
  stale/expired review flags, baseline reduction, task and pull-request
  integration with projected-growth evidence, affected-path policy resolution,
  acceptance criteria, final diff comparison, and PR evidence rendering. Phase
  Q5 is implemented and merged into `main` through PR #258 (`5fb3749`):
  read-only responsibility analysis, dependency and public API evidence,
  whole-responsibility decomposition options, migration steps, test
  preservation evidence, and the Windows Node 22 preparation-hook timeout
  remediation. Phase Q6 is merged into `main` through PR #259 (`f18d3d4`):
  canonical pack contracts, untrusted-data validation, pure deterministic
  resolution, and data-only first-party pack catalog are complete. Phase Q7
  Checker Report Ingestion is merged through PR #260 (`991a44b`): its
  implementation plan, protocol contracts, validator-boundary checks, pure
  ESLint/TypeScript/SARIF/Clippy normalization, bounded redaction,
  deterministic deduplication, and focused tests are complete. Phase Q8
  Bounded Checker Execution is merged through PR #261 (`330bcd4`): its
  project-pinned ESLint execution slice has explicit command, environment,
  timeout, cancellation, output, and truthful-failure controls. Phase Q9
  External Pack Import is merged through PR #262 (`52dd28c`): its
  caller-supplied data-only import, exact source pinning and digest
  verification, provenance/license/compatibility validation, deterministic
  normalization, and separate review/pin/activation decisions are complete.
  Phase Q10 Curated Catalog is merged through PR #263 (`b1d32d8`): its
  implementation plan, protocol schemas, validator boundary, pure application operations
  (search, entry inspection, SHA-256 quarantine digest verification, pack lock comparison,
  update diffing, revocation fail-closed enforcement), first-party catalog metadata, and
  test suite are complete. Phase Q11 Graph-Provider Contracts is merged through PR #264 (`9f8575d`):
  its implementation plan, versioned graph snapshot contracts, validator boundaries, TypeScript/workspace
  and Nx graph providers, architecture rule validation across provider fixtures, affected scope
  resolution, and test suite are complete. Phase Q12 Nx Graph and Boundary Integration is implemented on branch
  `feat/engineering-quality-q12-nx-graph-boundary-integration`: its implementation plan,
  versioned Nx metadata and boundary schemas, validator boundaries, read-only Nx workspace detection,
  multi-mode snapshot acquisition, Nx module boundary tag enforcement with dependency cause tracking,
  transitive affected project resolution, and test suite are complete and merged through PR #265 (`852ddf7`). Phase Q13 CLI and JSON Surface is merged through PR #266 (`b7e2e35`): its quality/standards/packs/checkers/graph CLI command handlers, deterministic `--json` machine-readable output, stable exit codes (0/1), non-mutation invariant, and test suite `tests/cli-engineering-quality.test.ts` (14 tests) are complete. Phase Q14 Desktop and TUI is merged through PR #267 (`e94b23b`): its viewmodels, accessible renderers, approval previews, CLI vs Viewmodel state equivalence validation, and test suite `tests/desktop-tui-engineering-quality.test.ts` (8 tests) are complete. Phase Q15 Daemon and MCP is merged into `main` through PR #274 (`96e4a47`): versioned read-only JSON-RPC contracts, daemon capability/handler dispatch, four configured-root MCP tools, shared graph snapshot loading, CLI/application parity fixtures, and root/argument boundary tests are complete. Phases Q16 (Assisted Remediation), Q17 (Organization Catalogs), and Q18 (Executable Marketplace Decision) are fully implemented, verified, and merged into `main` through PR #275 (`88ac3a2`): versioned remediation contracts (`QUALITY_REMEDIATION_PLAN_SCHEMA_URN`), organization catalog contracts (`QUALITY_ORGANIZATION_CATALOG_SCHEMA_URN`), executable marketplace decision contracts (`QUALITY_EXECUTABLE_MARKETPLACE_SCHEMA_URN`), strict validator runtime boundaries, pure application engines (`prepareQualityRemediationPlan`, `registerOrganizationTrustRoot`, `evaluateExecutableMarketplacePolicy`), fail-closed security defaults, human approval token enforcement (`approved:<digest>`), and complete contract test suites (173 test files, 1,263 tests passing 100%). Specialized Engineering Packs Phase S1 (Canonical Disciplines and Role Composition) is merged into `main` through PR #277 (`4f1a7b5`), and Phase S2 (Specialized Pack Manifests and Trust States) is merged into `main` through PR #278 (`5e50117`). Phase S3 Discipline Aliases and Non-Duplicating Rule Resolution is merged into `main` through PR #280 (`d2008f3`): versioned alias contracts (`QUALITY_DISCIPLINE_ALIAS_SCHEMA_URN`), strict validator runtime boundary, pure application engine (`registerDisciplineAlias`, `resolveDisciplineFromAlias`), non-duplicating rule resolution, and contract test suite `tests/engineering-quality-specialized-aliases.test.ts` (3 tests) are complete. Phase S4 Read-Only Detection and Compatibility Resolution is merged into `main` through PR #280 (`92596e2`): versioned detection rule/result/resolution contracts, strict validator runtime boundary, pure application engine (`registerSpecializedPackDetectionRule`, `detectSpecializedPacks`, `resolveSpecializedPackDetection`), bounded caller-supplied path scanning, confirmation-required candidates, and contract test suite `tests/engineering-quality-specialized-detection.test.ts` (4 tests) are complete. Phase S5 First-Party Specialized Pack Catalog and Fixtures is merged into `main` through PR #282 (`61a3d82`): first-party catalog entries in `catalog/packs/specialized-engineering/` (desktop Tauri, embedded firmware, cloud Terraform, game development), fixture profiles in `tests/fixtures/specialized-packs/project-path-profiles.json`, pure application operations `validateFirstPartySpecializedPackCatalog` and `resolveFirstPartySpecializedPackDetection`, and contract test suite `tests/engineering-quality-specialized-first-party-packs.test.ts` (5 tests) are complete. Phase S6 Client Surfaces is merged into `main` through PR #283 (`58c2746`): shared viewmodels/runtime bridge, CLI command `runSpecializedPacksCliCommand`, daemon RPC methods `intentloom.specialized-packs.catalog.v1` and `intentloom.specialized-packs.detect.v1`, MCP tools `intentloom_specialized_packs_catalog` and `intentloom_specialized_packs_detect`, and contract tests `tests/cli-specialized-packs.test.ts`, `tests/daemon-specialized-packs.test.ts`, `tests/mcp-specialized-packs.test.ts`, plus Desktop/TUI parity cases are complete. Phase S7 Deterministic Checks is merged into `main` through PR #284 (`cd4e6b8`): versioned check definition/result/report contracts (`QUALITY_SPECIALIZED_PACK_CHECK_*_SCHEMA_URN`), strict validator runtime boundary, pure application engine (`registerSpecializedPackCheckDefinition`, `runSpecializedPackDeterministicChecks`, `resolveFirstPartySpecializedPackChecks`), first-party check definitions for all four specialized packs, and contract test suite `tests/engineering-quality-specialized-deterministic-checks.test.ts` (7 tests) are complete. S7 client surfaces are implemented and verified as a separate read-only increment: CLI/application `checks`, daemon `intentloom.specialized-packs.checks.v1`, MCP `intentloom_specialized_packs_checks`, shared viewmodel, and Desktop/TUI parity/boundary tests are complete.

- Duty Watch governance contracts (Phase 1), proposal CLI `intentloom adopt --plan` (Phase 2), transactional apply & rollback engine `intentloom adopt --apply` (Phase 3), pack update 3-way migration `intentloom update` (Phase 4), conformance & security profiles `intentloom conformance` (Phase 5), provider synchronization `intentloom sync` / `intentloom diff` (Phase 6), Memory & Security Candidates M1–M4, S1–S5, Daemon Protocol Contracts for Second Clients, Read-Only Interactive Surfaces TUI, Agent Workspace Discuss & Inspect Modes, Agent Workspace Plan, Review & Apply Modes, Neutron Autonomous Subagent Orchestration & Local Workspace Sync Engine, and Evidence-Backed Engineering Assessments roadmap (Phases A1–A22: Envelope Protocol, Evidence References, Finding Projections, Architecture Slice, Technical Debt Map, Canonical Report Model, Application Operation, Quality Packs, Checker Adapters, Graph Providers, Performance Baseline Evidence, Monorepo/CI Assessment, AI Engineering Controls, Target-State Remediation Roadmap, Agent Workspace Conversational Explanation, Desktop/UI ViewModel Adapter, Historical Comparison, Incremental Assessment, Remediation Planning Integration, Report Renderers, and Public Contract Stabilization) are merged into `main`.
- v1.0 compatibility phases 1–4 are merged into `main`: ADR-0043 and contract tests, the v1 migration/protocol guide and upgrade tests, client-surface equivalence evidence and tests, and the security/supply-chain audit and tests.
- The bounded provider-evidence cache increment is merged into `main` through
  PR #177 (`112b4a4`). It persists only normalized redacted `available` results,
  enforces a maximum 15-minute TTL, and exposes provider/project-scoped purge;
  the `intentloom clean --cache` CLI adapter is merged through PR #182
  (`1904908`), and credential resolution now
  supports explicit invocation tokens and the documented GitHub/GitLab
  environment aliases. Cleared inputs are treated as locally revoked; remote
  provider token deletion and rotation remain out of scope.
- The merged read-only hardening increment adds deterministic adversarial
  external-MCP payload coverage and a CLI/MCP structured-result equivalence
  contract for release analysis. PR #188 adds the live-provider adversarial
  corpus as test-and-fixture coverage only. The current follow-up closes the
  existing CLI `evidence fetch` parser gap and verifies endpoint-wide pagination,
  rate-limit halting, and CLI/provider JSON equivalence without adding provider,
  network, authority, or mutation capability.
- `apps/desktop` carries an imported design system in `src/design/`: a token
  layer, six component groups, vendored Lucide glyphs, self-hosted fonts, and the
  vector logo masters (ADR-0044). Five design components (`Card`, `Tabs`,
  `Modal`, `EmptyState`, `StatusChip`) are now integrated across all seven
  Desktop view modules. Icons and fonts are local, so the zero-external-network
  invariant still holds and is now also true offline.
- The Desktop Extension Ecosystem roadmap's D2 through D5 declarative and
  sandboxed contribution surfaces are merged into `main` through PR #161
  (`e71a239`, 2026-08-01): Extension Host API and contribution types
  (ADR-0045), theme contribution and design-token bridge (ADR-0046), view
  sandbox and frame protocol (ADR-0047), command palette contribution and
  action registry (ADR-0048), provider UI and extension settings integration
  (ADR-0049), and renderer contribution and panel placement (ADR-0050). No
  arbitrary third-party code execution or project mutation is enabled by this
  work; each ADR documents its trust-level boundary. The originating
  `feature/post-v1-enhancements` branch predates the squash-merge and still
  exists with its unsquashed commit history; its content is a subset of what
  is now on `main` and it carries no unmerged work.
- Commit and quality governance is now versioned in `.githooks/`,
  `scripts/validate-*.mjs`, and `.github/workflows/governance.yml`. Hooks are
  explicitly enabled per checkout with `pnpm hooks:install`; CI independently
  validates commit structure, attribution, whitespace, and production-file
  budgets. On `main` at `5cde03d`, authorship intent is documented but the
  commit validator still rejected `Co-authored-by` trailers until the
  `fix/transparent-ai-authorship` reconciliation lands: truthful co-authorship
  permitted, promotional attribution still rejected.
- `pnpm lint` now runs `oxlint` (config in `.oxlintrc.json`) instead of
  duplicating `pnpm typecheck`. `typescript-eslint` cannot parse this
  repository's TypeScript 7 toolchain yet (upstream tracking issue), so
  `oxlint` was adopted instead of a non-functional ESLint setup; `pnpm lint`
  is wired into `pnpm verify` and the Compatibility CI job. `correctness` and
  `suspicious` categories are errors; `react/react-in-jsx-scope` is off
  (the Desktop app uses the automatic JSX runtime); `unicorn/no-array-sort`,
  `unicorn/no-array-reverse`, and `vitest/require-mock-type-parameters` are
  warnings tracking pre-existing debt rather than new violations.
- Branch governance now requires new dedicated branches to use a change-type
  prefix such as `feat/`, `fix/`, `refactor/`, or `docs/`, with a short
  kebab-case description; actor, tool, model, and harness prefixes such as
  `codex/` are prohibited for new branches. Existing historical refs are not
  renamed by this documentation rule.
- The canonical catalog now includes project-aware task routing, focused feature
  discovery, fresh completion verification, and external-skill/plugin review.
  ADR-0051 keeps these as first-party provider-neutral procedures informed by
  pinned external method reviews; no external plugin, hook, telemetry, updater,
  or runtime dependency is bundled. Structured routing and managed external-skill
  import contracts are merged through PR #213; optional provider bridges remain
  deferred. A separate, project-owned copy of Matt Pocock engineering skills
  now lives in `.agents/skills/` and `.claude/skills/` (not catalog, not
  generated adapters).
  `grilling` is the on-repo decision gate; activation policy is
  [`MATT_POCOCK_SKILLS_ADOPTION.md`](docs/governance/MATT_POCOCK_SKILLS_ADOPTION.md).
- ADR-0052 accepts a first-party provider-neutral Agentic Evaluation and
  Execution Harness architecture and phased plan. Phases H1-H9 and curated-
  skill phases C4-C6 are merged into `main` through PR #213 (`a173931`), PR
  #214 (`8a1ce50`), and PR #216 (`cec3f45`). The increment includes read-only
  CLI and MCP inspect/replay consumers, structured task routing, managed
  external-skill import normalization, fail-closed adoption enforcement, and
  deterministic fixture-backed evidence for replay, purge, and transactional
  rollback. PR #233 merged the remaining deterministic rollback evidence and
  the Windows Node 22 compatibility timeout correction; PR #234 merged the
  separate provider-neutral performance-benchmark specification; PR #235
  merged the post-merge reconciliation and platform-specific Node 22 timeout
  corrections; PR #237 merged the focused Windows Node 22 package-readiness
  timeout correction; PR #238 merged the documentation-only reconciliation
  of the post-merge state. Real
  provider/model/CLI-agent adapters, certification claims, benchmark runner,
  and effectful mutation remain deferred.

These statements must be revalidated against code, tags, CI, and Git history
before a new release or implementation milestone is declared complete.

## Recently fixed

- Real Vii Nx dogfood: `inspect` selected unsupported `nx`, adoption scanned
  `.nx/cache/**`, and nested README/docs created false `public-readme`
  ambiguity. Inspect now reports Nx as workspace topology and selects a
  supported engineering profile; generated Nx directories are excluded; only
  the root README is `public-readme`. A follow-up keeps specialized
  architecture, ADR/process, security, and RFC documents from competing for
  the generic architecture concept. Formatter-only JSON changes in
  `.aif/source-map.json` and `.aif/manifest.lock.json` are no longer reported
  as `intentloom diff` drift. See
  [`2026-08-17-vii-nx-existing-project.md`](docs/releases/dogfooding/2026-08-17-vii-nx-existing-project.md).
- First real Vii post-adoption development cycle is recorded: kas-labs/vii
  PR #76 (Core reference Scope-owned Computed), green consumer CI, post-merge
  healthy doctor and empty `intentloom diff`. The former
  `instruction-files-conflicting` warning was a false positive caused by
  classifying all `.github/**` paths as Copilot instruction roots; fixed on
  branch `fix/instruction-file-taxonomy`. See
  [`2026-08-18-vii-first-development-cycle.md`](docs/releases/dogfooding/2026-08-18-vii-first-development-cycle.md).
  This does not close W9–W12 workspace retrofit dogfood or authorize Desktop
  adoption implementation.
- Selecting a project in the Desktop app deadlocked the whole window (main
  event-loop thread blocked on a native dialog call that itself needed that
  thread's event loop). Fixed by dispatching all six Tauri commands through
  `tauri::async_runtime::spawn_blocking`; merged in PR #161 (`e71a239`).
- The GitHub Pages "Documentation" workflow failed because Pages was never
  enabled for the repository, and once enabled, failed again on an invalid
  `pnpm/action-setup` pin (PR #162, `101026d`). Both are fixed;
  `https://vitala89.github.io/Intentloom/` serves the built VitePress site
  (verified 2026-08-01, HTTP 200).
- 4 of 5 open Dependabot alerts (vite/esbuild/launch-editor, all transitively
  pulled in by vitepress) are fixed for real via a `pnpm.overrides` entry
  forcing the patched `vite@8.1.5`/`esbuild@0.28.1` already used elsewhere in
  the workspace, rather than another documented exception (PR #163,
  `32b22bc`). Alert #2 (`glib`, Rust/Tauri) remains under its existing
  approved exception, expiring 2026-10-29. Alert #2 is GHSA-wrw7-89jp-8q8g:
  `glib::VariantStrIter` unsoundness. Cargo confirms that `glib 0.20.0` cannot
  satisfy the current `gtk 0.18.2` constraint used by Tauri 2.11.5, so no
  safe point update is available; no direct `glib` or `VariantStrIter` use
  exists in the Desktop source.
- All 4 open CodeQL `js/polynomial-redos` alerts are fixed: 3 in
  `parseSkillProgressive`'s markdown section extraction, 1 in the validator's
  markdown-link reference scanner, both replaced with linear-time manual
  scanners (`extractMarkdownSection`, `findMarkdownLinkTargets`) instead of
  the lookahead/unbounded-backtracking regexes CodeQL flagged (PR #164,
  `72f0d71`). The validator fix took two attempts; see `DUTY_WATCH.md`,
  2026-08-01, for why the first one still wasn't linear.
- Project Inception phases I1-I10 are merged through PR #167 (`cc2bf3c`). The
  package-name sanitizer now uses deterministic character mapping and manual
  prefix/hyphen trimming, with no regex-based processing of the blueprint name.
  PR #167's CodeQL, dependency, governance, and cross-platform compatibility
  checks passed.
- Provider evidence cache retention/deletion hardening is merged through PR
  #177 (`112b4a4`). Cache records are versioned, redacted-only, bounded to a
  15-minute maximum TTL, and purgeable by provider/project without mutating
  project-owned files. The final PR checks passed across CodeQL, policy, and
  Ubuntu/macOS/Windows Node 22/24 matrices.

## Active focus

1. Engineering Workspace **W0–W12** are complete on current `origin/main`.
   **Desktop Existing-Project Adoption: COMPLETE** (PRs #337–#353; final
   maintainer evidence
   [2026-08-21-vii-desktop-adoption-completion.md](docs/releases/dogfooding/2026-08-21-vii-desktop-adoption-completion.md)).
   Do not invent a W13.
2. **P3 S8 External Specialized Pack Lifecycle: COMPLETE.** Evidence chain:
   S8a PR #319 (`907e6ad`), S8b #355 (`ef8d838`), S8c #356 (`da78b73`), S8d
   #357 (`71d0876`), S8e #359 (`70e997d`), S8f1 #361 (`8581df6`), S8f2 #363
   (`d1581b8`), plus docs follow-ups #360 and #362. S8f2 Desktop human
   approve/activate merged in #363; maintainer Desktop `tauri dev` acceptance
   on a disposable dogfood project passed preview, explicit approval, Applied
   referenced lock persistence, Already applied idempotency, pin Conflict
   fail-closed, stale-approval and root-switch protections, unsafe capability
   rejection, and Doctor health of the activated pin. No auto-install, network
   fetch, marketplace, MCP mutation, or TUI activation. Deferred post-S8
   surfaces are not completion blockers. Evidence:
   [2026-08-22-specialized-packs-s8-completion.md](docs/releases/dogfooding/2026-08-22-specialized-packs-s8-completion.md).
   P4 may now receive a separate maintainer brief; do not start P4 from this
   state update.
3. The next **published** version is **undecided**. Maintainer options, not a
   pick: stay unpublished on npm until an explicit publish brief; later `1.0.x`
   metadata/docs release; `1.1.0` (or another minor) after a real release-gate
   brief. Do not tag `v0.6.0-beta.1` as the next action.
4. Keep bottleneck inference, remote ingestion, model-based judgments, and any
   autonomous mutation behind separate approved specifications and threat review.

## Architectural invariants

- Platform first, interfaces second.
- Desktop depends on public platform contracts. Platform code never depends on
  Desktop.
- All interactive surfaces use shared application operations rather than
  duplicating domain logic.
- Evidence precedes mutation.
- Potentially destructive actions require explicit human approval.
- Local-first and provider-neutral behavior are defaults.
- No hidden telemetry, network calls, hooks, or dependency installation.
- Protocols and schemas have one canonical source of truth.
- Backward compatibility and safe migration are explicit concerns.

## Current blockers and unknowns

- Any expansion to bottleneck, performance, causal, actor, repository-reading, persisted, remote, or model-assisted analysis requires a new ADR, specification, and threat review.
- Current `origin/main` is `64b40bb` (PR #314 post-W12 plan). That SHA is
  not a published npm release.
- Phase E5 doctor diagnostics, Phase E6 safe revocation and removal, and
  Phase E7 knowledge-provider & adapter-pack boundaries are merged to `main`.
- npm reports `latest=1.0.2` and `next=1.0.0`, re-verified 2026-08-16.
- Workspace packages are synchronized to `1.0.2`; Git tag `v1.0.2` and GitHub
  Release `v1.0.2` point at the verified `192fd05` release commit. The stable
  `1.0.2` artifact carries trusted-publishing provenance; historical `1.0.0`
  carries none because it was published manually before the release workflow.
- Published `1.0.0` tarball registry shasum is
  `434fcb624ddb3706502a29ad96b27aee36df675c`, reproduced byte for byte from
  source on 2026-07-31; the preceding `0.5.0-beta.1` shasum was
  `58b2e27eb66789f57c1e91cec46aea710a6fc241`. The current Desktop branch
  restored its locked dependencies and passes the local build and full test
  suite.
- PR #91 did not land the Desktop/TUI roadmap intent on `main`; PR #95
  recovered the Desktop design and execution baseline from clean `main` and
  merged it as commit `7025051`.
- PR #94 is merged as commit `7402687`; the resulting v1 compatibility plan is
  now active, with phases 1–4 completed and Phase 5 remaining.
- The v1.0 readiness audit and support policy are drafted in
  `docs/releases/V1_0_READINESS_AUDIT.md` and
  `docs/releases/SUPPORT_POLICY_V1.md`. Maintainer approval, release-candidate
  verification, refreshed/accepted v1 dogfooding evidence, and a green
  dependency-review workflow run remain open. The equivalent PR dependency
  review control is now defined in `.github/workflows/dependency-review.yml`;
  its release-gate result must be retained before the stable gate can close.
- PR #105 is merged as `86a1aee`; its Dependency Review, Compatibility, and
  Desktop SEA Feasibility checks passed. Dependabot alert #1 for
  `fast-uri@3.1.3` is closed after the lockfile remediation to `3.1.4`.
- PR #106 is merged as `b8f1e31`; its documentation-only Compatibility checks
  passed and reconciled the post-merge Phase 5 state.
- PR #107 is merged as `88d6f6b`; its documentation-only Compatibility checks
  passed and recorded the GTK/WebKit compatibility assessment.
- PR #108 is merged as `542633a`; its documentation-only Compatibility checks
  passed and recorded the upstream availability evidence.
- PR #109 is merged as `d191205`; its documentation-only Compatibility checks
  passed and recorded the proposed glib exception.
- PR #110 is merged as `ae63b7a`; it records the release-candidate verification
  and the Windows Node 22 process-test timeout correction. The post-merge
  Compatibility run `30409035485` passed all six Ubuntu, macOS, and Windows
  Node 22/24 jobs on that `main` commit.
- PR #111 is merged as `c21939e`; it reconciles the project and release records
  with PR #110. The post-merge Compatibility run `30409627721` passed all six
  Ubuntu, macOS, and Windows Node 22/24 jobs on that `main` commit.
- PR #112 is merged as `5d1af7c`; it completes the release-state reconciliation
  after PR #111. The post-merge Compatibility run `30410395631` passed all six
  Ubuntu, macOS, and Windows Node 22/24 jobs on that `main` commit.
- PR #113 is merged as `a0443b5`; it completes the final Phase 5 state
  reconciliation. The post-merge Compatibility run `30411096968` passed all
  six Ubuntu, macOS, and Windows Node 22/24 jobs on that `main` commit.
- PR #114 is merged as `d3da25d`; it adds the v1.0 release-gate packet and
  reconciles the release records after PR #113. The post-merge Compatibility
  run `30411737284` passed all six Ubuntu, macOS, and Windows Node 22/24 jobs
  on that `main` commit.
- PR #115 is merged as `3ee661d`; it adds current read-only self-dogfooding
  evidence and records the remaining external dogfooding follow-up. The
  post-merge Compatibility run `30446567214` passed all six Ubuntu, macOS, and
  Windows Node 22/24 jobs on that `main` commit.
- PR #116 is merged as `46a278c`; it reconciles the post-merge dogfooding state
  and records the remaining Phase 5 decisions. The post-merge Compatibility run
  `30451241803` passed all six Ubuntu, macOS, and Windows Node 22/24 jobs on
  that `main` commit, with only the known Node.js 20 action deprecation
  annotations.
- PR #117 is merged as `c20c245`; it carries the candidate release-state
  reconciliation and the bounded Windows packed-doctor test timeout. The
  post-merge Compatibility run `30456140463` passed all six Ubuntu, macOS, and
  Windows Node 22/24 jobs on that `main` commit, with only the known Node.js 20
  action deprecation annotations. The timeout change is test-only; no runtime,
  package, or dependency behavior changed.
- PR #118 is merged as `ec869e1`; it carries the final documentation-only
  reconciliation of the post-merge candidate state. The post-merge
  Compatibility run `30458387847` passed all six Ubuntu, macOS, and Windows
  Node 22/24 jobs, with only the known Node.js 20 action deprecation
  annotations. No runtime, package, or dependency behavior changed.
- PR #119 is merged as `c49bf793`; it carries the post-merge documentation
  reconciliation. Its post-merge Compatibility run `30459836027` failed only
  on Windows Node 24 because `tests/adapter-packed-process.test.ts:96` hit the
  default 5-second Vitest timeout; the other five matrix jobs passed. A
  test-only timeout extension was merged by PR #120.
- PR #120 is merged as `d076c037`; it adds the bounded test-only timeout for
  the packed all-adapter generation test. Its post-merge Compatibility run
  `30462153444` passed all six Ubuntu, macOS, and Windows Node 22/24 jobs, with
  only the known Node.js 20 action deprecation annotations. No runtime,
  package, or dependency behavior changed.
- PR #121 is merged as `83cefd3`; it reconciles the Phase 5 records after PR
  #120 and records cleanup of branches belonging to merged PRs. Its post-merge
  Compatibility run `30463844868` passed all six Ubuntu, macOS, and Windows
  Node 22/24 jobs, with only the known Node.js 20 action deprecation
  annotations. No runtime, package, or dependency behavior changed.
- PR #122 is merged as `96ba437`; it reconciles the Phase 5 records after PR
  #121 and records the final branch inventory cleanup. Its post-merge
  Compatibility run `30484088638` passed all six Ubuntu, macOS, and Windows
  Node 22/24 jobs, with only the known Node.js 20 action deprecation
  annotations. No runtime, package, or dependency behavior changed.
- PR #123 is merged as `840989a`; it reconciles the Phase 5 records after PR
  #122. Its post-merge Compatibility run `30485311670` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #124 is merged as `484fcb4`; it reconciles the Phase 5 records after PR
  #123. Its post-merge Compatibility run `30486706654` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #125 is merged as `d750acf`; it reconciles the Phase 5 records after PR
  #124. Its post-merge Compatibility run `30489057541` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #126 is merged as `9667b88`; it reconciles the Phase 5 records after PR
  #125. Its post-merge Compatibility run `30491209504` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #127 is merged as `c47eb0f`; it reconciles the Phase 5 records after PR
  #126. Its post-merge Compatibility run `30492745164` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #128 is merged as `2c7d4a4`; it reconciles the Phase 5 records after PR
  #127. Its post-merge Compatibility run `30495322242` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #129 is merged as `802da40`; it reconciles the Phase 5 records after PR
  #128. Its post-merge Compatibility run `30496928912` passed all six Ubuntu,
  macOS, and Windows Node 22/24 jobs, with only the known Node.js 20 action
  deprecation annotations. No runtime, package, or dependency behavior
  changed.
- PR #130 is merged as `3257bdf`; it carries the Phase 5 reconciliation and a
  bounded Windows-aware timeout for the existing CLI schema process test. Its
  post-merge Compatibility run `30498583852` passed all six Ubuntu, macOS, and
  Windows Node 22/24 jobs, with only the known Node.js 20 action deprecation
  annotations. No product runtime, package, or dependency behavior changed.
- PR #131 is merged as `5dc9313`; it adds `.github/dependabot.yml` for the
  root npm/pnpm lockfile and Desktop Cargo lockfile, plus `.github/workflows/codeql.yml`
  for JavaScript/TypeScript and GitHub Actions.
- PR #132 (`getrandom`), PR #133 (`@types/node`), PR #134 (`vite`), and PR #135 (`prettier`)
  are merged via Dependabot.
- PR #136 is merged as `350ad1e`; it adds `.prettierignore` to exclude generated
  lockfiles (`pnpm-lock.yaml`, `Cargo.lock`) from Prettier formatting checks, resolving
  the Dependabot CI lockfile failure.
- The latest candidate head on `main` (`46d3a2e`) passed post-merge Compatibility run
  `30527543027` (6/6 jobs) and CodeQL run `30527542998` (both Actions and JS/TS analyses).
- Exact-candidate supplemental clean-room, explicit-path, minimal, TypeScript,
  and sanitized existing-project evidence is recorded under
  `docs/releases/dogfooding/`; it does not replace real-project acceptance or
  authorize the v1.0 release.
- Dependabot alert #2 remains open at medium severity for `glib@0.18.5` in
  `apps/desktop/src-tauri/Cargo.lock`; GitHub reports `0.20.0` as the first
  patched version. A read-only Cargo tree assessment confirms it is shared by
  the GTK 0.18.x/WebKit 2.0.2 stack through Tauri/Wry; a direct `glib 0.20`
  override would leave the vulnerable 0.18 branch and is not acceptable. A
  read-only crates.io check reports the current published Tauri 2.11.5, Wry
  0.55.1, and WebKitGTK 2.0.2 versions already in the lockfile, so no
  compatible upstream point upgrade is currently available. A separate
  coordinated stack migration or explicit maintainer exception is required
  before the stable release gate can close. The recommended near-term path is
  a time-bounded scoped exception because the repository has no direct use of
  the affected `VariantStrIter` API; maintainer approval is still pending. The
  local release-candidate verification on `d191205` passed frozen reinstall,
  typecheck, build, full tests, and packed CLI smoke; support-policy approval,
  dogfooding disposition, and final release approval remain open.
- PR #160 is pushed at head `5afedd2` with the CodeQL repair and governance
  enforcement changes. The prior head `abed6a1` had two high-severity
  polynomial-regex alerts in `packages/evidence-provider/src/live.ts`; the
  repair is `a2b680d`. Hosted CodeQL and Governance reruns remain to be
  inspected. The three legacy oversized-file growths are documented as exact,
  expiring exceptions in `docs/governance/quality-exceptions.json`.
- ADR-0042 is accepted. The macOS arm64 SEA feasibility run and local Tauri
  `.app`/`.dmg` package smoke passed, including embedded sidecar hash and
  catalog-resource verification. The repository history records the
  three-platform GitHub Actions feasibility run as green in `57ff1d9`, and
  `V0_6_READINESS_AUDIT.md` records the resulting readiness claim. A private
  `apps/desktop` Tauri/React/Vite shell scaffold now exists with Unix native
  lifecycle, token ownership, canonical project selection, bounded IPC, and a
  Tokio Windows named-pipe source path; remaining work is follow-up hardening,
  not the closed v0.6 packaging gate.
- The post-merge Compatibility run for `main` at `9667b88` passed all six
  Ubuntu, macOS, and Windows Node 22/24 jobs. The historical `c49bf793`
  Windows Node 24 timeout is remediated by the test-only change in PR #120;
  GitHub still emits a Node.js 20 deprecation annotation for the current
  action versions.
- The accepted UI framework, Tauri boundary, daemon lifecycle, token ownership,
  and self-contained packaged daemon strategy are recorded in ADR-0042. The
  System Designer handoff is approved, Phase 1 contracts are validated, and
  the native bridge is connected to the fixed daemon launch/attach boundary;
  the webview now renders validated daemon information, Inspect identity,
  Doctor findings, and ProjectDiff changes in connected read-only Overview,
  Inspect, Doctor, and Diff Review views. Timeline and cross-platform transport
  remain follow-up work.
- Inspect and Doctor have application, protocol, and daemon paths. The
  `intentloom.daemon.info.v1` discovery contract now reports enabled methods,
  read-only/mutating classification, bounded limits, daemon version, and exact
  protocol compatibility. Project Diff and root-bound local Timeline now have
  typed protocol/client/daemon paths over existing read-only application
  operations, including bounded Timeline inputs and stale-root- Application-level transport cancellation delivered: `desktopClient` call() races
  `invoke()` against an `AbortSignal`, matching PHASE1_CONTRACTS.md. A compact
  `.cancel-button` renders in the topbar during any loading operation (`isConnecting`,
  `inspectStatus`, `diffStatus`, `timelineStatus`), calling `cancelOperation()`.
- Command Palette (`⌘K` / `Ctrl+K`) & Settings View delivered: global keyboard shortcut
  opens an accessible filterable command modal (`CommandPaletteModal`) with instant
  search, arrow navigation, and enter execution for all 6 views and primary actions.
  Settings & Diagnostics view renders theme settings, daemon IPC diagnostics,
  project data boundary declaration, and a keyboard shortcuts cheat sheet. All Phase 4
  items of `DESKTOP_V0_6_IMPLEMENTATION_PLAN.md` are complete. Full deterministic validation,
  legacy-handler root coverage, application-level cancellation/progress,
  complete project-operation error mapping, and Workspace RPC coverage still
  require implementation work.
- The System Designer handoff is approved by the maintainer on 2026-07-27;
  visual implementation may begin within ADR-0042 boundaries.
- The read-only Desktop shell now renders connected data across all five
  approved views: Overview, Inspect, Doctor, Diff Review, and Timeline. The
  Timeline view covers quality badges (complete/bounded/unavailable), findings
  chips, a keyboard-accessible event table (source/trust/timestamp/commit/paths),
  a detail panel per event, quality notice banners for bounded and unavailable
  results, and all nine lifecycle states. No apply, mutation, shell, or network
  access was added. Timeline state is cleared on root change to prevent stale
  data across views.
- Root Confirmation UX is implemented: a backdrop-blur overlay appears when
  the user attempts to switch the project root while any view holds loaded data.
  The overlay lists the views that will be cleared and offers "Change project" or
  "Keep current". The confirmation is skipped when no data is loaded (first
  selection). Reconnect Retry Depth is implemented: `connectDaemon` performs one
  automatic retry (1500ms delay) on transient `disconnected` errors, with a
  visible amber notice in the Overview. Protocol mismatch and root errors are not
  retried automatically.
- macOS SEA feasibility spike validated locally: SEA blob (392 kB) injected into
  a 105 MB `intentloomd-sea` executable via `postject@1.0.0-alpha.6`. Daemon
  started from the SEA binary, responded to a Doctor request (`protocolVersion:
1`, `exitCode: 3`, 5 findings), shut down gracefully, and removed its Unix
  socket. `pnpm desktop:prepare-sidecar` copied the SEA binary to
  `apps/desktop/src-tauri/resources/intentloomd` (105 MB, 0755). Tauri macOS
  `.app` with packaged sidecar produced at 114 MB with sidecar embedded at
  `Contents/Resources/resources/intentloomd`. The `desktop-sea-feasibility.yml`
  CI workflow expanded with Linux apt deps, Rust toolchain + cache, SEA
  assertion step, conditional Tauri bundle steps (Linux .deb / macOS .app),
  and artifact upload. Windows CI runs sidecar boundary verification only
  (no code signing available for full bundle).

## Current milestone

The v0.5 Engineering Process Intelligence increment, the v0.6 Desktop
implementation/readiness gates, the `1.0.0` stable compatibility release, and
the `1.0.2` Pages/npm metadata release are complete. GitHub release `v1.0.2`
now points at `main` commit `192fd05`. The post-v1 read-only evidence slice is
also merged through PR #160 (`3713b15`): live GitHub/GitLab reads, external MCP
evidence normalization, and managed-extension capability validation exist in
the source and are included in the published CLI baseline.

The read-only evidence hardening gate milestone is complete and closed (`docs/releases/READ_ONLY_EVIDENCE_HARDENING_AUDIT.md`). It verifies pagination, rate-limiting, secret/token redaction, provider cache retention/purge (`clean --cache`), local credential revocation, adversarial MCP payload filtering, and CLI/MCP/daemon structured equivalence under ADR-0022 and ADR-0023.

The next planned control-plane milestone after that gate is the Agentic
Evaluation and Execution Harness described by ADR-0052. Its H0 decision,
specification, source provenance, threat boundary, and phased roadmap are
The Agentic Evaluation and Execution Harness H9 Production-Hardening Audit is complete and closed (`docs/releases/H9_HARNESS_HARDENING_AUDIT.md`). It verifies fail-closed adoption gate enforcement, cross-project isolation, event replay, state purge, transactional rollback, and the non-gating `matrix-observation` benchmark profile merged through PR #244 (`44a3819`).

The Managed Extension Lifecycle roadmap plan (`docs/roadmap/MANAGED_EXTENSION_LIFECYCLE_PLAN.md`),
Phase E2 Pre-Adoption Inspection & Capability Delta Engine (`inspectExtensionManifest`,
`computeExtensionCapabilityDelta`, `evaluateExtensionCompatibility`, `auditExtensionLicense`),
Phase E3 Transactional Resolution & Lockfile Management (`resolveExtensionAdoptionProposal`,
`applyExtensionAdoptionPlan`, `proposeExtensionAdoption`, `applyExtensionAdoption`),
Phase E4 Update Discovery & Migration Pipeline (`discoverExtensionUpdatePlans`,
`discoverExtensionUpdates`, `applyExtensionUpdate`), Phase E5 Doctor Diagnostics
(`checkExtensionHealth`, `doctorProject`), Phase E6 Safe Removal (`removeExtension`),
and Phase E7 Knowledge-Provider Boundaries (`queryKnowledgeProvider`, `GraphifyKnowledgeAdapter`)
are merged into `main` through PR #218 (`6eac1ee`), PR #220 (`af7b6e5`), PR #222 (`649f7ae`),
PR #224 (`18b6b53`), PR #226 (`56bf4bd`), PR #227 (`d65e735`), and PR #229 (`8d4eed5`).

The current implementation increment, merged through PR #173 as `341984a`, adds
bounded GitHub/GitLab pagination and deterministic rate-limit diagnostics to the
live provider boundary. Its focused and full regression suites are green; the
remaining hardening areas stay explicitly unimplemented until their own
reviewed increments.

The next redaction increment is merged through PR #175 as `26ad22d`. It applies
a shared bounded deterministic scanner to provider export, live-provider, and
external-MCP normalized fields, removing known provider token forms and
pseudonymizing email identities. Raw provider payload retention and cache
deletion are covered by later read-only increments; credential resolution now
has deterministic local-revocation semantics, while remote token deletion and
rotation remain out of scope.

## Next platform milestone

W0–W12 are complete on `origin/main` at `6996df4`. Desktop v0.6 readiness
([V0_6_READINESS_AUDIT.md](docs/desktop/V0_6_READINESS_AUDIT.md)) is a
historical implementation gate only; it is not the next publish action.

The next published version is **undecided**. Do not tag `v0.6.0-beta.1`.
Maintainer options (pick later, in a publish brief):

- stay unpublished on npm until an explicit publish brief;
- later `1.0.x` metadata/docs release;
- `1.1.0` (or another minor) after a real release-gate brief.

**Desktop Existing-Project Adoption: COMPLETE.**

Implementation merged through PRs #337 (`f98122a`), #339 (`75345ab`), #340
(`ad20ed2`), #342 (`0da48de`), #343 (`ecf09c8`), #344 (`dcf1c4e`), #345
(`0385e63`), #346 (`fa26b9f`), #347 (`6dbc571`), #348 (`79afa86`), #349
(`24924c3`), #350 (`acb262d`), #351 (`e7fab31`), #352 (`a2a4be4`), and #353
(`a9ad998`). Plan:
[DESKTOP_EXISTING_PROJECT_ADOPTION_PLAN.md](docs/roadmap/DESKTOP_EXISTING_PROJECT_ADOPTION_PLAN.md).
Security review:
[DESKTOP_ADOPTION_PRE_APPLY_SECURITY_REVIEW.md](docs/roadmap/DESKTOP_ADOPTION_PRE_APPLY_SECURITY_REVIEW.md).

The full lifecycle is implemented and evidence-backed: existing project
selection, Inspect, Adoption Preview, project-owned decisions, Prepare,
Revalidate, Approve, Apply, catalog-bound generation, replay/idempotency,
Doctor, Diff, daemon lifecycle, packaged SEA sidecar, root switching,
operation cancellation lifecycle, and dev-mode daemon launch.

First Apply on disposable Vii pre-adoption SHA `93e072c` wrote 25 changes
(`Ready`), including 21 Codex skills, `.aif` config/metadata, and Cursor rules;
second Apply on the unchanged tree returned `Already applied` with 0 changes.
Final maintainer verification on adopted `vii-desktop-final` passed packaged
Connect, Doctor (0 errors, profile `typescript`, `installation-healthy`),
Refresh Doctor, Diff (0 changes/conflicts/security errors), root switching,
Cancel lifecycle, and `tauri dev` Connect/Doctor/Diff. Canonical CLI
doctor/diff agree on the adopted tree.

Crash-safe recovery, external-editor TOCTOU, leftover daemon processes after
some recovery paths, and documented spawn races remain accepted residuals; they
do not block this milestone. Portable adoption, migrations, future provider
support, and enterprise flows remain separate roadmap work. See
[2026-08-21-vii-desktop-adoption-completion.md](docs/releases/dogfooding/2026-08-21-vii-desktop-adoption-completion.md)
and the historical interim record
[2026-08-19-vii-desktop-full-adoption.md](docs/releases/dogfooding/2026-08-19-vii-desktop-full-adoption.md).

P1 defers real workspace dogfood to the maintainer
([2026-08-16-workspace-public-gate.md](docs/releases/dogfooding/2026-08-16-workspace-public-gate.md)).
Named follow-ups after P1: Neutron N1 then N2 (P2, complete), P3 S8
(complete), CLI `command.ts` decomposition P4l1–P4l16 complete on `main`
(`ede3511`, PR #421); post-P4l16 `command.ts` is 171 physical / 167 effective
(thin router; exit condition satisfied per
`docs/roadmap/CLI_COMMAND_TS_DECOMPOSITION.md`). Neutron N3 Slice 1 (contract +
validator) and Slice 2 (deterministic `assembleNeutronContext` assembly core)
are implemented; Slice 4 (N2 pre-turn hook feeding `assembleNeutronContext`
into `runNeutronN2ReadOnlyLoop`) is implemented; see
`docs/roadmap/NEUTRON_N3_CONTEXT_ASSEMBLY_BRIEF.md`. **N3 runtime milestone
is complete** for application/test integration. N3 context assembly now feeds
N2 read-only model turns. **N4 Slice 1** adds the capability-scoped tool-router
foundation with one read-only `inspect` tool. **N4 Slice 2** expands the
read-only catalog (`doctor`, `memorySearch`, `timeline`, `conformance`,
`securityAudit`, `projectDiff`) behind the same fail-closed router. **N5
maintainer brief** is in
`docs/roadmap/NEUTRON_N5_EXECUTABLE_TASK_GRAPH_BRIEF.md` (maintainer decision:
N5 before mutation routing). **N5 Slice 1 implemented** — pure scheduler
foundation in `@intentloom/application/neutron-scheduler` (execution graph
validation, deterministic ready/waiting/blocked classification, capacity-aware
selection, pure state transitions). **N5 Slice 2 implemented** — one-node
execution through N3/N2/N4 (`executeNeutronTaskNode`). **N5 Slice 3
implemented** — local-first leases and one bounded concurrent scheduling wave
(`executeReadyNeutronTaskNodes`). **N5 Slice 4 implemented** — bounded retry,
cancellation propagation, timeout recovery, and stale-attempt protection.
**N5 Slice 5 implemented** — deterministic graph aggregation, stale
project/checkpoint/profile detection, and provenance completion
(`aggregateNeutronTaskGraphResults`, `reconcileNeutronTaskGraphExecution`);
no full graph runner.
**No autonomous multi-agent execution.** N5 runtime milestone complete for
the authorized read-only scheduler.
The mutation-routing maintainer brief is
`docs/roadmap/NEUTRON_MUTATION_ROUTING_BRIEF.md`. **Mutation Slice 1
implemented** — proposal, bound-approval, and Apply-preflight protocol
contracts plus structural validators. **Mutation Slice 2 implemented** —
host-side semantic preflight for `approved-transaction-apply` (digest,
root/project/session binding, project-state fingerprint, exact affected
scope, realpath/symlink containment, expiry, cancellation, capability, and
an injected replay-check boundary). No Apply, no N4 write tool, no durable
consumption store, no project mutation lock acquisition, and
`NeutronRuntimeSession.mutationAllowed` remains literal `false`. **N6
read-only maintainer brief prepared**
(`docs/roadmap/NEUTRON_N6_DESKTOP_READONLY_BRIEF.md`). **N6 Slice 1 implemented** — daemon Neutron session RPC and Desktop read-only
session shell. **N6 Slice 2 implemented** — bounded N3 context visibility and
structured N4 read-only tool activity on the completed turn snapshot. **N6 Slice 3
implemented** — Desktop visibility for canonical N5 executable task graphs
(`intentloom.neutron.graph.get.v1` / `.execute.v1` / `.cancel.v1`): one latest
graph per session, one scheduling wave, attempt history, concurrency 1–4,
runtime-acknowledged cancellation, timeout distinct from failure, and stale
project/checkpoint/profile with no auto-rerun. No event bridge. `mutationAllowed`
remains literal `false`. **N6 Slice 4 implemented** — Desktop authoritative
result/evidence/provenance UX: structured graph/session outcome separate from
model prose, accepted/stale/budget/warning semantics, usage and fingerprint
projection, progressive evidence panel; graph snapshot extended with canonical
usage/output digest and bounded node context/tool evidence. Read-only;
`mutationAllowed` remains literal `false`. **N6 Slice 5 implemented** — Desktop
read-only mutation proposal review: canonical `NeutronMutationProposal` on the
session viewmodel, structured graph projection (not model prose), review panel
with **Mutation not authorized**, path scope via `DiffViewer`, no Approve/Apply.
**Mutation Slice 2.5 implemented** (merge `a75edad5a8501480fa74ed3eb7b40e9ffdcd3f33`,
PR #494): content-bound `NeutronMutationReviewArtifact`, canonical content-bound
`planDigest`, payload verification helper, exact path-set equality, and
`declared-paths-only` generated-file sync mode (no implicit `.aif` metadata
widening). **Mutation Slice 3 implemented** (merge
`816b0ccacafc62c8a1e13a4dbdb452a4cd70a392`, PR #497): host-only
`applyApprovedNeutronMutation` claims a content-bound approval, takes an
exclusive realpath project lock, revalidates immediately before the first
write, and runs declared-path `executeApprovedApplyPlan` exactly once. Model
`grantedApprovals` cannot authorize mutation. Original Slice 3 kept claim
and transaction authority in process memory. **Mutation Slice 3.1
implemented** (merge `cb93edb3f66d90d2522514ae4e9b0725796a0e46`, PR #500):
production Apply requires an injected store or host
`durableStateDirectory`; claimed/executing/applied/failed states survive
restart; replay after restart cannot write again; corrupted durable state
fails closed. **Mutation Slice 4 implemented** (merge
`b5c9a9556648382343bd90cc5e2c277d0775cf32`, PR #503): independent post-Apply
byte/path verification, observed project-state digests, sanitized rollback
evidence on failed sync, and durable verification status. `applied` and
`verified` stay distinct; verification failure never retries Apply.
**Mutation Slice 5 implemented** (merge
`0eb326986537f125abfefc573e6709824914b37c`, PR #507): N5 proposal/review
integration — authoritative completed attempts may emit a strict
`mutation-proposal` candidate; the host materializes a content-bound review
artifact and stops at the review boundary. **Slice 5.1 hardened** (merge
`b36d836c05591599f2526f0d3f5302e7edce8f5b`, PR #510): stale graph reports
fail closed before authoritative proposal materialization (current project
fingerprint gate; no silent rebind of candidate bytes across project states);
production proposal capability now intersects node, parent, session, profile,
and ceiling through the session runtime path. Authoritative materialization
requires current project authority. `expectedOutput` preview remains
non-authoritative. N5 does not Apply. Graph-linked Apply remains host
composition only after separately issued approval and stale revalidation.
Proposal nodes keep `mutationAttempted: false`.
`NeutronRuntimeSession.mutationAllowed` remains literal `false`. N4 catalog
remains read-only. The Slice 3 security review remains the historical NO-GO
for Apply on pre-2.5 contracts
([`NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md`](docs/roadmap/NEUTRON_MUTATION_SLICE3_SECURITY_REVIEW.md)).
Desktop Approve/Apply UX, Desktop verification UX, host rollback execution /
Undo, any N4 mutation tool, optional N3 Slice 5, and P4l17 are not
authorized. The Desktop mutation host-flow brief is
[`NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md`](docs/roadmap/NEUTRON_N6_DESKTOP_MUTATION_HOST_BRIEF.md).
**D1 implemented and merged** (PR #516, merge
`ca87a2532d1e4965655f97d39efb21fc8ad36437`): Desktop can retrieve
authoritative exact mutation review content through trusted read-only transport
(`intentloom.neutron.mutation.review.list.v1` /
`intentloom.neutron.mutation.review.get.v1`; host payload store only).
**D2 implemented and merged** (PR #519, merge
`2d3dfed9296ee998a458379db81ac5c0e1fa9e67`; final implementation head
`74acec00d07afcf8c5a69e8ba667d091fcedbfa7`): Desktop exact mutation review UX
over D1 — explicit proposal selection, file-by-file current vs proposed diff,
currentness, secret-like path suppression, and EOF newline exactness. Mutation
remains impossible from Neutron Desktop (`mutationAllowed` literal `false`; no
Approve/Apply). **D3 implemented and merged** (PR #522, merge
`f629c2ef8b4c8cb962bf502eec07c1bad20dfc3a`; final implementation head
`e36a74b8bc09698b70621da31e37f7c09f6b6917`): typed
`NeutronMutationApprovalIntent`, strict validation, internal host issuer
(`issueNeutronMutationApprovalFromIntent` /
`NeutronSessionRuntime.issueMutationApproval`), adversarial tests, and
isolated canonical Apply tests. D3 does not add production Desktop Approve/Apply,
a public Approve RPC, D4 `approveAndApply`, or an N4 mutation tool.
**DL implemented and merged** (PR #525, merge
`21c7bbfb4daa389382fafd191b470b64cfed2b20`; final implementation head
`d66bb641ec62b1d6ec5eb57d0258f58b2166abc7`): legacy fake Desktop Approved
Apply production composition removed (`ApprovedApplyModal` deleted; no
fabricated `applied: true`, timeout fake mutation, or synthetic rollback
evidence from Desktop UI). Daemon `intentloom.project.approvedApply.v1`
remains unwired from Desktop spawn. DL does not authorize D4.
**Desktop `durableStateDirectory` prerequisite implemented and merged**
(PR #528, merge `be1f0201e968846765f7efa731560886a8b50032`; final
implementation head `a3eb8c96b5012283107eb361c14fecd69025e22e`): the
Desktop host derives `<app_data>/neutron-mutation-state`, restricts it to
`0700` on Unix, and passes `--neutron-mutation-state-dir` on trusted
Desktop/SEA daemon launches. The daemon validates that path and stores it
on `createNeutronSessionRuntime` for Slice 3.1 composition. No new
approval store or lock. **D4 implemented and merged** (PR #534, merge
`0da5612e45d99454eb765cb370a058187ef47f94`; implementation branch
`feat/neutron-desktop-approve-and-apply`; starting main
`67c0a58d850d9d566177fd920bc8b3fd8da654c4`; final implementation head
`42d8810308326bb69e29ac499962626fe42ea393`). Production Desktop now has one
bounded host Approve & Apply operation,
`intentloom.neutron.mutation.approveAndApply.v1`. The renderer sends only
`root`, `sessionId`, `projectId`, `graphId`, and `proposalId`. The trusted
host resolves the authoritative D1 review bundle, constructs the D3 approval
in-process, and calls canonical graph Apply with the host
`durableStateDirectory`, Slice 3 / 3.1 durable claim, replay protection, and
project lock, then Slice 4 verification. The raw `approvalToken` stays
host-only. There is no public Approve-only RPC and no Apply-by-token RPC.
The mutating method is a dedicated Tauri command, not
`invoke_neutron_request`. Model authority is unchanged:
`mutationAllowed` remains literal `false`, and N4 remains the seven
read-only tools. **D5 Slice 1 implemented and merged** (PR #537, merge
`866c96ab6fd1a1265dfc46a8840117baaaebd0b6`; implementation branch
`feat/neutron-desktop-mutation-status-recovery`; starting main
`d62b10a67051fc0f5f1ccb4d8a863c69bca0b1c8`; initial head
`0793cdc1624049dd477be07bc85d9fb6c5039816`; final audited head
`c366d9f7d8d27f2a6f92b328ee775e1ceab53381`). Read-only
`intentloom.neutron.mutation.status.get.v1` recovers the Slice 3.1 durable
transaction outcome after a lost D4 response, through a metadata-only
`proposal-index` in the existing `durableStateDirectory`. **DESKTOP MUTATION D5 COMPLETE** (Slice 2 PR #540, merge
`bb9255a79229d9a64d611ce644c0f75caaec74bf`; final audited head
`a0c029f62c30008dde416f5f93847fca45279e0d`). Desktop treats a lost Approve &
Apply response as uncertain, then reads `status.get` once after the
same-scope daemon connection is authenticated again. It does not retry
Apply. **Post-D5 verification recovery V1 is complete** (PR #541, merge
`988954db7eb1fec49df6279ea53af40c65cefa3a`). It re-runs Slice 4
verification for an already applied transaction and does not Apply or
approve. Its durable write compare-and-sets the Slice 3.1 record digest,
so a stale cross-process retry cannot replace a newer verified result.
**Undo U1 preflight is merged** (PR #545, merge
`2c2121ef6b633ff27d22bffc4d134b01e6ebb362`). It does not execute Undo.
**Undo U2 trusted snapshot persistence is merged** (PR #547, merge
`85ae255952680fbbcc2107e0e616a2ad70452061`). New successful mutations can
store exact pre-Apply text in the host-private durable directory before
the first project write. Pre-U2 updated paths stay non-undoable.
**Undo U3 host-authorized execution is merged** (PR #548, merge
`053898f20be09f0dcaa603c869acc766c2cb60c4`). It is a separate Undo
transaction. The original Apply record stays historically applied. U3
does not verify the restored tree, encrypt snapshots, or add Desktop
Undo. Further product Undo work is paused. U4 and U5 remain unauthorized.
**Desktop Architecture R1** is merged (PR #549, merge
`22fec52f84e952269fe104fd409c7742b2087ff2`). Adoption, Foundation, and
External Specialized Pack live under `apps/desktop/src/features/`.
**Desktop Architecture R2** is merged (PR #550, merge
`0a9e56403617f67ed70d29255d39202f6c6efdc6`). Neutron source is organized
into semantic subfeatures. It does not change Neutron behavior.
**Desktop Architecture R3** is merged (PR #551, merge
`01e0c7d5454c6c88aa50ae8778e0a700709fae9e`). Shell and workspace
composition stay behavior-preserving. **Backend Architecture R4A** is merged (PR #552, merge
`05b1a2c9f282b5e083485820d7e5b8afe2045581`). It organizes
`packages/application/src/neutron/` by session, context, graph,
scheduler (with node execution), tools, and mutation stages. It does not
change Neutron behavior. **Backend Architecture R4B** organizes
`packages/protocol/src/neutron/` by runtime, session, graph, and
mutation lifecycle stages. Public protocol subpath names stay stable.
Wire semantics stay the same. R4B is merged (PR #553, merge
`2298fabb6214160d5456b7a0dda016558209386e`). **Backend Architecture
R4C** organizes `packages/validator/src/neutron/` and
`packages/daemon/src/neutron/` by runtime, session, graph, and mutation
lifecycle stages. Validator and daemon package subpath names stay
stable. Validation, RPC results, and security behavior stay the same.
R4C is merged (PR #554, merge
`25c3fb0a340eb5a92e2634517dfe1f075506fbba`). The merge is structural
only. **Daemon startup signal shutdown is merged** (PR #555, merge
`96dd39368e98a83d2a356acfe0af0213e2ffd518`). `intentloomd` registers
SIGINT and SIGTERM in `beforeListen`, before the IPC endpoint is bound,
and shutdown uses `daemon.close()`. **Architecture preflight governance is merged** (PR #546, merge
`879fb765334f59968ca97bc1a7914ada9dc35eae`). **Backend Architecture R4D**
(repository root, documentation hygiene, and the repository layout
ratchet) is merged (PR #556, merge
`f0b19c885d2aa95b041a4582e5218d2f3539f525`). It preserves the #546
preflight rules and does not change runtime, protocol, or package
behavior. Architecture stabilization R1–R4 (Desktop R1–R3 and Backend
R4A–R4D) is complete. The next maintainer-authorized architecture program
is packages stabilization. P1A is the application audit and plan in
[PACKAGES_STABILIZATION_PLAN.md](docs/architecture/PACKAGES_STABILIZATION_PLAN.md),
merged as PR #557 (`ded6e0a7031d31f3181e22d0495418552aa60745`). P1B
extracts the six conformance summary operations into
`packages/application/src/project-conformance-summaries.ts` and is
merged as PR #558 (`5dac7f0556498949eb2ab33fae6e89e3cbdcfb68`). The
application root still exports those six names. P1C extracts the host
filesystem port and adapters into
`packages/application/src/host-file-system.ts` and is merged as PR #559
(`762f979890f90a8064de756cd038195bb49646ef`). The application root still
exports `FileSystem`, `nodeFileSystem`, and `createMemoryFileSystem`.
P1D extracts `secretLikePath`, `inside`, and `projectRelativePaths` into
`packages/application/src/project-path.ts` and is merged as PR #560
(`7713318aa0390cad0ecb2e0313422ba0f66ae6bb`). Those three names stay
internal. P1E.1 retargets Engineering Quality `FileSystem` and
`nodeFileSystem` imports from the application root to
`packages/application/src/host-file-system.ts` and is merged as PR #561
(`d64eebadf099019c26cb806a3f814de8ace1d7c5`). The quality/root re-export
cycle remains: `specialized-pack-external-apply.ts` still imports
`assertCanonicalProjectRoot` and `ProjectRootError` from the root.
P1E.2 audited the 33 `foundation*.ts` modules. They do not import
`FileSystem`, `nodeFileSystem`, or `createMemoryFileSystem` from the
application root or from `host-file-system.ts`. That result is merged as
PR #574 (`7596ebd156661d245eb3c7d84375ba828de10bab`). P1E.3 audited the
19 `inception*.ts` modules and found no filesystem-port imports, so no
inception PR was opened. P1E.4 retargets existing-project Adoption
filesystem-port imports from the application root to
`packages/application/src/host-file-system.ts` and is merged as PR #575
(`55f1ea362a359424e603764d9ec969535747851a`). Non-port Adoption imports
stay on the root. The Approved Apply cycle is unchanged. P1E.5 audited
the 13 extension modules and found no filesystem-port imports through
the application root, so no extension PR was opened. P1E.6 retargets the
Harness port import in `harness-benchmark-sample.ts` onto
`host-file-system.ts` and is merged as PR #576
(`0d4159b9623e65a5236ce8a9c7c225331765df83`).
`synchronizeGeneratedFiles` stays on the root, so that slice did not
shrink the 40-file re-export component. P1E.7 retargets Feature Intent
filesystem-port imports onto `host-file-system.ts` and is merged as
PR #577 (`5db19ba962882ca2bd1bd0b36195564d9d3d13c0`). The five Feature
Intent modules leave that component, which shrinks from 40 files to 35.
P1E.8 retargets Bounded Execution filesystem-port imports onto
`host-file-system.ts` and is merged as PR #578
(`3700abeadca7dc3274a4529058a7dc6c560b0cc2`).
`bounded-execution-fixtures.ts` leaves that component, which shrinks
from 35 files to 34. Apply, workspace, the workspace CLI, and the W11
barrel stay because apply still imports the Approved Apply engine.
P1E.9 retargets Continuous Loop filesystem-port imports onto
`host-file-system.ts` and is merged as PR #579
(`6742cd3be1c61d79301b8a13cb3dec13ef044064`). `continuous-loop-apply.ts`,
`continuous-loop-fixtures.ts`, `continuous-loop-w12.ts`,
`continuous-loop-workspace.ts`, and
`continuous-loop-workspace-cli.ts` leave that component, which shrinks
from 34 files to 29. Compare and the workspace viewmodel were already
outside it. P1E is complete. P1F.1 moves the nine Feature Intent modules
into `packages/application/src/feature-intent/` and is merged as PR #580
(`2451dc01faac9c12ece874c13bf3fe1918e86f9f`). `task-routing.ts`,
`skill-markdown.ts`, and `planFeature` stay at the application root.
P1F.2 moves the sixteen Harness modules into
`packages/application/src/harness/` and is merged as PR #581
(`e44f24fe282a186d662ee8b71cfa16cecd37bc05`).
`external-skill-import.ts` and `synchronizeGeneratedFiles` stay at the
application root. P1F.3 moves five Extension Inspection modules into
`packages/application/src/extension-inspection/` and is merged as
PR #582 (`14e86cd85292ba7e0fa4854824cdade14835d2e4`).
`extension-lock-path.ts` and the extension adoption, update, and
removal modules stay at the application root. The re-export component
that contains `index.ts` stays at 29 files. The four-file extension
update component is unchanged. P1F.4 found the Engineering Assessment
directory already in place, so no PR was opened. P1F.5 moves
`bounded-execution-verify.ts` and
`bounded-execution-workspace-viewmodel.ts` into
`packages/application/src/bounded-execution/` and is merged as PR #583
(`e14a5b67bf342e06ae83a55010acf76327e8a0f3`). Capability, task, apply,
fixtures, workspace, the workspace CLI, and the W11 barrel stay at the
application root. P1F.6 moves `continuous-loop-compare.ts` and
`continuous-loop-workspace-viewmodel.ts` into
`packages/application/src/continuous-loop/` and is merged as PR #584
(`6d94862b58046a5126048fc8dea1ffd60e882fb9`). Apply, fixtures, workspace,
the workspace CLI, and the W12 barrel stay at the application root.
P1F.7 moves twenty-six Foundation modules that sit outside the
workshop and scaffold-viewmodel cycles into
`packages/application/src/foundation/` and is merged as PR #585
(`aff1dd52cd66f437e5a20b5b08a658af83b0e9a2`). The two Foundation
cycles, `foundation-w8.ts`, and `foundation-flow.ts` stay at the
application root. P1F.8 moves sixteen Inception modules that sit
outside the viewmodel cycle into `packages/application/src/inception/`
and is merged as PR #586
(`d647c6ec25b21e758fa83ae04d6a31b75bc94ecb`). `inception.ts`,
`inception-viewmodel.ts`, and `inception-flow.ts` stay at the
application root. P1G.1 moves `InceptionSummary` into
`packages/application/src/inception/inception-summary-types.ts` so
`inception-viewmodel.ts` no longer imports `inception.ts`. That slice
is merged as PR #587
(`a6234a4d20c208a34be301b468f2d3774640b1a9`). Import-only cycles drop
from five components to four. The re-export component that contains
`index.ts` stays at 29 files. P1G.2 moves `FoundationScaffoldFileRow`
into `packages/application/src/foundation/foundation-scaffold-file-row-types.ts`
so `foundation-scaffold-workspace-viewmodel.ts` no longer imports
`foundation-scaffold-client-viewmodel.ts`. That slice is merged as
PR #588 (`6bbfb988ee6f4f4b686d60e7ffd3a26ecc2b3103`). After that
merge, import-only cycles were three components (sizes 3, 3, 3) and
re-export cycles were four, with the component that contains `index.ts`
still at 29 files. P1G.3
design is merged as PR #591
(`454cd7736abe37fe1f2e39c472f8e6a7e0d3d0e3`). The implementation moves
`FoundationUnderstanding` to
`packages/application/src/foundation/foundation-understanding-types.ts`
and `getFoundationWorkshop` to
`packages/application/src/foundation/foundation-workshop-lookup.ts`.
Import-only cycles are two components of size 3. Re-export cycles are
three, and the component that contains `index.ts` stays at 29 files.
That implementation is merged as PR #596
(`488067af1d39a614e718660944c7f3ae030b1be7`). P1H.1 design is merged
as PR #597 (`eeda24d7bfba504d5ea6c7a781a6a054117a8a15`,
`docs/designs/p1h1-persistent-memory/SYSTEM_DESIGN.md`). The twelve
public persistent-memory operations and three private helpers moved
out of `packages/application/src/index.ts` into
`memory/persistent-memory-store.ts` (77/82),
`memory/persistent-memory-lifecycle.ts` (200/206), and
`memory/persistent-memory-retrieval.ts` (92/96). `index.ts` re-exports
the twelve public names and does not re-export the helpers. It
measures 6,244 effective lines and 6,605 physical lines, down from
6,562 and 6,937. Import-only cycles stay two components of size 3.
Re-export cycles stay three, and the component that contains
`index.ts` stays at 29 files. The implementation is merged as PR #598
(`5f7917c1cef0997f6947932aa2f8f4186ac2decc`). P1H.2 design is merged
as PR #599 (`ff7cb79329f403220aa4b369eede4cb8f06e591b`,
`docs/designs/p1h2-agent-session/SYSTEM_DESIGN.md`). The six public
agent-session operations and the private `sessionFilePath` helper
moved out of `packages/application/src/index.ts` into
`agent-session/agent-session.ts` (177/185). `index.ts` imports and
re-exports the six public names and does not re-export the helper. It
measures 6,093 effective lines and 6,448 physical lines, down from
6,244 and 6,605. Import-only cycles stay two components of size 3.
Re-export cycles stay three, and the component that contains
`index.ts` stays at 29 files. The new module is outside every
component. Implementation is merged as PR #600
(`efce5db2b40d1f350df43d38b4b97d1ccd5c2736`). P1H.3 design is merged
as PR #601 (`6b387a34c221f967a15ef670d53bea9b76e40828`,
`docs/designs/p1h3-skill-catalog-proposals/SYSTEM_DESIGN.md`). The
design inventories sixteen public operations and recommends six leaves
under `packages/application/src/skills/`. P1H.3a moves
`parseSkillProgressive`, `discoverSkills`, and `getSkillAtLevel` into
`skills/skill-progressive-parse.ts` (132/144) and
`skills/skill-discovery.ts` (187/208). `index.ts` names those three
as re-exports and measures 5,795 effective lines and 6,119 physical
lines, down from 6,093 and 6,448. `parseSkillProgressive` stays 124
effective lines and `discoverSkills` stays 145. Both remain over the
80-line function limit. The approved design keeps them intact.
`quality-exceptions.json` is unchanged. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3.
The new modules stay outside every component. The implementation is
merged as PR #602 (https://github.com/vitala89/Intentloom/pull/602,
`460b81efd1e81f5b24a22e11d3af4680c8f28aad`). P1H.3b moves
`createSkillProposal`, `listSkillProposals`, and `getSkillProposal`
into `skills/skill-proposal-store.ts` (115/123) and
`evaluateSkillProposal`, `listSkillEvaluations`, and
`getSkillEvaluation` into `skills/skill-evaluation.ts` (135/147).
Evaluation imports `getSkillProposal` from the store. The store does
not import evaluation. `index.ts` re-exports the six names and keeps
value imports of `getSkillProposal`, `listSkillProposals`, and
`listSkillEvaluations` for the operations that remain in the barrel.
It measures 5,575 effective lines and 5,881 physical lines, down from
5,795 and 6,119. `quality-exceptions.json` is unchanged. Import-only
cycles stay two components of size 3. Re-export cycles stay three,
sizes 4, 29, and 3. The new modules stay outside every component.
The implementation is merged as PR #603
(https://github.com/vitala89/Intentloom/pull/603,
`f116d199a0783870806e8c8660d90385c106f8e1`). P1H.3c moves
`updateSkillProposalState`, `rollbackSkill`, `prepareSkillMutationPlan`,
and `applySkillMutationPlan` into `skills/skill-mutation.ts` (181/197)
and `validateSkillExtensionLock`, `listProceduralMemorySummary`, and
`inspectProceduralMemory` into `skills/skill-procedural-memory.ts`
(87/96). Mutation imports the store and evaluation. Procedural memory
imports the store and evaluation and does not import mutation. The
store does not import evaluation or mutation. `index.ts` re-exports all
sixteen skill names and keeps value imports of `listSkillProposals` and
`listSkillEvaluations` for `rankProceduralMemory`. It measures 5,339
effective lines and 5,620 physical lines, down from 5,575 and 5,881.
`quality-exceptions.json` is unchanged. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3.
The six skill modules stay outside every component. The implementation is merged as PR #604
(https://github.com/vitala89/Intentloom/pull/604,
`911b229af00fcde54d8861af83a56e7e61df0902`). P1H.3 is fully
implemented. P1H.4 design is merged as PR #605
(https://github.com/vitala89/Intentloom/pull/605,
`6a9d0d26015caa857c19d0d22415904d832ad818`). The approved contract is
`docs/designs/p1h4-security-findings-sarif/SYSTEM_DESIGN.md`. P1H.4a
moves `getSecurityFinding`, `listSecurityFindings`,
`dismissSecurityFinding`, `acceptSecurityRisk`, and
`getSecurityCoverageReport` into
`packages/application/src/security/`. `securityFindingPath` is a
module export used by the barrel and is not a package-root export.
`index.ts` measures 5,211 effective lines and 5,484 physical lines,
down from 5,339 and 5,620. The finding store is 113/118 and coverage
is 43/48. Import-only cycles stay two components of size 3.
Re-export cycles stay three, sizes 4, 29, and 3. The new modules stay
outside every component. `quality-exceptions.json` is unchanged.
P1H.4a is merged as PR #606
(https://github.com/vitala89/Intentloom/pull/606,
`ec951f32246ad0c94a145f520dc1862d9592c72e`). P1H.4b moves
`isObjectRecord` and `importSarifSecurityReport` into
`packages/application/src/security/sarif-security-import.ts` (121
effective lines, 134 physical lines). The helper stays private.
`index.ts` re-exports `importSarifSecurityReport` and measures 5,102
effective lines and 5,362 physical lines, down from 5,211 and 5,484.
`importSarifSecurityReport` remains 106 effective lines and 117
physical lines, above the 80-line function limit. The approved design
keeps that function intact. Owner: Application maintainers. Review
trigger: the next behavior change to that function.
`quality-exceptions.json` is unchanged. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3.
The three security modules stay outside every component. P1H.4b is
merged as PR #607
(https://github.com/vitala89/Intentloom/pull/607,
`7a77db52753360f0029cd266d8c95eb78c34995c`). P1H.4 is fully
implemented. Correlation and local adapters stay in `index.ts`. Known
SARIF limitations stay: partial writes, the `verified-evidence`
label, restarting ids that overwrite dismissed or accepted-risk
findings, narrow `secretLikePath` redaction, and evidence URIs that
are not canonicalized. P1H.5 design is merged as PR #608
(https://github.com/vitala89/Intentloom/pull/608,
`1d0611070b02c5e9f0f0e2816a0f560fbf18c18e`). The approved contract is
`docs/designs/p1h5-security-policy-sandbox/SYSTEM_DESIGN.md`. P1H.5a
moves `securityPolicyPath`, `getSecurityPolicy`, and
`writeSecurityPolicy` into `security/security-policy.ts` (48
effective lines, 52 physical lines), `securityBaselinePath`,
`getSecurityBaseline`, and `updateSecurityBaseline` into
`security/security-baseline.ts` (49/54), and
`checkSecurityPolicyAndBaseline` into
`security/security-policy-evaluation.ts` (83/93). The path helpers
stay private. `index.ts` re-exports the five public names and keeps
value imports of `getSecurityPolicy`, `getSecurityBaseline`, and
`checkSecurityPolicyAndBaseline` for `runContinuousSecurityAudit`.
It drops the `listSecurityFindings` value import and keeps
`securityFindingPath`. It measures 4,952 effective lines and 5,194
physical lines, down from 5,102 and 5,362. `quality-exceptions.json`
is unchanged. Import-only cycles stay two components of size 3.
Re-export cycles stay three, sizes 4, 29, and 3. The new modules stay
outside every component. The implementation pull request is #609
(https://github.com/vitala89/Intentloom/pull/609). It is merged as
`7589c6ccff5d79d1f8c6e5de34d2f521ea3caa6e`. P1H.5b moves
`sandboxCapabilityPolicyPath`, `getSandboxCapabilityPolicy`, and
`writeSandboxCapabilityPolicy` into
`security/sandbox-capability-policy.ts` (52 effective lines, 56
physical lines) and `evaluateProposalAgainstSandbox` into
`security/sandbox-proposal-evaluation.ts` (84/92). The path helper
stays private. Evaluation imports `getSandboxCapabilityPolicy` from
the policy module. `index.ts` re-exports the three public names and
keeps value imports of `getSandboxCapabilityPolicy` for
`runContinuousSecurityAudit` and `evaluateProposalAgainstSandbox` for
`reviewWorkspaceProposal`. It measures 4,833 effective lines and
5,064 physical lines, down from 4,952 and 5,194.
`quality-exceptions.json` is unchanged. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3.
The sandbox modules stay outside every component. The implementation
pull request is #610
(https://github.com/vitala89/Intentloom/pull/610). It is merged as
`2c0749dce9a31976195277971d6fb35fe663cd31`. P1H.5 is fully
implemented. P1H.6 design is merged as PR #611
(https://github.com/vitala89/Intentloom/pull/611,
`52b34c8b202cb07ab30c4f3e991dbce3815510a4`). The approved contract is
`docs/designs/p1h6-continuous-security-audit/SYSTEM_DESIGN.md`.
P1H.6 implementation moves `securityAuditReportPath`,
`getSecurityAuditReport`, and `runContinuousSecurityAudit` into
`security/security-audit-report-store.ts` (34 effective lines, 37
physical lines), `security/security-audit-invariants.ts` (221/227),
and `security/continuous-security-audit.ts` (47/48). The path helper
and `writeSecurityAuditReport` stay off the package root.
`runContinuousSecurityAudit` is 35 effective lines. `index.ts`
re-exports the two public names, value-imports the reader for the
workspace read model, and drops the four P1H.5 value imports used only
by the old runner. It measures 4,607 effective lines and 4,829 physical
lines, down from 4,833 and 5,064. `quality-exceptions.json` is
unchanged. Import-only cycles stay two components of size 3.
Re-export cycles stay three, sizes 4, 29, and 3. The new modules stay
outside every component. The implementation pull request is #612
(https://github.com/vitala89/Intentloom/pull/612). The final
pull-request head was
`c86cf64309258deec7c4ba2d916d891943f02ec9`. It is merged as
`b80614d5d65fbdbd9cbc4831a6593ead6b155280`. P1H.6 is fully
implemented. P1H.7 design is merged as PR #613
(https://github.com/vitala89/Intentloom/pull/613,
`017cb370cf4329a96d723cd83721acbb175f1827`). The approved contract is
`docs/designs/p1h7-interactive-workspace-read-model/SYSTEM_DESIGN.md`.
The feasibility verdict is C: the read model uses the approved
dependency-injection seam. Implementation is merged as PR #614
(https://github.com/vitala89/Intentloom/pull/614,
`e07fddccbc771e415bc1d9056051edb9e00b4d58`). The pull-request head
was `4ae226125c91301ae5dedfe2a2dfe87b5127110f`. P1H.7 is complete.
P1H is complete.
Desktop SEA on Ubuntu was waiting on `azure.archive.ubuntu.com`,
which did not resolve. The workflow now removes that mirror line
before installing the Tauri packages, and the step times out after
8 minutes.
`packages/application/src/workspace/interactive-workspace-read-model.ts`
measures 205 effective lines and 219 physical lines.
`index.ts` measures 4,547 effective lines and 4,769 physical lines,
down from 4,607 and 4,829. Import-only cycles stay two components of
size 3. Re-export cycles stay three, sizes 4, 29, and 3. The new
module stays outside every component. `quality-exceptions.json` is
unchanged. P1H.7 is complete. P1H is complete. P1I.1 design is
merged as PR #615
(https://github.com/vitala89/Intentloom/pull/615,
`8bc9e07c74beb701adaae9e30dacb6aec252b58f`). The approved contract is
`docs/designs/p1i1-generated-file-transaction/SYSTEM_DESIGN.md`. The
feasibility verdict is C: composition-root dispatch with leaf-owned
transaction contracts. Implementation is merged as PR #616
(https://github.com/vitala89/Intentloom/pull/616,
`b9201e9d480b34e453d08e1803f94e734d1e3f1f`). P1I.1 is complete.
Implementation keeps
`synchronizeGeneratedFiles` on `index.ts` and moves the generated-files
commit under `packages/application/src/generated-file/`. `Plan`,
`Change`, and `ChangeKind` live in
`packages/application/src/project-change.ts`. `index.ts` measures
3,760 effective lines and 3,956 physical lines, down from 4,547 and
4,769. The largest new module,
`generated-file/generated-file-transaction.ts`, is 210 effective lines
and 219 physical lines. `generated-file-sync-declared.ts` stays 302
effective lines and is 314 physical lines. Import-only cycles stay two
components of size 3. Re-export cycles stay three, sizes 4, 29, and 3.
The new modules stay outside every component.
`quality-exceptions.json` is unchanged. Ordinary `syncProject` does not
pass through the Approved Apply gate. `initProject` uses `plan` and
`apply`. The post-write corruption union has 31 codes. P1I.2 design is merged as PR #617
(https://github.com/vitala89/Intentloom/pull/617,
`e3585e8eb5f4b58bb42482e249430654375dee5b`) in
`docs/designs/p1i2-project-lifecycle/SYSTEM_DESIGN.md`. The feasibility
verdict is B+C: leaf-owned lifecycle contracts and operations, with one
composition-root binding for `synchronizeGeneratedFiles`. Implementation
is merged as PR #618
(https://github.com/vitala89/Intentloom/pull/618,
`1d8d55cbfd89792272d4d4c00512aa09465ed23d`). P1I.2 is complete.
`index.ts` measures 2,561 effective lines and 2,736 physical lines,
down from 3,760 and 3,956. The new lifecycle modules stay outside every
locked component. Import-only cycles stay two components of size 3.
Re-export cycles stay three, sizes 4, 29, and 3.
`quality-exceptions.json` is unchanged. P1I.3 design is merged as PR #620
(https://github.com/vitala89/Intentloom/pull/620,
`e93f6b9efdba11d1dd1cd98ed7072a801595320b`) in
`docs/designs/p1i3-existing-project-adoption/SYSTEM_DESIGN.md`. The
feasibility verdict is B: leaf-owned adoption workflows, with
`adoptProject` passing `syncProject` into the generated-file leaf.
Implementation A extracts `adoptProject`, `planProjectAdoption`, and
`applyProjectAdoption` into `packages/application/src/project-adoption/`
and is merged as PR #621
(https://github.com/vitala89/Intentloom/pull/621,
`527ab7f14fc199bc77d21c7e823b4cc2d5c3d926`). Measured with
`measureProductionSource`, `index.ts` is 1,878 effective lines and 2,034
physical lines, down from 2,561 and 2,736. The adoption modules stay
outside every component. Implementation B retargets the Approved Apply
type imports and is merged as PR #622
(https://github.com/vitala89/Intentloom/pull/622,
`d6b7d4955f2e58780c1ea2afe134f3217ad3fe86`). P1I.3 is complete. `approved-apply-baseline.ts` imports `FileSystem` from
`host-file-system.ts`. `generated-file-sync-declared.ts` imports
`FileSystem` from `host-file-system.ts`, `Plan` from `project-change.ts`,
and the transaction types from
`generated-file/transaction-contracts.ts`. Neither module imports
`index.ts`. `approved-apply-engine.ts` is unchanged and still imports
`synchronizeGeneratedFiles` from `index.ts`. Measured import-only SCC
membership is only the Neutron mutation trio:
`neutron/mutation/apply/neutron-mutation-apply-durable-record.ts`,
`neutron/mutation/apply/neutron-mutation-apply-store.ts`, and
`neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts`.
Measured re-export SCC membership is three components, sizes 4, 27, and 3. The extension-update quartet is unchanged. The former 29-file
component is now these 27 files: `approved-apply-engine.ts`,
`bounded-execution-apply.ts`, `bounded-execution-w11.ts`,
`bounded-execution-workspace-cli.ts`, `bounded-execution-workspace.ts`,
`engineering-quality-entry.ts`,
`engineering-quality/cli-specialized-packs-external.ts`,
`engineering-quality/index.ts`,
`engineering-quality/specialized-pack-external-apply.ts`,
`engineering-quality/specialized-pack-external-viewmodel.ts`,
`existing-project-adoption-apply-gates.ts`,
`existing-project-adoption-apply-health.ts`,
`existing-project-adoption-apply.ts`,
`existing-project-adoption-approval.ts`,
`existing-project-adoption-decisions.ts`,
`existing-project-adoption-plan.ts`,
`existing-project-adoption-prepared-plan-revalidate.ts`,
`existing-project-adoption-prepared-plan.ts`, `existing-project-w9.ts`,
`existing-project-workspace-cli.ts`, `existing-project-workspace.ts`,
`foundation-flow.ts`, `harness/harness-benchmark-sample.ts`,
`harness/harness-benchmark.ts`, `harness/harness.ts`, `inception-flow.ts`,
and `index.ts`. `approved-apply-baseline.ts` and
`generated-file-sync-declared.ts` are outside every component. The
Neutron mutation trio is unchanged. No new component appeared. The
retarget does not change runtime behavior. At the P1I.3b merge,
`index.ts` was 1,878 effective lines and 2,034 physical lines. P1J
design is in
`docs/designs/p1j-legacy-neutron-helpers/SYSTEM_DESIGN.md` and is merged
as design PR #623 (https://github.com/vitala89/Intentloom/pull/623,
`8a44e342f4001bbdc7d7196f66200269af0689b7`). That design file still uses
its design-stage wording that Option C was a proposal. The approved
implementation decision is Option C: the legacy task-record leaf is
`packages/application/src/workspace/legacy-subagent-task-record.ts`,
and `syncLocalWorkspaceState` remains on `index.ts`. The implementation
is merged as PR #626 (https://github.com/vitala89/Intentloom/pull/626,
`5efc30a0ae21525312425e69ef82ccd30e138c8a`). Measured
with `measureProductionSource`, `index.ts` is 1,804 effective lines and
1,953 physical lines. The leaf is 92 effective lines and 100 physical
lines. Moved functions stay at 3, 32, 13, and 36 effective lines.
Import-only SCC membership is unchanged: the Neutron mutation trio
only. Re-export SCC membership is unchanged at sizes 4, 27, and 3, with
the same members. The leaf is outside every component. No runtime
behavior changed. Symlink following and caller-supplied task-id
traversal that stays inside the project root but leaves
`.aif/neutron/subagents/` remain unresolved. The extraction does not
bring `index.ts` to the 400-line P1 gate. P1 is not complete. The
remaining-barrel completion design is merged as PR #627
(https://github.com/vitala89/Intentloom/pull/627,
`1abb80e1e5c7fdcb3a16c14b2897a6a6549446c9`) in
`docs/designs/p1k-remaining-application-barrel/SYSTEM_DESIGN.md`.
Architectural review on 2026-11-15 corrected the Approved Apply
recommendation to **Option B only** (leaf dispatcher, no public
override); Option C is rejected in the design. P1K.1 is merged at
`e808234d2f51d3664871f9ab294e6e7ec6c05fc8` (PR #628). P1K.2 is merged at
`b4d0ed69690408764988ca57cf4845f373410c4c` (PR #629). P1K.3 is merged at
`952555df6daa2affaf17e61151e8a0fe21c3cc60` (PR #630). P1K.4 is merged at
`65bba16250c3c98b851254c007c2b238394a6b7f` (PR #634). After P1K.4,
`index.ts` measures 1,388 effective lines and 1,483 physical lines. The
checkpoint leaf is 188 effective and 212 physical lines. P1K.5 is merged
at `eacf825947545d0ebadc60b1f8fb09e5ba82413e` (PR #635). Measured with
`measureProductionSource`, `index.ts` was 1,279 effective lines and 1,365
physical lines. The semantic-ranking leaf is 153 effective and 163 physical
lines; helpers are 6, 31, and 31 effective lines; the three public operations
stay at 23, 14, and 33 effective lines. Import-only SCC membership is `[3]`.
Re-export SCC membership is `[4, 27, 3]`. The same members remain. No runtime
behavior changed in P1K.5 scope. P1K.6 is merged at
`dbea5baf79af002a203e62ba9609c8a67c87662c` (PR #636). P1K.7 Design First is
merged at `4a4c5046e238119d60bf905f3db5c79b146c6a99` (PR #637). P1K.7
implementation is merged at `4a949b0fdecf57e785ed437ace6576918a38eee6` (PR
#638). Measured after P1K.7, `index.ts` is 965 effective lines and 1,023
physical lines. Security adapter leaves measure 29–122 effective lines.
P1K.8 is merged at `d8c5f2c5c4c06e86bf6f04d4014bcf6e68f066db` (PR #639).
Measured after P1K.8, `index.ts` is 857 effective lines and 903 physical
lines; the conversation leaf is 129 effective and 142 physical lines.
Import-only SCC membership remains `[3]`. Re-export SCC membership remains
`[4, 27, 3]` with the same members. No runtime behavior changed in P1K.8
scope. P1K.9 Design First is merged at
`84fd593bb81f2f3eff98fa6ddef0b3ae579027d1` (PR #640). P1K.9 implementation is
merged at `800716340e22a92240ab5d769f5e347f0363c1e4` (PR #643). Measured
post-extraction `index.ts` is 793 effective and 831 physical lines; proposal leaf
is 122 effective and 134 physical lines. Section 24.10 explicit owner matrix
sign-off was **not** recorded in PR #643 comments or reviews at merge (process
exception; owner reconciliation still required). Design First sequence deviation
(extraction before matrix record) remains documented in `DUTY_WATCH.md` and
section 24.10. Import-only SCC membership remains `[3]`; re-export SCC membership
remains `[4, 27, 3]`. P1K.10 Design First (section 25) is merged at
`26dfe51e56f8b37972dd167e71c6fa55e4920f85` (PR #644). The Project Owner
accepted all ten section 25.17 rows at 2026-11-28 13:20 Europe/Berlin. PR #644
had no GitHub review, and this acceptance does not backdate one. P1K.10
implementation is merged at `fecace86f4baf4a532d4cdd358f2cfc1e4c74cf3`
(PR #646, 2026-11-28 15:13 Europe/Berlin). It moves project root and timeline
into `packages/application/src/project-lifecycle/project-root.ts` and
re-exports the same bindings. Measured `index.ts` is 742 effective and 777
physical lines; the leaf is 64 effective and 69 physical lines.
`assertCanonicalProjectRoot` is 14 physical lines, `timelineProject` is 21,
and `ProjectRootError` is 9. Import-only SCC membership remains `[3]`;
re-export SCC membership remains `[4, 27, 3]`. The leaf stays outside both.
Stage A is `7e61e7168fb04096d3b2d2cfede78a80092242ec`. The production move is
`0ffa4c7a222a11b6c5a3f2eb133c7b45339f7d3e`. Neutron files,
`daemon-canonical-root.ts`, and `quality-exceptions.json` are unchanged.
P1K.10 test-quality closure is merged at
`39ee6e847c3c0053710f9726519b1769b458bd80` (PR #648, 2026-11-28 23:55
Europe/Berlin). That merge is tests and handoff documents. CodeQL run
46199057050 and Compatibility run 46199057077 succeeded, including
`windows-latest` Node 22 and Node 24. Documentation did not run for that
SHA because the Pages workflow path filters exclude those files. The latest
successful Documentation run remains 46191287660 on `78ca237`. P1K.11
Feature Planning design is merged at
`c72168aacb806acca05270d4720d45d7586a1b4e` (PR #649, 2026-11-29 13:31
Europe/Berlin). The Project Owner accepted all eleven section 26.17 rows
at 2026-11-29 13:31:01 Europe/Berlin, before that merge. Documentation run
46262718191, CodeQL run 46262718240, and Compatibility run 46262718209
succeeded on that SHA, including `windows-latest` Node 22 and Node 24.
Implementation was authorized separately at 2026-11-29 13:46 Europe/Berlin.
Stage A is `081e22776fe2e0b15876afb61f8c2119de383032`. The production
move is `4f6b1034d637a6faeb1850c314c60f670584f582`. The extraction moves
`planFeature` into `packages/application/src/feature-intent/plan-feature.ts`
and re-exports it. Measured `index.ts` is 675 effective and 710 physical
lines; the leaf is 68 effective and 69 physical lines. `planFeature` remains
66 effective and 66 physical lines, above the preferred 40-line budget and
within the hard 80-line limit. Import-only SCC membership remains `[3]`;
re-export SCC membership remains `[4, 27, 3]`. The leaf stays outside both.
`quality-exceptions.json` is unchanged. P1K.11 implementation merged at
`23f5176` (PR #650). P1K.12 design merged at
`a787faf0524414b63a4e65ad0335bb07bd65aa3d` (PR #651, 2026-12-02 23:20:06
Europe/Berlin). The Project Owner accepted all eleven section 27.17 rows
after that merge. The Compatibility workflow edits in PR #651 are an
accepted scope deviation. Main verification of `a787faf` succeeded, and
that success made the conditional implementation authorization effective.
Stage A is `a677ac769776a379cd003ef5e08a2cc51c194ba8`. The production move
is `da8e74927a53ce1f4bf388d3e34ee4030aa10c78`. It moves `planPackUpdate`
and `PlanPackUpdateOptions` into
`packages/application/src/project-adoption/plan-pack-update.ts` and
re-exports them. Measured `index.ts` is 629 effective and 659 physical
lines; the leaf is 52 effective and 57 physical lines. `planPackUpdate`
is 38 effective and 41 physical lines. Import-only SCC membership remains
`[3]`; re-export SCC membership remains `[4, 27, 3]`, with the same members
as section 8.1. The leaf stays outside both. `quality-exceptions.json` is
unchanged. The implementation merged as PR #655
(`89fbcd7c7656be0d6a37b06f1b70b575f19b2749`, 2026-12-03 22:02
Europe/Berlin). Compatibility on that commit finished as a workflow
failure: five jobs
passed, including `pnpm test`, and `macos-latest / Node 24` was cancelled
with runner id 0 and no steps. That cancellation stays cancelled. Current
main at that time, `3d641e4` (PR #657, documentation only, 2026-12-03
22:51 Europe/Berlin), passed Documentation, CodeQL, and Compatibility,
including all six test steps. P1K.13 design is proposed and is not authorized for implementation.
P1K.14 through P1K.17 have not started. P1 remains
incomplete. Transparent authorship reconciliation is merged as PR #642 at
`f076e043b4331faf1c2610f450e1e6bf7437885c`.
The 27-file component still contains
`index.ts` and `approved-apply-engine.ts`. Undo U4 and Desktop Undo U5
have not started. Ids 2 through 26 remain
literal `passed` checks. The score and hash formulas are unchanged.
The reader still does not recompute either value.
Undo U4 and Desktop Undo U5 are not started. Other post-P4 candidates remain in
`POST_W12_NEXT_INCREMENT_PLAN.md`.

The Desktop discovery/error and Diff/Timeline slices remain recorded in
[PHASE1_CONTRACTS.md](docs/desktop/PHASE1_CONTRACTS.md).

## State update rules

Update this file only when durable project state changes, for example:

- a milestone is completed or activated;
- a product or architecture decision changes;
- a blocker is added or removed;
- a new release changes the implementation baseline;
- the active focus or next recommended milestone changes.

Do not add session-by-session details here. Do not erase uncertainty without
repository evidence.
