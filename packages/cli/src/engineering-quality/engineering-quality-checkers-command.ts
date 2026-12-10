import {
  QUALITY_CHECKER_ADAPTERS,
  ingestEngineeringQualityCheckerReport,
  prepareProjectPinnedEslint,
} from "@intentloom/application";
import type { WorkspaceCommandResult } from "../engineering-workspace/engineering-workspace-command-result.js";

export function runCheckersCliCommand(
  command: "list" | "inspect" | "consume" | "run",
  args: {
    readonly json?: boolean;
    readonly adapterId?: string;
    readonly rawReport?: string;
    readonly projectRoot?: string;
  },
): WorkspaceCommandResult {
  const json = args.json ?? false;

  const builtInAdapters = QUALITY_CHECKER_ADAPTERS;

  if (command === "list") {
    const stdout = json
      ? JSON.stringify(builtInAdapters, null, 2)
      : `Built-in Checkers: ${builtInAdapters.length} adapters`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "inspect") {
    if (!args.adapterId) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: "Error: adapterId is required for inspect",
      };
    }
    const adapter = builtInAdapters.find((a) => a.adapterId === args.adapterId);
    if (!adapter) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: `Adapter not found: '${args.adapterId}'`,
      };
    }
    const stdout = json
      ? JSON.stringify(adapter, null, 2)
      : `Checker Adapter: ${adapter.adapterId} (${adapter.adapterName})`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "consume") {
    if (!args.adapterId || !args.rawReport) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: "Error: adapterId and rawReport required for consume",
      };
    }
    const result = ingestEngineeringQualityCheckerReport({
      source: args.adapterId === "eslint-json" ? "eslint" : "sarif",
      input: args.rawReport,
    });
    const stdout = json
      ? JSON.stringify(result, null, 2)
      : `Normalized Result: ${result.findings.length} finding(s)`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "run") {
    if (!args.projectRoot) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: "Error: projectRoot required for run",
      };
    }
    const runPreview = prepareProjectPinnedEslint({
      projectRoot: args.projectRoot,
      candidate: {
        relativeEntryPath: "node_modules/eslint/bin/eslint.js",
        version: "8.57.0",
      },
    });
    const stdout = json
      ? JSON.stringify(runPreview, null, 2)
      : `Checker Run Preview: ${runPreview.candidate.relativeEntryPath}`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  return { exitCode: 1, stdout: "", stderr: `Unknown command: '${command}'` };
}
