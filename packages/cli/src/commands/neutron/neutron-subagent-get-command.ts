import { getNeutronSubagentTask } from "@intentloom/application";
import type {
  NeutronCliExitCode,
  NeutronCommandContext,
} from "./neutron-contracts.js";

export async function runNeutronSubagentGetCommand(
  context: NeutronCommandContext,
): Promise<NeutronCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const taskId = values.get("--task-id") ?? values.get("--id") ?? "";
  const task = await getNeutronSubagentTask({ root, taskId }, fileSystem);
  if (!task) {
    io.stderr(`Neutron subagent task ${taskId} not found\n`);
    return 3;
  }
  if (json) {
    io.stdout(JSON.stringify(task, null, 2));
  } else {
    io.stdout(
      `Neutron subagent task ${task.id} [${task.role}]: ${task.status}\nOutput: ${task.resultOutput ?? "none"}`,
    );
  }
  return 0;
}
