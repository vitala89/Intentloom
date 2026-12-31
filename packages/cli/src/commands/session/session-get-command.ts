import { getAgentSession } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionGetCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { sessionId, root, json, fileSystem, io } = context;
  if (!sessionId)
    throw new CliUsageError(
      "session get requires session ID (--id or positional argument)",
    );
  const session = await getAgentSession(sessionId, { root }, fileSystem);
  if (!session) {
    throw new Error(`agent session not found: ${sessionId}`);
  }
  if (json) {
    io.stdout(JSON.stringify(session, null, 2));
  } else {
    const lines = [
      `Agent Session: ${session.sessionId}`,
      `State: ${session.state}`,
      `Task: ${session.activeTask}`,
      `Created: ${session.createdAt}`,
      `Updated: ${session.updatedAt}`,
      ...(session.closedAt ? [`Closed: ${session.closedAt}`] : []),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
