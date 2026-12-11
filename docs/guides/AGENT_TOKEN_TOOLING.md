# Agent token tooling

Optional local tools that make coding agents read less and repeat less while
they work on this repository. The selection, rules, and trade-offs are in the
[approved design](../designs/agent-token-tooling/SYSTEM_DESIGN.md). This guide
only tells you how to set the tools up and remove them.

Nothing here is required. `pnpm verify`, CI, and `pnpm hooks:install` behave
the same with or without these tools. Install them yourself, on your own
machine.

## Rules

- **No telemetry.** Use only the settings below. Do not enable a tool's usage
  reporting.
- **Tracked files stay unchanged.** After any installer runs in the checkout,
  run `git status` and `git diff`. Revert changes to tracked files, such as
  `AGENTS.md` and `CLAUDE.md`, with `git restore <path>`. The repository
  already carries the instructions the installers try to add.
- **Validation evidence is unfiltered.** RTK shortens command output. Records
  you put in a pull request or `DUTY_WATCH.md` must come from
  `rtk bypass pnpm verify` or a shell without RTK.
- **Measure before keeping.** Record a baseline before you add a tool, and add
  one tool at a time. The keep threshold is in
  [section 7 of the design](../designs/agent-token-tooling/SYSTEM_DESIGN.md#7-measurement-and-acceptance-test).

## Agent support

| Tool            | Claude Code | Codex     | Grok Build   | Antigravity CLI          | Muse Code  |
| --------------- | ----------- | --------- | ------------ | ------------------------ | ---------- |
| Graphify        | Hook        | Skill     | Unverified   | Skill                    | Unverified |
| RTK             | Hook        | Hook      | Unverified   | Rules file only          | Unverified |
| TokenEconomizer | Supported   | Supported | Experimental | Experimental, facts only | Unverified |
| ccusage         | Supported   | Supported | Unverified   | Unverified               | Unverified |

"Unverified" means the tool's documentation does not name that agent. Do not
rely on it there.

## 1. Measure a baseline with ccusage

ccusage reads local agent logs. Its official releases send one usage ping a
day unless you turn it off, so turn it off first:

```sh
npx ccusage@latest telemetry disable
npx ccusage@latest daily --offline          # Claude Code
npx ccusage@latest codex daily --offline    # Codex
```

`--offline` also disables collection for that run. Record cost and tokens per
task for a few comparable tasks before you install anything else.

## 2. Graphify: graph queries instead of broad searches

Graphify is already the repository's code-discovery tool. See the
[Graphify section of `AGENTS.md`](../../AGENTS.md#graphify) for how agents use
it. It sends no telemetry.

```sh
uv tool install graphifyy                  # or: pipx install graphifyy
graphify install                           # Claude Code skill, user profile
graphify install --platform codex          # Codex skill, invoked as $graphify
graphify antigravity install               # Antigravity
graphify extract . --code-only             # build graphify-out/ offline
```

`--code-only` keeps the build offline. Without it, documents are sent to your
assistant or to an API provider chosen by key. `graphify-out/` is gitignored.

For a search hook in Claude Code, or always-on instructions in Codex, run
`graphify claude install` or `graphify codex install`, then revert any change
to `CLAUDE.md` or `AGENTS.md`. Codex also needs `multi_agent = true` under
`[features]` in `~/.codex/config.toml` for parallel extraction.

Prefer user-profile installs. If you use `--project`, the skill lands in
`.claude/skills/graphify/` or `.agents/skills/graphify/`. Both are gitignored.

After editing code, run `graphify update .`. `graphify hook install` adds Git
hooks that rebuild the graph on commit and checkout; it is optional and local.

Remove: `graphify uninstall`, and add `--purge` to delete `graphify-out/`.

## 3. RTK: shorter shell output

RTK rewrites shell commands so the agent reads a summary of Git, package
manager, and test output. Telemetry is off unless you opt in; leave it off.
Use the global form (`-g`) so nothing is written to the checkout.

```sh
brew install rtk          # other methods: RTK installation guide
rtk gain                  # must show the savings dashboard; another tool is also named rtk
rtk init -g               # Claude Code
rtk init -g --codex       # Codex
rtk init -g --agent antigravity    # Antigravity, rules file only
```

When you need full output, prefix the command: `rtk bypass pnpm verify`.

Remove: `rtk init -g --uninstall`, then remove the binary with the package
manager you used, for example `brew uninstall rtk`.

## 4. TokenEconomizer: trial only

TokenEconomizer learns repository facts across sessions, leaves out tools that
go unused, and redirects turns that loop. Its model calls run through your own
agent and count toward your usage. What it learns stays in `~/.tokeneconomizer`.
Keep it only if your measurements meet the threshold.

Check your agent version first. Supported: Claude Code 2.1.300 to 2.1.329,
Codex 0.153.1 to 0.171.0. Grok Build 1.0.70 and the Antigravity CLI are
experimental.

```sh
git clone https://github.com/microsoft/TokenEconomizer.git    # keep this clone in place
claude plugin marketplace add "$PWD/TokenEconomizer"
claude plugin install tokeneconomizer@tokeneconomizer
codex plugin marketplace add "$PWD/TokenEconomizer"
codex plugin add tokeneconomizer@tokeneconomizer
```

In Claude Code, run `/tokeneconomizer:status`, then once per machine
`/tokeneconomizer:toolprune refresh-catalog`. In Codex, trust the hooks,
restart, and run `$tokeneconomizer:status`. Grok Build reads plugins installed
for Claude Code. For Grok and Antigravity setup, follow the
[upstream instructions](https://github.com/microsoft/TokenEconomizer#install).

Tool pruning writes only its own entries to `.claude/settings.local.json`
(gitignored) or `.codex/config.toml` (excluded through `.git/info/exclude`).

Remove: in this repository run `/tokeneconomizer:toolprune restore` (Codex:
`~/.tokeneconomizer/bin/te --host codex toolprune restore`). Then
`claude plugin uninstall tokeneconomizer@tokeneconomizer` and
`claude plugin marketplace remove tokeneconomizer`, or
`codex plugin remove tokeneconomizer@tokeneconomizer` and
`codex plugin marketplace remove tokeneconomizer`. Optionally delete
`~/.tokeneconomizer`.

## Check what is installed

```sh
for t in graphify rtk; do command -v "$t" || echo "$t: not installed"; done
ls graphify-out/graph.json
```

## Not recommended

- **claude-mem:** usage analytics on by default and an account sign-in; it
  duplicates `DUTY_WATCH.md` and `PROJECT_STATE.md`.
- **Headroom:** telemetry beacon on by default; overlaps RTK. If your
  user-level Claude configuration has the Headroom plugin enabled without the
  `headroom` program installed, its hook runs before every Bash call and does
  nothing. Disable the plugin in your Claude plugin settings.
- **context-mode, Serena, codebase-memory-mcp:** deferred. They overlap RTK or
  Graphify and add tool definitions to every request.
