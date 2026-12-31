import type { FileSystem } from "@intentloom/application";
import type { MemoryParsedArguments } from "./memory-parse.js";

export type MemoryCliExitCode = 0 | 2 | 3;

export interface MemoryCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface MemoryCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
}

export interface MemoryCommandRuntime {
  readonly args: readonly string[];
  readonly parsed: MemoryParsedArguments;
  readonly root: string;
  readonly fileSystem: FileSystem;
  readonly io: MemoryCliIo;
}
