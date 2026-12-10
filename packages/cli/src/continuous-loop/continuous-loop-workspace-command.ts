import {
  buildContinuousLoopWorkspaceViewModel,
  listContinuousLoopOperations,
  nodeFileSystem,
  prepareContinuousLoopWorkspace,
  type ContinuousLoopWorkspaceViewModel,
  type FileSystem,
} from "@intentloom/application";
import type {
  ContinuousLoopChangeKind,
  ContinuousLoopSnapshot,
} from "@intentloom/protocol";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type ContinuousLoopWorkspaceCliCommand =
  "prepare" | "execute" | "operations";

export async function runContinuousLoopWorkspaceCliCommand(
  command: ContinuousLoopWorkspaceCliCommand,
  args: {
    readonly json?: boolean;
    readonly root?: string;
    readonly previous?: ContinuousLoopSnapshot;
    readonly current?: ContinuousLoopSnapshot;
    readonly projectId?: string;
    readonly changeKind?: ContinuousLoopChangeKind;
    readonly memoryContent?: string;
    readonly applyRequested?: boolean;
    readonly grantedApprovals?: readonly string[];
    readonly fs?: FileSystem;
  },
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  if (command === "operations") {
    return jsonResult(
      { operations: listContinuousLoopOperations() },
      json,
      `Operations: ${listContinuousLoopOperations().join(", ")}`,
    );
  }
  if (!args.root) {
    return errorResult(`Error: root is required for ${command}`);
  }
  if (!args.previous || !args.current) {
    return errorResult(
      `Error: previous and current snapshots are required for ${command}`,
    );
  }
  try {
    const overview = await prepareContinuousLoopWorkspace(
      {
        root: args.root,
        previous: args.previous,
        current: args.current,
        applyRequested: command === "execute" && args.applyRequested === true,
        ...(args.projectId !== undefined ? { projectId: args.projectId } : {}),
        ...(args.changeKind !== undefined
          ? { changeKind: args.changeKind }
          : {}),
        ...(args.memoryContent !== undefined
          ? { memoryContent: args.memoryContent }
          : {}),
        ...(args.grantedApprovals !== undefined
          ? { grantedApprovals: args.grantedApprovals }
          : {}),
      },
      args.fs ?? nodeFileSystem,
    );
    const viewmodel = buildContinuousLoopWorkspaceViewModel(overview, "ready");
    return jsonResult(
      viewmodel,
      json,
      renderContinuousLoopWorkspaceText(viewmodel),
    );
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

export function renderContinuousLoopWorkspaceText(
  viewmodel: ContinuousLoopWorkspaceViewModel,
): string {
  const lines = [
    `Continuous Loop Workspace: ${viewmodel.root}`,
    `Project: ${viewmodel.projectId}`,
    `Loop gate: ${viewmodel.loopGate}`,
    `Change kind: ${viewmodel.changeKind}`,
    `Compatible: ${viewmodel.compatible}`,
    `New findings: ${viewmodel.newFindingCount}`,
    `Fixed findings: ${viewmodel.fixedFindingCount}`,
    `Memory: ${viewmodel.memoryLifecycleState}`,
    `Mutation allowed: ${viewmodel.mutationAllowed}`,
    `Next feature: ${viewmodel.nextFeatureTitle}`,
    `Surface state: ${viewmodel.surfaceState}`,
  ];
  if (viewmodel.diagnostics.length > 0) {
    lines.push(`Diagnostics: ${viewmodel.diagnostics.join(", ")}`);
  }
  return lines.join("\n");
}
