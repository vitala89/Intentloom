import { planFeature, type Plan } from "@intentloom/application";
import { formatPlan } from "../../output/output-formatters.js";
import { conflicts } from "../../output/output-mutation-outcome.js";
import { buildProjectMutationOptions } from "../../project/project-command-context.js";
import type {
  UpdateCliExitCode,
  UpdateCommandContext,
} from "./update-contracts.js";

export async function runUpdateStandardCommand(
  context: UpdateCommandContext,
): Promise<UpdateCliExitCode> {
  const { parsed, root, fileSystem, validator, catalogRoot, invalidMetadata } =
    context;
  await buildProjectMutationOptions({
    command: "update",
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
  const result = await planFeature(
    parsed.values.get("--task") ?? "",
    validator,
  );
  context.io.stdout(
    formatUpdateStandardResult(parsed.flags.has("--json"), result),
  );
  return updateStandardExitCode(result);
}

function formatUpdateStandardResult(
  json: boolean,
  result: string | Plan,
): string {
  if (json) return JSON.stringify(result, null, 2);
  return typeof result === "string" ? result : formatPlan(result);
}

function updateStandardExitCode(result: string | Plan): UpdateCliExitCode {
  return typeof result === "string" || conflicts(result).length === 0 ? 0 : 3;
}
