import { getWorkspaceConversation } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceGetCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const conversationId = values.get("--conversation-id") ?? "";
  const conv = await getWorkspaceConversation(
    { root, conversationId },
    fileSystem,
  );
  if (!conv) {
    const err = `Workspace conversation ${conversationId} not found`;
    if (json) io.stdout(JSON.stringify({ error: err }, null, 2));
    else io.stderr(err);
    return 3;
  }
  if (json) {
    io.stdout(JSON.stringify(conv, null, 2));
  } else {
    const lines = [
      `Conversation: ${conv.id} (Project: ${conv.projectId}, Mode: ${conv.mode})`,
      `Messages (${conv.messages.length}):`,
      ...conv.messages.map(
        (m) => `[${m.role.toUpperCase()} ${m.timestamp}]: ${m.content}`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
