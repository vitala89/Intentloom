import { redirectTask } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointRedirectCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const id = context.values.get("--id") ?? context.args[2];
  const newIntent = context.values.get("--new-intent");
  if (!id || !newIntent) {
    throw new CliUsageError(
      "checkpoint redirect requires --id <id> and --new-intent <intent>",
    );
  }
  const redirected = await redirectTask(
    id,
    newIntent,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify(redirected, null, 2)
      : `Redirected task checkpoint [${id}] to: ${newIntent}`,
  );
  return 0;
}
