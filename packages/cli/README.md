<p align="center">
  <img src="https://raw.githubusercontent.com/vitala89/Intentloom/main/apps/desktop/src/shared/ui/assets/logo-mark.svg" alt="Intentloom" width="96" height="96">
</p>

# Intentloom

`intentloom` provides the `intentloom` command for local, vendor-neutral AI
engineering workflows. It requires Node.js 22 or newer and runs offline-first:
commands do not send telemetry or make hidden runtime network requests.

Read the [Intentloom documentation](https://vitala89.github.io/Intentloom/).

```sh
npm install --global intentloom
intentloom --help
```

The current stable release is `1.0.2`, served by the `latest` dist-tag. Pin it
with `npm install --global intentloom@1.0.2`. Compatibility
and deprecation guarantees are defined by the
[v1 support policy](https://vitala89.github.io/Intentloom/releases/SUPPORT_POLICY_V1);
the published-artifact status is recorded in the
[release state](https://vitala89.github.io/Intentloom/releases/RELEASE_STATE).

Start safely in a project:

```sh
intentloom init --dry-run
intentloom adopt --plan
intentloom inspect --json
intentloom harness inspect --file scorecard.json --json
intentloom harness replay --file scorecard.json --mode strict --json
intentloom doctor
intentloom sync --dry-run
```

Supported adapters are Claude Code, Codex, Cursor, and GitHub Copilot. Intentloom
preserves project-owned files and reports conflicts instead of overwriting them.
Writes are transactional and preceded by a reviewable plan.

`intentloom inspect` is a bounded read-only project summary. It reports detected
profile, instruction surfaces, and Intentloom metadata readiness without running
project scripts, invoking Git, installing dependencies, following symbolic links,
or contacting a network service.

The read-only harness commands accept one explicitly supplied JSON scorecard.
`harness inspect` returns the canonical summary view; `harness replay` returns a
deterministic event summary in `simulate` mode by default or `strict` mode when
requested. Both commands keep scorecard files within the selected `--root`, do
not expose raw event or artifact contents, and never repeat external effects.

Vendor names describe compatibility only. Intentloom is an independent project
and is not affiliated with or endorsed by OpenAI, Anthropic, GitHub, Cursor, or
other vendors.

See the [repository](https://github.com/vitala89/Intentloom),
[documentation](https://vitala89.github.io/Intentloom/),
[CLI reference](https://vitala89.github.io/Intentloom/reference/CLI),
[issue tracker](https://github.com/vitala89/Intentloom/issues), and
[MIT license](https://github.com/vitala89/Intentloom/blob/main/LICENSE).

## Workspace development

- **Entry points.** The `intentloom` executable runs the bundled CLI. The
  package also exports `intentloom/package.json`.
- **Workspace dependencies.** `@intentloom/application`,
  `@intentloom/evidence-analysis`, `@intentloom/evidence-git`, and
  `@intentloom/evidence-provider` are development dependencies used to bundle
  the executable. Source also imports `@intentloom/core`,
  `@intentloom/protocol`, and `@intentloom/validator` through workspace
  source aliases.
- **Tests.** CLI and process suites live in [the repository test tree](https://github.com/vitala89/Intentloom/tree/main/tests)
  under `cli*.test.ts`.

### Source layout

- `src/bin.ts` starts the executable, `src/cli-entry.ts` preserves command
  routing precedence, and `src/index.ts` is the package's compatibility facade.
- `src/dispatch/` owns command selection, global usage, and the CLI contracts.
  Only `cli-entry.ts` and `dispatch/dispatch-command.ts` reach into the command
  tree from another CLI context.
- `src/commands/<command>/` contains the command entry and its argument parser.
  Commands import within their own directory or from named contexts outside the
  command tree.
- `src/arguments/`, `src/output/`, `src/project/`, and `src/provider-cache/`
  own shared parsing, formatting, project metadata, and cache operations.
  Feature contexts such as `src/foundation/` and `src/engineering-quality/`
  own reusable presentation and operations.

Run `pnpm deps:check` from the repository root to verify the import rules.
