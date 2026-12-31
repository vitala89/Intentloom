import type { FileSystem } from "@intentloom/application";

export type ProposalCliExitCode = 0 | 2 | 3;

export interface ProposalCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface ProposalCliDependencies {
  readonly fileSystem?: FileSystem;
}

export interface ProposalCommandContext {
  readonly args: readonly string[];
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly json: boolean;
  readonly fileSystem: FileSystem;
  readonly io: ProposalCliIo;
}
