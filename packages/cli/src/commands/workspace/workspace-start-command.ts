import {
  startWorkspaceConversation,
  type AgentWorkspaceMode,
} from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceStartCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { values, root, projectId, json, fileSystem, io } = context;
  const mode = (values.get("--mode") ?? "discuss") as AgentWorkspaceMode;
  const conv = await startWorkspaceConversation(
    { root, projectId, mode },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(conv, null, 2));
  } else {
    io.stdout(`Started workspace conversation: ${conv.id} [mode=${conv.mode}]`);
  }
  return 0;
}
