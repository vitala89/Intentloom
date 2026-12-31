import { closeAgentSession } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionCloseCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { sessionId, root, json, fileSystem, io } = context;
  if (!sessionId)
    throw new CliUsageError(
      "session close requires session ID (--id or positional argument)",
    );
  const session = await closeAgentSession(sessionId, { root }, fileSystem);
  if (json) {
    io.stdout(JSON.stringify(session, null, 2));
  } else {
    io.stdout(`Closed agent session ${session.sessionId} [${session.state}]`);
  }
  return 0;
}
