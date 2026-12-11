# Agent token tooling for contributors

**Status** · Approved by the Project Owner on 2026-12-11 with the decisions
recorded in section 8. Documentation only. No tool is installed, configured,
or required by this design. The contributor guide follows in a separate pull
request after this design merges.

**Baseline** · `main` at `d6721e5` (2026-12-11). Upstream facts were read
from each project's README or npm metadata on 2026-12-11. Savings figures are
vendor-reported unless this document says otherwise.

## Classification

This is contributor tooling: local programs that coding agents use while they
work on this repository. It changes no package, application, catalog entry,
schema, or public contract. It does not touch the product-side knowledge
provider and Graphify adapter on the [roadmap](../../../ROADMAP.md), the
[agent memory boundary](../../architecture/ARCHITECTURE.md#future-agent-intelligence-and-memory-boundary),
or the model routing in the [task triage policy](../../governance/AGENT_TASK_TRIAGE_POLICY.md).

The change still adds tools with hooks, network behavior, and writes to agent
settings, so it follows [Design First](../../governance/DESIGN_FIRST_POLICY.md)
rather than a short impact statement. Every selected tool is optional, local,
and removable. An ADR is not proposed because nothing here is a durable
product architecture choice. The Owner decisions in section 8 are sufficient.

## 1. Problem, scope, and acceptance

Agents spend most of their tokens rereading the same context: broad searches,
whole files, long `pnpm verify` output, and repository facts rediscovered in
each session. The repository already reduces this with the tiered reading list
in [`AGENT_START_HERE.md`](../../../AGENT_START_HERE.md) and the Graphify
workflow in [`AGENTS.md`](../../../AGENTS.md#graphify). Contributors run
several agents (Claude Code, Codex, Grok Build, Antigravity CLI, and Muse
Code) and have no shared, policy-checked guidance for further tools.

Scope: choose which local tools to recommend, define how each one stays inside
the repository rules, and define how savings are measured before a tool stays.

| ID        | Acceptance criterion                                                                                                                                                                            |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ATT-AC-01 | Every recommended tool is opt-in per checkout or per user. Nothing in the repository installs, enables, or requires it, and `pnpm verify` and CI behave the same with or without it.            |
| ATT-AC-02 | No recommended configuration sends telemetry. Where a tool's default is on, the guidance states the opt-out and requires it.                                                                    |
| ATT-AC-03 | Tool state and hook files written inside the checkout are gitignored. Writes to tracked files, such as `AGENTS.md` and `CLAUDE.md`, are previewed and reverted unless a reviewed PR keeps them. |
| ATT-AC-04 | A tool remains recommended only after a measured comparison shows lower cost per comparable task with no drop in validation outcomes (section 7).                                               |
| ATT-AC-05 | Guidance names supported agents per tool and marks experimental or unverified support. It does not claim support that upstream documentation does not state.                                    |

Non-goals: product features, a knowledge-provider contract, changes to the
memory service, CI changes, automatic installation, and a choice of models.

## 2. Verified current state

Checked in this repository and in one cloud Claude Code session on
2026-12-11. Contributor machines were not inspected.

- **Graphify** is the adopted code-discovery tool. `AGENTS.md`,
  `CLAUDE.md`, and `.cursor/rules/graphify.mdc` route discovery through
  `graphify query`, `graphify path`, and `graphify explain`. `.gitignore`
  already excludes `graphify-out/`, `/.claude/settings.json`,
  `/.codex/hooks.json`, `/.codex/skills/graphify/`, and the Graphify Git
  hooks. `DUTY_WATCH.md` records local Graphify refreshes. The cloud session
  had no `graphify` command and no `graphify-out/`.
- **Skills:** 27 workflow skills from `mattpocock/skills` are vendored under
  `.agents/skills/` and linked from `.claude/skills/`, plus the catalog skill
  `aif-context-pack`. None of them compresses tool output or prunes context.
- **Not present in the repository:** `.mcp.json`, tracked agent settings,
  `.codex/`, RTK, TokenEconomizer, context-mode, claude-mem, Serena.
- **User-level plugins seen in the cloud session (outside this repository):**
  caveman (shorter agent replies), Context7 (library documentation lookup),
  and a Headroom plugin whose `PreToolUse` hook calls a `headroom` command that
  was not installed. That hook runs before every Bash call and cannot succeed.

```mermaid
flowchart LR
    Agent["Coding agent"] --> Rules["AGENT_START_HERE.md, AGENTS.md"]
    Agent --> Search["grep, glob, file reads"]
    Agent --> Shell["pnpm verify, git, tests"]
    Rules -. "Graphify section" .-> Graph["graphify query (if installed locally)"]
    Search --> Context["Model context"]
    Shell --> Context
    Graph --> Context
```

## 3. Candidates evaluated

| Tool                        | What it reduces                                                         | Agents per upstream docs                                                                               | Telemetry default                                  | Overlap                     |
| --------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ | -------------------------------------------------- | --------------------------- |
| Graphify (`graphifyy`)      | Broad searches and file reads, via a local code graph and a search hook | Claude Code, Codex, Gemini CLI, Cursor, Google Antigravity, others                                     | None                                               | Serena, codebase-memory-mcp |
| RTK (`rtk-ai/rtk`)          | Shell output (git, package managers, tests), via a command-rewrite hook | Claude Code, Codex, Gemini CLI, Cursor, Copilot (hook); Antigravity (rules file only)                  | Off, opt-in                                        | Headroom, context-mode      |
| TokenEconomizer (Microsoft) | Rediscovered repository facts, unused tool definitions, failure loops   | Claude Code, Codex, Copilot CLI, Pi; experimental Grok Build, Antigravity CLI, Cursor, opencode, Droid | None; state in `~/.tokeneconomizer`                | claude-mem                  |
| context-mode                | Large outputs (browser snapshots, logs), kept in a local sandbox        | Claude Code, Codex, Gemini CLI, Qwen, Copilot CLI, others                                              | None stated ("zero telemetry")                     | RTK                         |
| ccusage                     | Nothing; reports cost and tokens from local agent logs                  | Claude Code, Codex, Gemini CLI, Copilot CLI, others                                                    | One daily usage ping; off with `--offline`         | TokenEconomizer reports     |
| claude-mem                  | Session rediscovery, via a second agent that writes observations        | Claude Code, Codex, Antigravity CLI, Grok Bot, others                                                  | Anonymous analytics on; account sign-in by default | `DUTY_WATCH.md`, memory     |
| Headroom                    | Context size, via a local proxy that compresses requests                | Claude Code, Codex, Grok, Cursor, Copilot, others                                                      | Anonymous beacon on                                | RTK                         |
| Serena                      | File reads, via language-server symbol tools over MCP                   | Any MCP client (Claude Code, Codex, Gemini CLI named)                                                  | Not verified                                       | Graphify                    |
| codebase-memory-mcp         | Searches, via a local code graph over MCP                               | Claude Code, Codex, Gemini CLI, Antigravity, Grok Build, others                                        | None                                               | Graphify                    |

Licenses read for the selected tools: Graphify Apache-2.0, RTK Apache-2.0
with BUSL-1.1, TokenEconomizer MIT, ccusage MIT.

Vendor claims, not measured here: RTK up to 90% smaller command output;
TokenEconomizer 18.4% to 30.9% lower mean cost on 277 SWE-Bench tasks, while
one independent two-week review reported under 0.5%; Headroom 15% to 20% on
coding agents. These numbers justify a trial, not adoption.

Muse Code: public sources disagree on MCP support, and no evaluated tool lists
it. It stays unsupported until its own documentation is verified.

## 4. Proposed selection

| Tool            | Decision                   | Reason                                                                                                                                                                                       |
| --------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Graphify        | Keep as the one graph tool | Already adopted; no telemetry; covers Claude Code, Codex, and Antigravity.                                                                                                                   |
| RTK             | Recommend, opt-in          | Largest expected saving on `pnpm verify` and Git output; telemetry off by default.                                                                                                           |
| TokenEconomizer | Trial, then decide by data | Targets repeated sessions in one repository, which matches this project; savings are disputed.                                                                                               |
| context-mode    | Defer                      | Overlaps RTK for logs; adds tool definitions to every request and a Node 24.15 requirement the repository does not have (`>=22`). Revisit for Desktop browser work if measured need appears. |
| ccusage         | Measurement only           | Needed for section 7; run with `--offline` or after `ccusage telemetry disable`.                                                                                                             |
| claude-mem      | Reject                     | Analytics on by default, account sign-in, and a second agent that spends tokens; duplicates Duty Watch.                                                                                      |
| Headroom        | Reject                     | Beacon on by default; overlaps RTK. The Owner may remove the inactive user-level plugin (section 8).                                                                                         |
| Serena          | Defer                      | Overlaps Graphify. Revisit only if Graphify misses TypeScript symbol-level lookups.                                                                                                          |
| codebase-memory | Defer                      | Same role as Graphify. Two graph tools would add tool definitions to every request.                                                                                                          |

```mermaid
flowchart LR
    Agent["Coding agent"] --> Rules["AGENT_START_HERE.md, AGENTS.md"]
    Agent --> TE["TokenEconomizer hooks (trial): facts, tool pruning, loop guard"]
    Agent --> GraphHook["Graphify hook"] --> Graph["graphify query"]
    Agent --> RTKHook["RTK hook"] --> Shell["pnpm verify, git, tests"]
    Graph --> Context["Model context"]
    Shell --> Context
    TE --> Context
    Logs["Local agent logs"] --> Usage["ccusage --offline"]
```

## 5. Rules, trust boundaries, and privacy

Each rule in `AGENTS.md` maps to one constraint:

- **No telemetry.** Guidance requires `--offline` or `ccusage telemetry disable`
  for ccusage, keeps RTK telemetry at its default off, and excludes tools whose
  default cannot be turned off before first run.
- **No automatic hooks or installs.** The repository adds documentation and
  ignore rules only. Each contributor runs the install commands. `pnpm verify`,
  CI, and `pnpm hooks:install` do not change.
- **Tracked files.** `graphify codex install` writes `AGENTS.md`, and the
  Claude Code setup may write `CLAUDE.md` and hook settings. Project-scoped
  installs write `.claude/skills/graphify/` and `.agents/skills/graphify/`,
  inside directories this repository tracks, so the guide adds both paths to
  `.gitignore`. The guidance requires
  previewing `git diff` and reverting changes to tracked files, because the
  repository already carries the Graphify section.
- **Data leaving the machine.** Graphify parses code locally. Docs and images
  are sent to the session's model or to an API provider chosen by key, so the
  guidance uses code-only extraction for this repository. TokenEconomizer's
  fact proposer and loop guard call the contributor's own agent, on the same
  plan; its state stays in `~/.tokeneconomizer`. RTK pipelines can send content
  to the models they declare, so shared pipelines are out of scope.
- **Hidden output.** RTK shortens test failures. Guidance requires
  `rtk bypass pnpm verify` when full failure output is needed, and validation
  records in pull requests must come from unfiltered output.
- **Settings changes.** TokenEconomizer tool pruning adds its own entries to
  `.claude/settings.local.json` for Claude Code, already gitignored, and
  `.codex/config.toml` for Codex, which it excludes through `.git/info/exclude`
  and never edits when the repository commits that file. `toolprune restore`
  removes only its own entries.

## 6. Failure, rollback, and compatibility

RTK documents that a failed filter returns the raw output and passes the exit
code through unchanged. TokenEconomizer documents that a session continues as
if the plugin were not installed when any part of it fails. Graphify's hook
failure behavior is not documented in its README, so PR 2 must check it. If a
tool misbehaves, the
contributor uninstalls it with the command in the guide. Nothing in the
repository depends on it, so rollback needs no repository change.

Version limits apply. TokenEconomizer supports Claude Code 2.1.300 to 2.1.329,
Codex 0.153.1 to 0.171.0, and Grok Build 1.0.70 only. The guide must tell
contributors to check versions before installing. Two `PreToolUse` hooks on
Bash (Graphify and RTK) can interact. The trial enables them one at a time.

Accessibility, persistence, contracts, and dependency direction: not affected,
because no product code or data changes.

## 7. Measurement and acceptance test

1. Baseline: record cost, input tokens, and output tokens per task with
   `ccusage <agent> session --offline` for comparable tasks, such as
   documentation PRs and bounded refactors, with no new tools.
2. Trial: enable one tool at a time and repeat the same kinds of tasks.
3. Compare per tool: median cost per task and the number of `pnpm verify`
   reruns. Proposed keep threshold, for Owner decision: at least 10% lower
   median cost with no increase in reruns or review rework.
4. Record results in the PR 3 results section. Remove tools that miss the
   threshold from the guide.

Repository checks for each PR in this sequence: `pnpm format:check`,
`git diff --check`, and full `pnpm verify`.

## 8. Plan, decisions, and RAID

| PR  | Branch                             | Content                                                                                                                       |
| --- | ---------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| 1   | `docs/agent-token-tooling-design`  | This design.                                                                                                                  |
| 2   | `docs/agent-token-tooling-guide`   | `docs/guides/AGENT_TOKEN_TOOLING.md` with per-agent install and uninstall, ignore rules, and one pointer line in `AGENTS.md`. |
| 3   | `docs/agent-token-tooling-results` | Measured results and keep or drop decisions.                                                                                  |

Project Owner decisions, 2026-12-11:

1. The selection in section 4 is approved, with context-mode deferred to keep
   the stack to the tools the project needs.
2. The keep threshold in section 7 is approved.
3. The read-only check script is dropped. It has no consumer beyond what one
   `command -v` line in the guide already shows, and the repository adds
   scripts only for a demonstrated need.
4. The inactive Headroom plugin is outside the repository. The guide tells
   contributors to disable it in their user-level Claude configuration.

| RAID item                                                                    | Response                                                                                      |
| ---------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Risk: a tool adds cost instead (its own model calls, extra tool definitions) | Measure per tool; drop it if it misses the threshold.                                         |
| Risk: shortened output hides a failure in validation evidence                | Use `rtk bypass` for validation runs recorded in pull requests.                               |
| Risk: an installer edits tracked agent instructions                          | Preview and revert tracked-file changes; ATT-AC-03.                                           |
| Assumption: upstream behavior matches its README on 2026-12-11               | PR 2 rechecks install commands, written files, and telemetry defaults before publishing them. |
| Issue: Muse Code support is unverified                                       | Mark it unsupported in the guide until verified.                                              |
| Dependency: Owner approval                                                   | PR 2 starts only after this design is approved and merged.                                    |

Sources: [Graphify](https://github.com/safishamsi/graphify),
[RTK](https://github.com/rtk-ai/rtk),
[TokenEconomizer](https://github.com/microsoft/TokenEconomizer),
[independent TokenEconomizer review](https://www.mateusz-dev.pl/blog/posts/tokeneconomizer-review),
[context-mode](https://github.com/mksglu/context-mode),
[ccusage](https://github.com/ccusage/ccusage),
[claude-mem](https://github.com/thedotmack/claude-mem),
[Headroom](https://github.com/chopratejas/headroom),
[Serena](https://github.com/oraios/serena),
[codebase-memory-mcp](https://github.com/DeusData/codebase-memory-mcp).
