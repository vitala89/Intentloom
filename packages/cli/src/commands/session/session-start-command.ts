import { startAgentSession } from "@intentloom/application";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionStartCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { root, sessionId, activeTask, projectId, json, fileSystem, io } =
    context;
  const session = await startAgentSession(
    {
      root,
      projectId,
      activeTask,
      ...(sessionId !== undefined ? { sessionId } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(session, null, 2));
  } else {
    io.stdout(
      `Started agent session ${session.sessionId} [${session.state}] for task: ${session.activeTask}`,
    );
  }
  return 0;
}
