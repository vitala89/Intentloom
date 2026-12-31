import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { loadInvalidProjectMetadata } from "../../project/project-command-context.js";
import { createCliArtifactValidator } from "../../project/project-metadata.js";
import { runAdoptApplyCommand } from "./adopt-apply-command.js";
import type {
  AdoptCliDependencies,
  AdoptCliExitCode,
  AdoptCliIo,
  AdoptCommandContext,
} from "./adopt-contracts.js";
import { parseAdoptArguments } from "./adopt-parse.js";
import { runAdoptPlanCommand } from "./adopt-plan-command.js";
import { runAdoptStandardCommand } from "./adopt-standard-command.js";

export type { AdoptCliDependencies, AdoptCliExitCode, AdoptCliIo };

export async function runAdoptCommand(
  args: readonly string[],
  dependencies: AdoptCliDependencies,
  io: AdoptCliIo,
): Promise<AdoptCliExitCode> {
  const parsed = parseAdoptArguments(args);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const validator = await createCliArtifactValidator(dependencies.catalogRoot);
  const invalidMetadata = await loadInvalidProjectMetadata(
    "adopt",
    root,
    fileSystem,
    validator,
  );
  const context: AdoptCommandContext = {
    parsed,
    root,
    fileSystem,
    validator,
    catalogRoot: dependencies.catalogRoot,
    invalidMetadata,
    io,
    ...(dependencies.transactionOptions !== undefined
      ? { transactionOptions: dependencies.transactionOptions }
      : {}),
  };

  if (parsed.flags.has("--plan")) return runAdoptPlanCommand(context);
  if (parsed.values.has("--apply")) return runAdoptApplyCommand(context);
  return runAdoptStandardCommand(context);
}
