import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { collectDependencyReport } from "../scripts/check-dependencies.mjs";

const root = "packages/application/src";
const fixture = `${root}/example.ts`;

function violations(source: string, path = fixture) {
  return collectDependencyReport({ [path]: source }).layerViolations;
}

describe("application terminal boundary", () => {
  it.each([
    ["process.argv.slice(2)", 'terminal member "argv"'],
    ['process["stdout"].write("text")', 'terminal member "stdout"'],
    ['process?.["stderr"]?.write("text")', 'terminal member "stderr"'],
    ["process.exit(1)", 'terminal member "exit"'],
    ["process.exitCode = 1", 'terminal member "exitCode"'],
    ["process[\x60exitCode\x60] = 1", 'terminal member "exitCode"'],
    ['globalThis["process"].stdin.resume()', 'terminal member "stdin"'],
    [
      'import nodeProcess from "node:process"; nodeProcess.exitCode = 1',
      'terminal member "exitCode"',
    ],
    [
      'import * as host from "node:process"; host["argv"]',
      'terminal member "argv"',
    ],
    [
      'import { default as runtime } from "process"; runtime.stderr',
      'terminal member "stderr"',
    ],
    [
      'import { stdout as out } from "node:process"; out.write("x")',
      'terminal binding "stdout"',
    ],
    [
      'export { exit as finish } from "node:process"',
      'terminal binding "exit"',
    ],
    ['export * from "node:process"', "forwarded Node process binding"],
    [
      'const runtime = require("node:process"); const host = runtime; host.argv',
      'terminal member "argv"',
    ],
    [
      'const { stderr: stream } = process; stream.write("text")',
      'terminal binding "stderr"',
    ],
    [
      "function runQualityCliCommand() {}",
      'terminal symbol "runQualityCliCommand"',
    ],
    [
      'const formatTerminalTable = () => ""',
      'terminal symbol "formatTerminalTable"',
    ],
    [
      "export { renderer as renderQualityGraphAccessibleText }",
      'terminal symbol "renderQualityGraphAccessibleText"',
    ],
    [
      'export { externalSpecializedPackPreviewExitCode } from "./legacy.js"',
      'terminal symbol "externalSpecializedPackPreviewExitCode"',
    ],
    [
      'type Result = { readonly "exitCode": number; stdout?: string }',
      "CLI outcome record",
    ],
    [
      'function run() { return { exitCode: 0, stderr: "" } }',
      "CLI outcome record",
    ],
    ["const result = { exitCode, stdout }", "CLI outcome record"],
  ])("rejects terminal code in %s", (source, reason) => {
    expect(violations(source)).toHaveLength(1);
    expect(violations(source)[0]).toContain(reason);
  });

  it.each([
    "engineering-quality/quality-cli.ts",
    "engineering-quality/cli-quality.ts",
    "engineering-quality/quality-cli-command.ts",
  ])("rejects application adapter filenames including %s", (file) => {
    expect(violations("export {};", `${root}/${file}`)).toEqual([
      `application-terminal: ${root}/${file} -> CLI or terminal adapter filename`,
    ]);
  });

  it.each([
    'export * from "intentloom"',
    'export { run } from "../../cli/src/command.js"',
  ])(
    "rejects a CLI re-export even if the forwarded symbol has a generic name",
    (source) => {
      expect(violations(source)).toEqual([
        expect.stringContaining(`application-layer: ${fixture}`),
      ]);
    },
  );

  it("allows document text, child output, and separate legacy status fields", () => {
    expect(
      violations(
        [
          "// process.argv; export * from 'intentloom';",
          'const sample = "process.exit(1); { stdout, exitCode };";',
          "const pattern = /process\\.stdout/u;",
          "const template = `renderQualityGraphAccessibleText process.stdout ${value}`;",
          'import proc from "node:process"; const environment = proc.env;',
          'import { env } from "node:process";',
          'export const document = { text: "Report", stdout: "captured child output" };',
          "type Policy = { exitCode: number; details: { stderr: string } };",
          "export const readOutput = (child: ChildProcess) => child.stdout;",
          "export function renderDocumentText() { return document.text; }",
        ].join("\n"),
      ),
    ).toEqual([]);
  });

  it("does not grant legacy exceptions to a second record or a forwarded alias", () => {
    expect(
      violations(
        "export type GraphifyExecRunner = (command: string, args: string[]) => Promise<{stdout: string; stderr?: string; exitCode: number}>;",
        `${root}/graphify-adapter.ts`,
      ),
    ).toEqual([]);
    expect(
      violations(
        "export type NewResult = { stdout: string; exitCode: number };",
        `${root}/graphify-adapter.ts`,
      ),
    ).toEqual([expect.stringContaining("CLI outcome record")]);
    expect(
      violations(
        'export { doctorExitCode as terminalCode } from "./project-lifecycle/project-lifecycle-contracts.js";',
        `${root}/index.ts`,
      ),
    ).toEqual([expect.stringContaining('terminal symbol "doctorExitCode"')]);
  });

  it("rejects a remaining doctorExitCode mapping in application", () => {
    expect(
      violations(
        'export function doctorExitCode(report) { return report.findings.some((finding) => finding.severity === "error") ? 3 : 0; }',
        `${root}/project-lifecycle/project-lifecycle-contracts.ts`,
      ),
    ).toEqual([expect.stringContaining('terminal symbol "doctorExitCode"')]);
    expect(
      violations(
        'export { doctorExitCode } from "./project-lifecycle/project-lifecycle-contracts.js";',
        `${root}/index.ts`,
      ),
    ).toEqual([expect.stringContaining('terminal symbol "doctorExitCode"')]);
  });

  it("keeps doctorExitCode out of live application source", () => {
    const files: string[] = [];
    const walk = (directory: string) => {
      for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const path = join(directory, entry.name);
        if (entry.isDirectory()) walk(path);
        else if (entry.name.endsWith(".ts")) files.push(path);
      }
    };
    walk(root);
    expect(files.length).toBeGreaterThan(0);
    for (const path of files) {
      expect(readFileSync(path, "utf8")).not.toContain("doctorExitCode");
    }
  });
});
