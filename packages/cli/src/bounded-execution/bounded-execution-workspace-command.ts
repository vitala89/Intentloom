import {
  buildBoundedExecutionWorkspaceViewModel,
  listBoundedExecutionOperations,
  nodeFileSystem,
  prepareBoundedExecutionWorkspace,
  type BoundedExecutionWorkspaceViewModel,
  type FileSystem,
} from "@intentloom/application";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type BoundedExecutionWorkspaceCliCommand =
  "prepare" | "execute" | "operations";

interface BoundedExecutionWorkspaceCommandArgs {
  readonly json?: boolean;
  readonly root?: string;
  readonly title?: string;
  readonly summary?: string;
  readonly projectId?: string;
  readonly planApproval?: string;
  readonly requestedNetworkAccess?: boolean;
  readonly requestedProcessExecution?: boolean;
  readonly requestedAllowedCommands?: readonly string[];
  readonly requestedAllowedPaths?: readonly string[];
  readonly requestedRoot?: string;
  readonly proposedPaths?: readonly string[];
  readonly applyRequested?: boolean;
  readonly grantedApprovals?: readonly string[];
  readonly fs?: FileSystem;
}

export async function runBoundedExecutionWorkspaceCliCommand(
  command: BoundedExecutionWorkspaceCliCommand,
  args: BoundedExecutionWorkspaceCommandArgs,
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  if (command === "operations") {
    return jsonResult(
      { operations: listBoundedExecutionOperations() },
      json,
      `Operations: ${listBoundedExecutionOperations().join(", ")}`,
    );
  }
  if (!args.root) {
    return errorResult(`Error: root is required for ${command}`);
  }
  if (!args.title || !args.summary) {
    return errorResult(`Error: title and summary are required for ${command}`);
  }
  try {
    const overview = await prepareBoundedExecutionWorkspace(
      {
        root: args.root,
        title: args.title,
        summary: args.summary,
        ...(command === "execute" && args.applyRequested === true
          ? { applyRequested: true }
          : { applyRequested: false }),
        ...(args.projectId !== undefined ? { projectId: args.projectId } : {}),
        ...(args.planApproval !== undefined
          ? { planApproval: args.planApproval }
          : {}),
        ...(args.requestedNetworkAccess !== undefined
          ? { requestedNetworkAccess: args.requestedNetworkAccess }
          : {}),
        ...(args.requestedProcessExecution !== undefined
          ? { requestedProcessExecution: args.requestedProcessExecution }
          : {}),
        ...(args.requestedAllowedCommands !== undefined
          ? { requestedAllowedCommands: args.requestedAllowedCommands }
          : {}),
        ...(args.requestedAllowedPaths !== undefined
          ? { requestedAllowedPaths: args.requestedAllowedPaths }
          : {}),
        ...(args.requestedRoot !== undefined
          ? { requestedRoot: args.requestedRoot }
          : {}),
        ...(args.proposedPaths !== undefined
          ? { proposedPaths: args.proposedPaths }
          : {}),
        ...(args.grantedApprovals !== undefined
          ? { grantedApprovals: args.grantedApprovals }
          : {}),
      },
      args.fs ?? nodeFileSystem,
    );
    const viewmodel = buildBoundedExecutionWorkspaceViewModel(
      overview,
      "ready",
    );
    return jsonResult(
      viewmodel,
      json,
      renderBoundedExecutionWorkspaceText(viewmodel),
    );
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

export function renderBoundedExecutionWorkspaceText(
  viewmodel: BoundedExecutionWorkspaceViewModel,
): string {
  const lines = [
    `Bounded Execution Workspace: ${viewmodel.root}`,
    `Project: ${viewmodel.projectId}`,
    `Intent: ${viewmodel.intentId}`,
    `Execution gate: ${viewmodel.executionGate}`,
    `Mutation allowed: ${viewmodel.mutationAllowed}`,
    `Allowed paths: ${viewmodel.allowedPaths.join(", ") || "none"}`,
    `Network access: ${viewmodel.networkAccess}`,
    `Process execution: ${viewmodel.processExecution}`,
    `Checkpoints: ${viewmodel.checkpointCount}`,
  ];
  for (const checkpoint of viewmodel.checkpoints) {
    lines.push(`  - ${checkpoint.label}: ${checkpoint.status}`);
  }
  lines.push(
    `Architecture passed: ${viewmodel.architecturePassed}`,
    `Apply attempted: ${viewmodel.applyAttempted}`,
    `Apply applied: ${viewmodel.applyApplied}`,
    `Harness: ${viewmodel.harnessScorecardStatus}`,
    `Surface state: ${viewmodel.surfaceState}`,
  );
  if (viewmodel.diagnostics.length > 0) {
    lines.push(`Diagnostics: ${viewmodel.diagnostics.join(", ")}`);
  }
  return lines.join("\n");
}
