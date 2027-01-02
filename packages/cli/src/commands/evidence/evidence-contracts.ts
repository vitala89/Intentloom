export type EvidenceCliExitCode = 0 | 2 | 3;

export interface EvidenceCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}
