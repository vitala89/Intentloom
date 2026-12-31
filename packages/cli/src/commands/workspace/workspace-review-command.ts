import { reviewWorkspaceProposal } from "@intentloom/application";
import type {
  WorkspaceCliExitCode,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";

export async function runWorkspaceReviewCommand(
  context: WorkspaceCommandContext,
): Promise<WorkspaceCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const proposalId = values.get("--proposal-id") ?? "";
  const policyPath = values.get("--policy");
  const review = await reviewWorkspaceProposal(
    {
      root,
      proposalId,
      ...(policyPath !== undefined ? { policyPath } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(review, null, 2));
  } else {
    const lines = [
      `Workspace Proposal Review (${review.proposalId}):`,
      `Items: ${review.itemsCount}`,
      `Affected Paths: ${review.affectedPaths.join(", ") || "none"}`,
      `Sandbox Evaluation: ${review.sandboxEvaluation.allowed ? "ALLOWED" : "BLOCKED"}`,
      `Ready To Apply: ${review.readyToApply}`,
    ];
    io.stdout(lines.join("\n"));
  }
  return (review.readyToApply ? 0 : 3) as WorkspaceCliExitCode;
}
