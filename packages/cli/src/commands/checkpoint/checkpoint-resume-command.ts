import { resumeTask } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointResumeCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const id = context.values.get("--id") ?? context.args[2];
  if (!id) throw new CliUsageError("checkpoint resume requires --id <id>");
  const resumed = await resumeTask(
    id,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify(resumed, null, 2)
      : `Resumed task checkpoint [${id}] (invalidated ${resumed.invalidatedCount} stale plans)`,
  );
  return 0;
}
