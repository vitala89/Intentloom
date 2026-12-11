export type SecurityCliExitCode = 0 | 2 | 3;

export interface SecurityCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}
