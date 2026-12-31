import type { FileSystem } from "@intentloom/application";

export type SessionCliExitCode = 0 | 2 | 3;

export interface SessionCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface SessionCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}

export interface SessionCommandContext {
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly sessionId: string | undefined;
  readonly activeTask: string;
  readonly projectId: string;
  readonly json: boolean;
  readonly fileSystem: FileSystem;
  readonly io: SessionCliIo;
}
