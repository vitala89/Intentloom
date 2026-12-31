import type { FileSystem } from "@intentloom/application";
import type { CliIo } from "../../dispatch/dispatch-contracts.js";

export type SecurityCliExitCode = 0 | 2 | 3;

export type SecurityCliIo = CliIo;

export interface SecurityCommandContext {
  readonly args: readonly string[];
  readonly subcommand: string;
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
  readonly root: string;
  readonly projectId: string;
  readonly fileSystem: FileSystem;
  readonly io: SecurityCliIo;
}
