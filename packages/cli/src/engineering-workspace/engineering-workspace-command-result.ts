export interface WorkspaceCommandResult {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

export function workspaceCommandOutput(
  payload: unknown,
  json: boolean,
  human: string,
): WorkspaceCommandResult {
  return {
    exitCode: 0,
    stdout: json ? JSON.stringify(payload, null, 2) : human,
    stderr: "",
  };
}

export function workspaceCommandError(message: string): WorkspaceCommandResult {
  return { exitCode: 1, stdout: "", stderr: message };
}
