import type { WorkspaceCommandResult } from "./engineering-workspace-command-result.js";
import type {
  WorkspaceCliExitCode,
  WorkspaceCliIo,
} from "./engineering-workspace-contracts.js";

export function emitCliResult(
  result: WorkspaceCommandResult,
  io: WorkspaceCliIo,
): WorkspaceCliExitCode {
  if (result.stdout.length > 0) io.stdout(result.stdout);
  if (result.stderr.length > 0) io.stderr(result.stderr);
  return result.exitCode === 0 ? 0 : 2;
}

export function handleCommandError(
  error: unknown,
  usage: string,
  io: WorkspaceCliIo,
) {
  const message = error instanceof Error ? error.message : String(error);
  io.stderr(message.includes("Usage:") ? message : `${usage}\n${message}`);
  return 2 as const;
}
