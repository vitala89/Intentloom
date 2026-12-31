import { updateSkillProposalState } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalApproveCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { args, values, root, json, fileSystem, io } = context;
  const id = values.get("--id") ?? args[2];
  const evidence = values.get("--evidence");
  if (!id || !evidence) {
    throw new CliUsageError(
      "proposal approve requires --id <id> and --evidence <evidence>",
    );
  }
  const approved = await updateSkillProposalState(
    id,
    "approved",
    { root, approvalEvidence: evidence },
    fileSystem,
  );
  io.stdout(
    json
      ? JSON.stringify(approved, null, 2)
      : `Approved skill proposal [${approved.id}]`,
  );
  return 0;
}
