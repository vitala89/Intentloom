import { appendWorkspaceMessage } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceAppendCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const conversationId = values.get("--conversation-id") ?? "";
  const content = values.get("--content") ?? "";
  const conv = await appendWorkspaceMessage(
    { root, conversationId, role: "user", content },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(conv, null, 2));
  } else {
    io.stdout(
      `Appended message to conversation ${conv.id} (total messages: ${conv.messages.length})`,
    );
  }
  return 0;
}
