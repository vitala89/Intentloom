import { applyWorkspaceProposal } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceApplyCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { flags, values, root, json, fileSystem, io } = context;
  const proposalId = values.get("--proposal-id") ?? "";
  const approvedBy = values.get("--approved-by") ?? "";
  const planFile = values.get("--plan-file");
  const dryRun = flags.has("--dry-run");
  const result = await applyWorkspaceProposal(
    {
      root,
      proposalId,
      approvedBy,
      ...(planFile !== undefined ? { planFile } : {}),
      dryRun,
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(result, null, 2));
  } else {
    io.stdout(
      `Applied workspace proposal ${proposalId} (status: ${result.applicationStatus ?? "applied"}, items: ${result.items.length})`,
    );
  }
  return (
    result.transactionOutcome?.status === "failed" ? 3 : 0
  ) as WorkspaceCliExitCode;
}
