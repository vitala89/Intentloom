import { listNeutronSubagentTasks } from "@intentloom/application";
import type {
  NeutronCliExitCode,
  NeutronCommandContext,
} from "./neutron-contracts.js";

export async function runNeutronSubagentListCommand(
  context: NeutronCommandContext,
): Promise<NeutronCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const conversationId = values.get("--conversation-id");
  const tasks = await listNeutronSubagentTasks(
    {
      root,
      ...(conversationId !== undefined ? { conversationId } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(tasks, null, 2));
  } else {
    const lines = [
      `Neutron Subagent Tasks (${tasks.length}):`,
      ...tasks.map(
        (task) =>
          `- ${task.id} [${task.role}] (${task.status}): ${task.taskInput}`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
