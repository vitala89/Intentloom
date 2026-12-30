import type { FileSystem } from "@intentloom/application";

export type DoctorCliExitCode = 0 | 2 | 3;

export interface DoctorCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface DoctorCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}
