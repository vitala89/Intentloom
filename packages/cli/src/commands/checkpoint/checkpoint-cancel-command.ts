import { cancelTask } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointCancelCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const id = context.values.get("--id") ?? context.args[2];
  if (!id) throw new CliUsageError("checkpoint cancel requires --id <id>");
  const cancelled = await cancelTask(
    id,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify(cancelled, null, 2)
      : `Cancelled task checkpoint [${id}]`,
  );
  return 0;
}
