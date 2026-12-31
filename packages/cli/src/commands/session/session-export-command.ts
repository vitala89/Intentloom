import { exportAgentSession } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionExportCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { values, sessionId, root, projectId, json, fileSystem, io } = context;
  if (!sessionId)
    throw new CliUsageError(
      "session export requires session ID (--id or positional argument)",
    );
  const targetPath = values.get("--output");
  const result = await exportAgentSession(
    sessionId,
    {
      root,
      projectId,
      ...(targetPath !== undefined ? { targetPath } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(result, null, 2));
  } else {
    io.stdout(
      `Exported agent session ${sessionId} for project ${projectId}${targetPath ? ` to ${targetPath}` : ""}`,
    );
  }
  return 0;
}
