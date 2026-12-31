import { prepareSkillMutationPlan } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalPlanCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { args, values, root, json, fileSystem, io } = context;
  const action = values.get("--action") as
    "approve" | "activate" | "deprecate" | "rollback" | undefined;
  const id = values.get("--id") ?? values.get("--proposal-id") ?? args[2];
  const evidence = values.get("--evidence");
  if (!action || !id) {
    throw new CliUsageError(
      "proposal plan requires --action <approve|activate|deprecate|rollback> and --id <id>",
    );
  }
  const plan = await prepareSkillMutationPlan(
    {
      root,
      action,
      proposalId: id,
      ...(evidence !== undefined ? { approvalEvidence: evidence } : {}),
    },
    fileSystem,
  );
  const outputText = json
    ? JSON.stringify(plan, null, 2)
    : `Prepared skill mutation plan [${plan.id}] (${plan.action} -> ${plan.targetState}) checksum=${plan.checksum}`;
  const outputPath = values.get("--output");
  if (outputPath !== undefined) {
    const targetPath = resolveWithin(root, outputPath);
    await fileSystem.write(targetPath, `${JSON.stringify(plan, null, 2)}\n`);
  }
  io.stdout(`${outputText}\n`);
  return 0;
}
