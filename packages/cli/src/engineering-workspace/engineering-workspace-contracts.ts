export type WorkspaceCliExitCode = 0 | 2;

export interface WorkspaceCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}
