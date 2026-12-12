import type { GeneratedFile } from "@intentloom/core";
import { synchronizeDeclaredProjectPaths } from "../generated-file-sync-declared.js";
import type { FileSystem } from "../host-file-system.js";
import { commitOwnedGeneratedFiles } from "./generated-file-transaction.js";
import { isDeclaredPathsOnlySyncMode } from "./sync-mode.js";
import type {
  TransactionOptions,
  TransactionResult,
} from "./transaction-contracts.js";

interface TransactionMetadata {
  readonly manifest: string;
  readonly sourceMap: string;
}

export async function synchronizeGeneratedFiles(
  root: string,
  files: readonly GeneratedFile[],
  fs: FileSystem,
  options: TransactionOptions = {},
  validatedMetadata?: TransactionMetadata,
): Promise<TransactionResult> {
  if (isDeclaredPathsOnlySyncMode(options.syncMode)) {
    return synchronizeDeclaredProjectPaths(root, files, fs, options);
  }
  return commitOwnedGeneratedFiles(root, files, fs, options, validatedMetadata);
}
