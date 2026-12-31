import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

const sampleSarif = JSON.stringify({
  $schema: "https://json.schemastore.org/sarif-2.1.0.json",
  version: "2.1.0",
  runs: [
    {
      tool: { driver: { name: "CodeQL", version: "2.15.0" } },
      results: [
        {
          ruleId: "js/sql-injection",
          level: "error",
          message: { text: "Database query built from user-controlled input" },
          locations: [
            {
              physicalLocation: {
                artifactLocation: { uri: "src/db/query.js" },
                region: { startLine: 42 },
              },
            },
          ],
        },
      ],
    },
  ],
});

async function prepared(root = "/project") {
  const fs = createMemoryFileSystem();
  await fs.mkdir(root);
  await fs.mkdir(`${root}/reports`);
  await fs.write(`${root}/reports/codeql.sarif.json`, sampleSarif);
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

describe("security findings command characterization", () => {
  it("prints exact empty list and coverage text", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "list", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: "Security Findings (0):",
      stderr: "",
    });
    expect(
      await invoke(["security", "inspect", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Security Posture Report for project project-local:",
        "Total Findings: 0",
        "Scanners: none",
        "Severities: critical=0, high=0, medium=0, low=0, info=0",
        "States: open=0, verified=0, dismissed=0, accepted-risk=0, remediated=0",
      ].join("\n"),
      stderr: "",
    });
  });

  it("imports SARIF with exact text and pretty JSON", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(
        [
          "security",
          "import",
          "--file",
          "reports/codeql.sarif.json",
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Imported 1 security findings from reports/codeql.sarif.json",
      stderr: "",
    });
    const json = await invoke(
      [
        "security",
        "import",
        "--file",
        "reports/codeql.sarif.json",
        "--root",
        root,
        "--json",
      ],
      dependencies,
    );
    expect(json.exitCode).toBe(0);
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout).importedCount).toBe(1);
  });

  it("keeps SARIF import inside the project root", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "import", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "security import requires --file <path>",
    });
    expect(
      await invoke(
        [
          "security",
          "import",
          "--file",
          "reports/missing.sarif.json",
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "security report file not found: reports/missing.sarif.json",
    });
    expect(
      await invoke(
        [
          "security",
          "import",
          "--file",
          "../outside.sarif.json",
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../outside.sarif.json",
    });
  });

  it("lists imported findings and keeps coverage aliases", async () => {
    const { root, dependencies } = await prepared();
    await invoke(
      [
        "security",
        "import",
        "--file",
        "reports/codeql.sarif.json",
        "--root",
        root,
      ],
      dependencies,
    );
    expect(
      await invoke(["security", "list", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: [
        "Security Findings (1):",
        "- [HIGH] [open] sarif-finding-1 (Database query built from user-controlled input): CodeQL",
      ].join("\n"),
      stderr: "",
    });
    const coverage = await invoke(
      ["security", "coverage", "--root", root],
      dependencies,
    );
    const inspect = await invoke(
      ["security", "inspect", "--root", root],
      dependencies,
    );
    expect(coverage).toEqual(inspect);
    expect(coverage.stdout).toBe(
      [
        "Security Posture Report for project project-local:",
        "Total Findings: 1",
        "Scanners: CodeQL",
        "Severities: critical=0, high=1, medium=0, low=0, info=0",
        "States: open=1, verified=0, dismissed=0, accepted-risk=0, remediated=0",
      ].join("\n"),
    );
    const json = await invoke(
      ["security", "list", "--root", root, "--json"],
      dependencies,
    );
    expectPrettyJson(json.stdout);
    expect(JSON.parse(json.stdout)).toHaveLength(1);
  });

  it("dismisses and accepts risk with default reason and approver", async () => {
    const first = await prepared("/dismiss");
    await invoke(
      [
        "security",
        "import",
        "--file",
        "reports/codeql.sarif.json",
        "--root",
        first.root,
      ],
      first.dependencies,
    );
    expect(
      await invoke(
        [
          "security",
          "dismiss",
          "--id",
          "sarif-finding-1",
          "--root",
          first.root,
        ],
        first.dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Dismissed security finding sarif-finding-1: Dismissed by maintainer",
      stderr: "",
    });

    const second = await prepared("/accept");
    await invoke(
      [
        "security",
        "import",
        "--file",
        "reports/codeql.sarif.json",
        "--root",
        second.root,
      ],
      second.dependencies,
    );
    expect(
      await invoke(
        [
          "security",
          "accept-risk",
          "--id",
          "sarif-finding-1",
          "--root",
          second.root,
        ],
        second.dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Accepted risk for security finding sarif-finding-1 by maintainer",
      stderr: "",
    });
  });

  it("requires finding IDs and rejects positional dismiss IDs", async () => {
    const { root, dependencies } = await prepared();
    expect(
      await invoke(["security", "dismiss", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "security dismiss requires finding ID (--id or positional argument)",
    });
    expect(
      await invoke(["security", "accept-risk", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "security accept-risk requires finding ID (--id or positional argument)",
    });
    expect(
      await invoke(
        ["security", "dismiss", "sarif-finding-1", "--root", root],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unexpected argument: sarif-finding-1",
    });
  });
});
