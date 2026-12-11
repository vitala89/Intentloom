import { parseUiArguments } from "./ui-parse.js";
import { cwd } from "node:process";
import {
  getInteractiveWorkspaceState,
  nodeFileSystem,
  type FileSystem,
  type InteractiveWorkspaceState,
} from "@intentloom/application";
import { SchemaCatalogError } from "@intentloom/validator";
import { createCliArtifactValidator } from "../../project/project-metadata.js";

export type UiCliExitCode = 0 | 2 | 3;

export interface UiCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface UiCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}

function formatInteractiveWorkspaceText(
  state: InteractiveWorkspaceState,
): string {
  const lines = [
    `Intentloom Interactive Terminal UI - Workspace (${state.projectId})`,
    `Root: ${state.root}`,
    `Active View: ${state.activeView.toUpperCase()}  |  Read-only Mode`,
    `─`.repeat(72),
  ];

  if (state.activeView === "inspect" && state.inspect) {
    lines.push(`[INSPECT VIEW]`);
    lines.push(
      `  Selected Profile: ${state.inspect.profileDetection.selectedProfile}`,
    );
    lines.push(
      `  Detected Adapters: ${state.inspect.detectedAdapters.join(", ") || "None"}`,
    );
    lines.push(
      `  Instruction Paths: ${state.inspect.instructionPaths.join(", ") || "None"}`,
    );
    lines.push(`  Inspection Findings: ${state.inspect.findings.length}`);
  } else if (state.activeView === "doctor" || state.activeView === "health") {
    const errors = state.findings.filter((f) => f.severity === "error").length;
    const warnings = state.findings.filter(
      (f) => f.severity === "warning",
    ).length;
    lines.push(
      `[DOCTOR VIEW]  Errors: ${errors} | Warnings: ${warnings} | Total: ${state.findings.length}`,
    );
    if (state.findings.length === 0) {
      lines.push(`  ✓ No health findings recorded for this project.`);
    } else {
      state.findings.slice(0, 10).forEach((f) => {
        lines.push(
          `  [${f.severity.toUpperCase()}] ${f.category}: ${f.message}`,
        );
        if (f.path) lines.push(`    Path: ${f.path}`);
        if (f.remediation) lines.push(`    Fix:  ${f.remediation}`);
      });
    }
  } else if (state.activeView === "diff" && state.diff) {
    lines.push(`[DIFF REVIEW]  Changes: ${state.diff.changes.length} file(s)`);
    if (state.diff.changes.length === 0) {
      lines.push(`  ✓ Clean working tree — no uncommitted changes.`);
    } else {
      state.diff.changes.forEach((c) => {
        lines.push(`  [${c.kind.toUpperCase()}] ${c.path} (${c.reason})`);
      });
    }
  } else if (state.activeView === "timeline" && state.timeline) {
    lines.push(
      `[TIMELINE]  Case ID: ${state.timeline.caseId} | Quality: ${state.timeline.quality}`,
    );
    if (state.timeline.events.length === 0) {
      lines.push(`  No timeline events recorded.`);
    } else {
      state.timeline.events.slice(0, 10).forEach((e) => {
        const time = new Date(e.timestamp).toISOString().slice(0, 19);
        lines.push(`  ${time} | [${e.source}] ${e.commitId.slice(0, 9)}`);
      });
    }
  } else {
    lines.push(`[SUMMARY]`);
    lines.push(`  Doctor Findings: ${state.findings.length}`);
    lines.push(
      `  Security Health: ${state.auditReport ? `${state.auditReport.healthScore}%` : "Not audited"}`,
    );
    lines.push(`  Agent Sessions:  ${state.sessions.length}`);
  }
  lines.push(`─`.repeat(72));
  lines.push(`Generated At: ${state.generatedAt}`);
  return lines.join("\n");
}

export async function runUiCommand(
  args: readonly string[],
  dependencies: UiCliDependencies,
  io: UiCliIo,
): Promise<UiCliExitCode> {
  try {
    const parsed = parseUiArguments(args);
    await createCliArtifactValidator(dependencies.catalogRoot);
    const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
    const root = parsed.values.get("--root") ?? cwd();
    const projectId = parsed.values.get("--project-id") ?? "project-local";
    const requestedView = (parsed.values.get("--view") ?? "inspect") as
      "inspect" | "doctor" | "diff" | "timeline" | "security" | "sessions";
    const state = await getInteractiveWorkspaceState(
      { root, projectId, activeView: requestedView },
      fileSystem,
    );
    if (parsed.flags.has("--json")) {
      io.stdout(JSON.stringify(state, null, 2));
    } else {
      io.stdout(formatInteractiveWorkspaceText(state));
    }
    return 0;
  } catch (error) {
    if (error instanceof SchemaCatalogError) {
      const payload = {
        status: "invalid",
        errorCode: error.code,
        schemaFile: error.schemaFile,
      };
      const output = args.includes("--json")
        ? JSON.stringify(payload, null, 2)
        : `Intentloom schema catalog validation failed: ${error.schemaFile} [${error.code}]`;
      io.stderr(output);
      return 3;
    }
    io.stderr(error instanceof Error ? error.message : "configuration error");
    return 2;
  }
}
