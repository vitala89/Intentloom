import type { FileSystem } from "@intentloom/application";

export type CheckpointCliExitCode = 0 | 2;

export interface CheckpointCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface CheckpointCliDependencies {
  readonly fileSystem?: FileSystem;
}

export interface CheckpointCommandContext {
  readonly args: readonly string[];
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly json: boolean;
  readonly fileSystem: FileSystem;
  readonly io: CheckpointCliIo;
}
