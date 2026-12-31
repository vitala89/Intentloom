import { listWorkspaceConversations } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceListCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { root, json, fileSystem, io } = context;
  const list = await listWorkspaceConversations({ root }, fileSystem);
  if (json) {
    io.stdout(JSON.stringify(list, null, 2));
  } else {
    const lines = [
      `Workspace Conversations (${list.length}):`,
      ...list.map(
        (c) =>
          `- ${c.id} [mode=${c.mode}, messages=${c.messages.length}, updated=${c.updatedAt}]`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
