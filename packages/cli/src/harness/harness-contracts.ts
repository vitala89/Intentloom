export type HarnessCliExitCode = 0 | 2 | 3;

export interface HarnessCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}
