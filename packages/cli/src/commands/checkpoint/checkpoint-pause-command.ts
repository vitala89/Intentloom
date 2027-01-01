import { pauseTask } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointPauseCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const id = context.values.get("--id") ?? context.args[2];
  if (!id) throw new CliUsageError("checkpoint pause requires --id <id>");
  const paused = await pauseTask(
    id,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify(paused, null, 2)
      : `Paused task checkpoint [${id}]`,
  );
  return 0;
}
