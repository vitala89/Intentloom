import { promoteWorkspaceConversationToProposal } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspacePromoteCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const conversationId = values.get("--conversation-id") ?? "";
  const proposalId = values.get("--proposal-id");
  const proposal = await promoteWorkspaceConversationToProposal(
    {
      root,
      conversationId,
      ...(proposalId !== undefined ? { proposalId } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(proposal, null, 2));
  } else {
    io.stdout(
      `Promoted conversation ${conversationId} to proposal ${proposalId ?? "default"} (items: ${proposal.items.length})`,
    );
  }
  return 0;
}
