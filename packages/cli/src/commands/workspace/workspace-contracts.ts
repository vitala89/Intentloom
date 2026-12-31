import type { FileSystem } from "@intentloom/application";

export type WorkspaceCliExitCode = 0 | 2 | 3;

export interface WorkspaceCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface WorkspaceCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}

export interface WorkspaceCommandContext {
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly projectId: string;
  readonly json: boolean;
  readonly fileSystem: FileSystem;
  readonly io: WorkspaceCliIo;
}
