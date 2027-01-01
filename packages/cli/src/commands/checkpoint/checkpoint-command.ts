import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import { runCheckpointCancelCommand } from "./checkpoint-cancel-command.js";
import type {
  CheckpointCliDependencies,
  CheckpointCliExitCode,
  CheckpointCliIo,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";
import { runCheckpointCreateCommand } from "./checkpoint-create-command.js";
import { runCheckpointDeleteCommand } from "./checkpoint-delete-command.js";
import { runCheckpointListCommand } from "./checkpoint-list-command.js";
import { parseCheckpointArguments } from "./checkpoint-parse.js";
import { runCheckpointPauseCommand } from "./checkpoint-pause-command.js";
import { runCheckpointRedirectCommand } from "./checkpoint-redirect-command.js";
import { runCheckpointResumeCommand } from "./checkpoint-resume-command.js";

export type {
  CheckpointCliDependencies,
  CheckpointCliExitCode,
  CheckpointCliIo,
};

export async function runCheckpointCommand(
  args: readonly string[],
  dependencies: CheckpointCliDependencies,
  io: CheckpointCliIo,
): Promise<CheckpointCliExitCode> {
  const parsed = parseCheckpointArguments(args);
  const context: CheckpointCommandContext = {
    args,
    values: parsed.values,
    root: parsed.values.get("--root") ?? cwd(),
    json: parsed.flags.has("--json"),
    fileSystem: dependencies.fileSystem ?? nodeFileSystem,
    io,
  };

  if (parsed.subcommand === "create")
    return runCheckpointCreateCommand(context);
  if (parsed.subcommand === "pause") return runCheckpointPauseCommand(context);
  if (parsed.subcommand === "cancel")
    return runCheckpointCancelCommand(context);
  if (parsed.subcommand === "redirect")
    return runCheckpointRedirectCommand(context);
  if (parsed.subcommand === "resume")
    return runCheckpointResumeCommand(context);
  if (parsed.subcommand === "list") return runCheckpointListCommand(context);
  if (parsed.subcommand === "delete")
    return runCheckpointDeleteCommand(context);
  throw new CliUsageError(
    `unsupported checkpoint subcommand: ${parsed.subcommand}`,
  );
}
