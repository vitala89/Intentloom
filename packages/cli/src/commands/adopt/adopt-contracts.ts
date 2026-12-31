import type { FileSystem, TransactionOptions } from "@intentloom/application";
import type {
  ArtifactValidationResult,
  ArtifactValidator,
} from "@intentloom/validator";
import type { AdoptParsedArguments } from "./adopt-parse.js";

export type AdoptCliExitCode = 0 | 2 | 3 | 4 | 5;

export interface AdoptCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface AdoptCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
  readonly transactionOptions?: TransactionOptions;
}

export interface AdoptCommandContext {
  readonly parsed: AdoptParsedArguments;
  readonly root: string;
  readonly fileSystem: FileSystem;
  readonly validator: ArtifactValidator;
  readonly catalogRoot: string;
  readonly invalidMetadata: readonly ArtifactValidationResult[];
  readonly transactionOptions?: TransactionOptions;
  readonly io: AdoptCliIo;
}
