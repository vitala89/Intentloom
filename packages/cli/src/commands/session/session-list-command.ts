import {
  listAgentSessions,
  type AgentSessionState,
} from "@intentloom/application";
import type {
  SessionCliExitCode,
  SessionCommandContext,
} from "./session-contracts.js";

export async function runSessionListCommand(
  context: SessionCommandContext,
): Promise<SessionCliExitCode> {
  const { values, root, json, fileSystem, io } = context;
  const rawState = values.get("--state");
  const state = rawState as AgentSessionState | undefined;
  const sessions = await listAgentSessions(
    {
      root,
      ...(state !== undefined ? { state } : {}),
    },
    fileSystem,
  );
  if (json) {
    io.stdout(JSON.stringify(sessions, null, 2));
  } else {
    const lines = [
      `Agent Sessions (${sessions.length}):`,
      ...sessions.map((s) => `- ${s.sessionId} [${s.state}] (${s.activeTask})`),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
