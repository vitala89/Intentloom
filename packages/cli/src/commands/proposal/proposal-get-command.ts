import { getSkillProposal } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalGetCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { args, values, root, json, fileSystem, io } = context;
  const id = values.get("--id") ?? args[2];
  if (!id) throw new CliUsageError("proposal get requires --id <id>");
  const proposal = await getSkillProposal(id, { root }, fileSystem);
  if (!proposal) {
    io.stderr(`Proposal not found: ${id}\n`);
    return 3;
  }
  io.stdout(
    json
      ? JSON.stringify(proposal, null, 2)
      : `[${proposal.id}] ${proposal.name} (v${proposal.version})\nState: ${proposal.state}\nTrust: ${proposal.trustClass}\nObserved Pattern: ${proposal.observedPattern}`,
  );
  return 0;
}
