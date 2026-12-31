import { applySkillMutationPlan } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalApplyCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { args, values, root, json, fileSystem, io } = context;
  const planFile = values.get("--plan-file") ?? values.get("--file") ?? args[2];
  if (!planFile) {
    throw new CliUsageError("proposal apply requires --plan-file <path>");
  }
  const planPath = resolveWithin(root, planFile);
  if (!(await fileSystem.exists(planPath))) {
    io.stderr(`Skill mutation plan file not found: ${planFile}\n`);
    return 3;
  }
  const rawPlan = await fileSystem.read(planPath);
  const plan = JSON.parse(rawPlan);
  const updated = await applySkillMutationPlan(plan, { root }, fileSystem);
  io.stdout(
    json
      ? JSON.stringify(updated, null, 2)
      : `Applied skill mutation plan: proposal [${updated.id}] state is now ${updated.state}`,
  );
  return 0;
}
