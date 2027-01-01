import { createTaskCheckpoint } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointCreateCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const taskId = context.values.get("--task-id") ?? context.args[2];
  if (!taskId) {
    throw new CliUsageError("checkpoint create requires --task-id <id>");
  }
  const created = await createTaskCheckpoint(
    taskId,
    { root: context.root },
    context.fileSystem,
  );
  context.io.stdout(
    context.json
      ? JSON.stringify(created, null, 2)
      : `Created task checkpoint [${created.id}] for task [${taskId}]`,
  );
  return 0;
}
