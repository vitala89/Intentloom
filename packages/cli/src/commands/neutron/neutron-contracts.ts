import type { FileSystem } from "@intentloom/application";

export type NeutronCliExitCode = 0 | 2 | 3;

export interface NeutronCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface NeutronCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}

export interface NeutronCommandContext {
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly json: boolean;
  readonly fileSystem: FileSystem;
  readonly io: NeutronCliIo;
}
