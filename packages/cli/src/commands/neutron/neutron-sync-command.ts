import { syncLocalWorkspaceState } from "@intentloom/application";
import type {
  NeutronCliExitCode,
  NeutronCommandContext,
} from "./neutron-contracts.js";

export async function runNeutronSyncCommand(
  context: NeutronCommandContext,
): Promise<NeutronCliExitCode> {
  const { root, json, fileSystem, io } = context;
  const syncState = await syncLocalWorkspaceState({ root }, fileSystem);
  if (json) {
    io.stdout(JSON.stringify(syncState, null, 2));
  } else {
    const lines = [
      `Neutron Workspace Sync (${syncState.projectId}):`,
      `Readiness: ${syncState.readiness}`,
      `Findings: ${syncState.findingsCount}`,
      `Security Score: ${syncState.securityScore ?? "N/A"}`,
      `Active Conversations: ${syncState.activeConversationsCount}`,
      `Subagent Tasks: ${syncState.subagentTasksCount}`,
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
