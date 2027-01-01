import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { loadInvalidProjectMetadata } from "../../project/project-command-context.js";
import { createCliArtifactValidator } from "../../project/project-metadata.js";
import { runUpdateApplyCommand } from "./update-apply-command.js";
import type {
  UpdateCliDependencies,
  UpdateCliExitCode,
  UpdateCliIo,
  UpdateCommandContext,
} from "./update-contracts.js";
import { parseUpdateArguments } from "./update-parse.js";
import { runUpdatePlanCommand } from "./update-plan-command.js";
import { runUpdateStandardCommand } from "./update-standard-command.js";

export type { UpdateCliDependencies, UpdateCliExitCode, UpdateCliIo };

export async function runUpdateCommand(
  args: readonly string[],
  dependencies: UpdateCliDependencies,
  io: UpdateCliIo,
): Promise<UpdateCliExitCode> {
  const parsed = parseUpdateArguments(args);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const validator = await createCliArtifactValidator(dependencies.catalogRoot);
  const invalidMetadata = await loadInvalidProjectMetadata(
    "update",
    root,
    fileSystem,
    validator,
  );
  const context: UpdateCommandContext = {
    parsed,
    root,
    fileSystem,
    validator,
    catalogRoot: dependencies.catalogRoot,
    invalidMetadata,
    io,
  };

  if (parsed.flags.has("--plan")) return runUpdatePlanCommand(context);
  if (parsed.values.has("--apply")) return runUpdateApplyCommand(context);
  return runUpdateStandardCommand(context);
}
