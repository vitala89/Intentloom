import { listTaskCheckpoints } from "@intentloom/application";
import type {
  CheckpointCliExitCode,
  CheckpointCommandContext,
} from "./checkpoint-contracts.js";

export async function runCheckpointListCommand(
  context: CheckpointCommandContext,
): Promise<CheckpointCliExitCode> {
  const taskId = context.values.get("--task-id");
  const checkpoints = await listTaskCheckpoints(
    {
      root: context.root,
      ...(taskId !== undefined ? { taskId } : {}),
    },
    context.fileSystem,
  );
  if (context.json) {
    context.io.stdout(JSON.stringify(checkpoints, null, 2));
  } else {
    const lines = checkpoints.map(
      (checkpoint) =>
        `- [${checkpoint.id}] task=${checkpoint.taskId} state=${checkpoint.state}`,
    );
    context.io.stdout(lines.join("\n"));
  }
  return 0;
}
