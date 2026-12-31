import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

const emptyAuditText = [
  "Continuous Security Audit & Verification for project-local:",
  "Security Health Score: 100%",
  "Audit Hash: 987b68b2",
  "Invariant Verification (28 checks):",
  "- [#1] No implicit network request or telemetry: PASSED (Network access disabled by default in sandbox policy)",
  "- [#2] Pure validation path for mutating paths: PASSED (Dry-run and validation functions available across application operations)",
  "- [#3] Traceable generated artifacts: PASSED (Checksum manifests and source map resolution verified)",
  "- [#4] Human confirmation required for non-identical replacement: PASSED (Adoption and proposal confirmation contracts enforced)",
  "- [#5] Security-sensitive provider behavior documented: PASSED (Provider capability declarations verified)",
  "- [#6] Metadata write paths reject symlinks: PASSED (Symlink resolution bounds enforced on file writes)",
  "- [#7] Symlink loops fail safely: PASSED (Loop detection active in filesystem security traversal)",
  "- [#8] Destination collisions abort: PASSED (Collision abort contracts active)",
  "- [#9] Transaction consistency: PASSED (Source map and manifest consistency verified)",
  "- [#10] Post-write corruption handling: PASSED (Post-write consistency checkers active)",
  "- [#11] Post-write diagnostics path safety: PASSED (Secret path redaction verified)",
  "- [#12] Adoption dry-run and doctor read-only: PASSED (Read-only guarantees verified for dry-run and doctor)",
  "- [#13] Profile detection bounded: PASSED (Profile definition schema validation active)",
  "- [#14] Daemon IPC authentication: PASSED (IPC authentication contracts active)",
  "- [#15] Inspection/conformance read-only bound: PASSED (Project inspection operations bound to project root)",
  "- [#16] Local Git read-only commands: PASSED (Fixed read-only git collection commands active)",
  "- [#17] Provider/MCP untrusted evidence: PASSED (Untrusted evidence proposal pattern enforced)",
  "- [#18] MCP typed capabilities: PASSED (MCP capability declarations typed and bounded)",
  "- [#19] MCP-triggered mutation proposal requirement: PASSED (Proposal plan and approval required for MCP mutations)",
  "- [#20] Credentials outside project config: PASSED (Secret redaction filter active for configuration paths)",
  "- [#21] Persistent-memory proposal status: PASSED (Memory proposals store proposal state prior to acceptance)",
  "- [#22] Persistent-memory explicit approval: PASSED (Memory acceptance requires explicit approval evidence)",
  "- [#23] Derived memory indexes deletable: PASSED (Memory search indexes detachable without affecting canonical state)",
  "- [#24] Agent session lifecycle local storage: PASSED (Agent session states stored locally under .aif/memory/sessions/)",
  "- [#25] Security finding SARIF untrusted input: PASSED (SARIF reports parsed as untrusted input with secret redaction)",
  "- [#26] Local security adapters read-only execution: PASSED (Built-in security adapters execute strictly read-only file checks)",
  "- [#27] Security policies and baselines enforcement: PASSED (Policy enforced (default: warn, baseline: missing))",
  "- [#28] Agent mutation proposals sandbox capability bounds: PASSED (Sandbox active (mode: proposal-only, pathRules: 2))",
].join("\n");

async function prepared(root = "/project") {
  const fs = createMemoryFileSystem();
  await fs.mkdir(root);
  return { fs, root, dependencies: { catalogRoot, fileSystem: fs } };
}

async function invoke(
  args: readonly string[],
  dependencies: { catalogRoot: string; fileSystem?: unknown },
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(args, dependencies as never, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
}

function expectPrettyJson(stdout: string) {
  expect(stdout).toBe(JSON.stringify(JSON.parse(stdout), null, 2));
}

describe("security operations command characterization", () => {
  it("prints exact policy text and pretty JSON for the default project", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "policy", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Security Policy for project-local:",
        "Default Enforcement: warn",
        "Rules (4):",
        "- critical: fail",
        "- high: fail",
        "- medium: warn",
        "- low: ignore",
      ].join("\n"),
      stderr: "",
    });
    const json = await invoke(
      ["security", "policy", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout)).toMatchObject({
      projectId: "project-local",
      defaultEnforcement: "warn",
    });
  });

  it("prints exact empty scan text and keeps JSON adapter order", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "scan", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Ran 8 security adapters (0 total findings discovered):",
        "- [dependency] built-in:dependency-adapter: 0 findings",
        "- [secret] built-in:secret-adapter: 0 findings",
        "- [config] built-in:config-adapter: 0 findings",
        "- [source] built-in:source-adapter: 0 findings",
        "- [extension] built-in:extension-adapter: 0 findings",
        "- [mcp] built-in:mcp-adapter: 0 findings",
        "- [hook] built-in:hook-adapter: 0 findings",
        "- [agentic] built-in:agentic-adapter: 0 findings",
      ].join("\n"),
      stderr: "",
    });
    const json = await invoke(
      ["security", "scan", "--category", "secret", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout)).toHaveLength(1);
    expect(JSON.parse(json.stdout)[0].adapter.category).toBe("secret");
  });

  it("treats bare baseline as check and prints exact empty check text", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "baseline", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Security Baseline & Policy Check for project-local:",
        "New Findings: 0",
        "Resolved Findings: 0",
        "Policy Violations: 0",
        "Exit Code: 0",
      ].join("\n"),
      stderr: "",
    });
    const json = await invoke(
      ["security", "baseline", "check", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout).exitCode).toBe(0);
  });

  it("updates the baseline and prints the accepted-finding summary", async () => {
    const { root, dependencies } = await prepared();
    const text = await invoke(
      ["security", "baseline", "update", "--root", root],
      dependencies,
    );
    expect(text.exitCode).toBe(0);
    expect(text.stdout).toMatch(
      /^Updated security baseline for project-local: 0 findings accepted \(hash: [0-9a-f]{8}\)$/,
    );
    const json = await invoke(
      ["security", "baseline", "update", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout).acceptedFindings).toEqual([]);
  });

  it("keeps sandbox aliases, the --root silent quirk, and unknown actions", async () => {
    const { root, dependencies } = await prepared();
    const policyText = [
      "Sandbox Capability Policy for project-local:",
      "Mode: proposal-only",
      "Allow Network: false",
      "Path Rules (2):",
      "- src/ (write: true, delete: false)",
      "- .aif/ (write: true, delete: false)",
      "Command Rules (3):",
      "- pnpm test",
      "- pnpm lint",
      "- git diff",
    ].join("\n");
    expect(await invoke(["security", "sandbox"], { catalogRoot })).toEqual({
      exitCode: 0,
      stdout: policyText,
      stderr: "",
    });
    expect(
      await invoke(
        ["security", "sandbox", "policy", "--root", root],
        dependencies,
      ),
    ).toEqual({ exitCode: 0, stdout: policyText, stderr: "" });
    expect(
      await invoke(["security", "sandbox", "--root", root], dependencies),
    ).toEqual({ exitCode: 0, stdout: "", stderr: "" });
    expect(
      await invoke(
        ["security", "sandbox", "foo", "--root", root],
        dependencies,
      ),
    ).toEqual({ exitCode: 0, stdout: "", stderr: "" });
    const checkJson = await invoke(
      ["security", "sandbox", "check", "--root", root, "--json"],
      dependencies,
    );
    expect(checkJson.exitCode).toBe(0);
    expectPrettyJson(checkJson.stdout);
    expect(JSON.parse(checkJson.stdout).mode).toBe("proposal-only");
  });

  it("evaluates sandbox validate with the default path and pretty JSON", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(
        ["security", "sandbox", "validate", "--root", root],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Sandbox Evaluation for project-local:",
        "Allowed: true",
        "Violations (0):",
      ].join("\n"),
      stderr: "",
    });
    const json = await invoke(
      ["security", "sandbox", "eval", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout).allowed).toBe(true);
  });

  it("prints exact audit and verify text for an empty project", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "audit", "--root", root], dependencies),
    ).toEqual({ exitCode: 0, stdout: emptyAuditText, stderr: "" });
    expect(
      await invoke(["security", "verify", "--root", root], dependencies),
    ).toEqual({ exitCode: 0, stdout: emptyAuditText, stderr: "" });
    const json = await invoke(
      ["security", "audit", "--root", root, "--json"],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout).healthScore).toBe(100);
    expect(JSON.parse(json.stdout).invariantChecks).toHaveLength(28);
  });
});
