import { createSkillProposal } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  ProposalCliExitCode,
  ProposalCommandContext,
} from "./proposal-contracts.js";

export async function runProposalCreateCommand(
  context: ProposalCommandContext,
): Promise<ProposalCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const jsonInput = values.get("--json-input");
  const jsonFile = values.get("--file");
  let rawContent = jsonInput;
  if (!rawContent && jsonFile) {
    rawContent = await fileSystem.read(resolveWithin(root, jsonFile));
  }
  if (!rawContent) {
    throw new CliUsageError(
      "proposal create requires --json-input <json> or --file <path>",
    );
  }
  const parsedProposal = JSON.parse(rawContent);
  const created = await createSkillProposal(
    parsedProposal,
    { root },
    fileSystem,
  );
  io.stdout(
    json
      ? JSON.stringify(created, null, 2)
      : `Created skill proposal [${created.id}]`,
  );
  return 0;
}
