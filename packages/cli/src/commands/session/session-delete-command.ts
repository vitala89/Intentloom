import { deleteAgentSession } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionDeleteCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { sessionId, root, json, fileSystem, io } = context;
  if (!sessionId)
    throw new CliUsageError(
      "session delete requires session ID (--id or positional argument)",
    );
  await deleteAgentSession(sessionId, { root }, fileSystem);
  if (json) {
    io.stdout(JSON.stringify({ status: "deleted", sessionId }, null, 2));
  } else {
    io.stdout(`Deleted agent session: ${sessionId}`);
  }
  return 0;
}
