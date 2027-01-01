import {
  spawnNeutronSubagentTask,
  type NeutronSubagentRole,
} from "@intentloom/application";
import type {
  NeutronCliExitCode,
  NeutronCommandContext,
} from "./neutron-contracts.js";

export async function runNeutronSubagentSpawnCommand(
  context: NeutronCommandContext,
): Promise<NeutronCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const roleArg = (values.get("--role") ?? "research") as NeutronSubagentRole;
  const taskInput =
    values.get("--input") ?? values.get("--content") ?? "General research task";
  const conversationId = values.get("--conversation-id");
  const task = await spawnNeutronSubagentTask(
    {
      root,
      projectId: "project-local",
      role: roleArg,
      taskInput,
      ...(conversationId !== undefined ? { conversationId } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(task, null, 2));
  } else {
    io.stdout(
      `Spawned Neutron subagent task ${task.id} (role: ${task.role}, status: ${task.status})`,
    );
  }
  return 0;
}
