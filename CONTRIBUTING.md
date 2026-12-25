# Contributing to Intentloom

Thank you for improving a vendor-neutral framework for AI-assisted engineering.

## Before proposing a change

- Check the v0.1 specification, architecture, and ADRs for the intended boundary.
- Read `docs/governance/CODE_QUALITY_STANDARDS.md` before changing
  implementation code.
- Propose an ADR when a change affects canonical ownership, compatibility,
  security posture, or adoption safety.
- Keep provider-specific syntax in adapters, never in the canonical catalog.
- Keep canonical core changes vendor-neutral and place provider syntax only in
  adapters.
- Do not add dependencies, hidden network access, telemetry, hooks, or automatic
  installation without an explicit product decision and documentation.

## Code quality

- Prefer hand-written production files at or below 250 formatted lines.
- Begin refactoring review above 300 lines.
- Do not create or substantially expand a production file beyond 400 lines
  without an approved exception recorded in the pull request.
- Prefer functions at or below 40 lines and do not exceed 80 lines without an
  approved exception.
- Existing oversized files must not grow by default. Extract a cohesive
  responsibility when meaningfully changing one, or record a concrete
  decomposition follow-up.
- Preserve dependency direction toward stable domain, application, and protocol
  contracts. Keep transport, UI, filesystem, provider, and framework details at
  the edges.
- Add tests for behavior changes and regression tests for bug fixes when safely
  expressible.
- Use SOLID and Clean Architecture to reduce coupling, not to introduce unused
  interfaces, layers, packages, or services.

Generated files, vendored code, lockfiles, snapshots, machine-produced schemas,
and declarative data tables follow the exemptions defined in the governance
document.

## Documentation standards

Use concise Markdown, state assumptions and unresolved choices explicitly, and
cite primary documentation for claims about provider or framework behavior.
Avoid duplicating canonical content: link to the owning document.

## Test runner

Workspace package `exports` point at TypeScript source. A second `source`
condition would repeat that path. `scripts/workspace-source-aliases.mjs`
derives one alias map from those exports. Vitest uses the full map. The
Desktop Vite config uses only the `@intentloom/protocol` entries from it.
`tsconfig.base.json` `paths` use the same map for the
package entry specifiers the composite build resolves that way. Putting
every export into `paths` pulls each source file into one program and breaks
composite `rootDir`. `tests/workspace-source-aliases.test.ts` fails when a
path disagrees with the export it came from.

`scripts/vitest-projects.mjs` classifies files by what they execute.
`tests/unit/desktop/**` is excluded from that classification. The Desktop
Vitest project owns those files alone, with environment `jsdom`.
`jsdom`, Testing Library, and `vitest-axe` are root devDependencies because
those tests live under `tests/`. React and `@tauri-apps/api` stay installed
in `apps/desktop` and resolve to those package directories. A file that
spawns the packed CLI or the
daemon executable is the `process` project. A file that spawns any other
child process is `integration`. Other in-process files are `unit`,
including tests that import more than one workspace package, because they
do not build or pack the CLI. `tests/architecture/desktop/**` stays in
`unit` and runs in Node. `unit` and Desktop run files in parallel.
`integration` and `process` run serially, in that order, after `unit`, so
they do not overlap the shared `pnpm build` and `pnpm pack`.
`tests/vitest-project-classification.test.ts` fails when a
`tests/**/*.test.ts` file is in more than one project or in none.
`pnpm test:coverage` collects v8 coverage. Each package threshold in
`scripts/coverage-thresholds.json` is the measured percentage rounded down,
then lowered by 2 points. Local verification and a manual Compatibility
dispatch still run that command. Hosted development CI runs `pnpm test:smoke`
on Ubuntu Node 22 and does not replace the full suite.

## Validation

Run the repository's relevant checks, then run `git diff --check`. Documentation
changes must pass the Markdown formatter when configured. Implementation pull
requests must add tests and fixtures appropriate to changed schemas or adapters.

Also review formatted file and function budgets, dependency direction, and any
applicable domain checks. Rust changes should run `cargo fmt`, relevant tests,
and selected Clippy checks. The Desktop Rust workflow
(`.github/workflows/desktop-rust.yml`) runs `cargo fmt --check`,
`cargo clippy --all-targets -- -D warnings`, and `cargo test` for
`apps/desktop/src-tauri` on pull requests and on pushes to `main` when
`apps/desktop/**` or that workflow file changes. Tauri changes require an explicit review of
capabilities, permissions, scopes, IPC validation, and the native command
allowlist.

## Governance

Changes that alter supported tools, generated file ownership, security
boundaries, versioning, or the mandatory engineering baseline require maintainer
review and normally an ADR.

A code-quality exception must identify the rule, measured value, configured
limit, reason, scope, responsible area, and expiry or review trigger.

## Delivery workflow

1. Install the repository hooks once per checkout with `pnpm hooks:install`.
2. Create a focused branch for each task.
3. Keep every commit atomic and independently reviewable. Keep implementation,
   its tests, and required documentation together; split unrelated features,
   refactors, formatting-only changes, CI changes, and release metadata.
4. Use a Conventional Commit subject in the form
   `<type>(<optional-scope>): <summary>`.
5. Run `pnpm verify:staged` before committing and `pnpm verify` before pushing.
6. Open a pull request with its scope, validation, architecture impact,
   decomposition evidence, exceptions, and changelog impact.
7. Update `CHANGELOG.md` in the same PR when the change is user-visible.
8. Merge only after required checks and review pass.
9. Verify the resulting `main` commit before beginning release work. Merge does
   not establish release readiness. Follow
   [the engineering lifecycle](docs/governance/ENGINEERING_LIFECYCLE.md) and the
   [release process](docs/releases/RELEASE_PROCESS.md).

Authorship follows the transition in the engineering lifecycle. Accurate
existing co-authorship metadata may stay, and tool attribution lines such as
`Generated with` are permitted but not required. `scripts/commit-policy.mjs`
accepts truthful `Co-authored-by` trailers and tool attribution lines. Do not
bypass the hook.

Version changes, tags, and publication are release-only actions; see the
[release process](docs/releases/RELEASE_PROCESS.md) and
[versioning policy](docs/releases/VERSIONING.md).
