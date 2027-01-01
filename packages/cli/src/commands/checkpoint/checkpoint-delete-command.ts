import { deleteTaskCheckpoint } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointDeleteCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const id = context.values.get("--id") ?? context.args[2];
  if (!id) throw new CliUsageError("checkpoint delete requires --id <id>");
  const deleted = await deleteTaskCheckpoint(
    id,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify({ id, deleted })
      : `Deleted checkpoint [${id}]: ${deleted}`,
  );
  return 0;
}
