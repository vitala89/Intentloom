import { adoptProject, type AdoptionProposal } from "@intentloom/application";
import { formatAdoptionProposal } from "../../output/output-formatters.js";
import { buildProjectMutationOptions } from "../../project/project-command-context.js";
import type {
  AdoptCliExitCode,
  AdoptCommandContext,
} from "./adopt-contracts.js";

export async function runAdoptStandardCommand(
  context: AdoptCommandContext,
): Promise<AdoptCliExitCode> {
  const {
    parsed,
    root,
    fileSystem,
    validator,
    catalogRoot,
    invalidMetadata,
    io,
  } = context;
  const options = await buildProjectMutationOptions({
    command: "adopt",
    root,
    fileSystem,
    validator,
    catalogRoot,
    dryRun: parsed.flags.has("--dry-run"),
    invalidMetadata,
    profileFlag: parsed.values.get("--profile"),
    profileFlagProvided: parsed.values.has("--profile"),
    adaptersFlag: parsed.values.get("--adapters"),
    mappingValues: parsed.mappingValues,
  });
  const result = await adoptProject(
    options,
    fileSystem,
    context.transactionOptions,
  );
  io.stdout(
    parsed.flags.has("--json")
      ? JSON.stringify(result, null, 2)
      : formatAdoptionProposal(result as AdoptionProposal),
  );
  return adoptStandardExitCode(result as AdoptionProposal);
}

function adoptStandardExitCode(adoption: AdoptionProposal): AdoptCliExitCode {
  if (adoption.transactionOutcome?.status === "failed")
    return adoption.transactionOutcome.rollbackCompleted ? 4 : 5;
  return adoption.applicationStatus === "blocked" ||
    adoption.applicationStatus === "failed-restored" ||
    adoption.applicationStatus === "failed-incomplete" ||
    adoption.diagnostics.length > 0 ||
    adoption.items.some(
      (item) => item.manualDecisionRequired || item.action === "conflict",
    )
    ? 3
    : 0;
}
