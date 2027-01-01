import type { FileSystem, TransactionOptions } from "@intentloom/application";
import type {
  ArtifactValidationResult,
  ArtifactValidator,
} from "@intentloom/validator";
import type { UpdateParsedArguments } from "./update-parse.js";

export type UpdateCliExitCode = 0 | 2 | 3 | 4 | 5;

export interface UpdateCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface UpdateCliDependencies {
  readonly catalogRoot: string;
  readonly fileSystem?: FileSystem;
  readonly transactionOptions?: TransactionOptions;
}

export interface UpdateCommandContext {
  readonly parsed: UpdateParsedArguments;
  readonly root: string;
  readonly fileSystem: FileSystem;
  readonly validator: ArtifactValidator;
  readonly catalogRoot: string;
  readonly invalidMetadata: readonly ArtifactValidationResult[];
  readonly io: UpdateCliIo;
}
