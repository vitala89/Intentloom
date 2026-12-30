import { ArtifactValidationFailure } from "@intentloom/application";
import { SchemaCatalogError } from "@intentloom/validator";
import {
  CliProjectValidationError,
  formatValidationFailure,
} from "../project/project-metadata.js";
import type { CliExitCode, CliIo } from "./dispatch-contracts.js";

export function mapCliDispatchError(
  error: unknown,
  args: readonly string[],
  io: CliIo,
): CliExitCode {
  if (error instanceof SchemaCatalogError) {
    const payload = {
      status: "invalid",
      errorCode: error.code,
      schemaFile: error.schemaFile,
    };
    const output = args.includes("--json")
      ? JSON.stringify(payload, null, 2)
      : `Intentloom schema catalog validation failed: ${error.schemaFile} [${error.code}]`;
    io.stderr(output);
    return 3;
  }
  if (
    error instanceof CliProjectValidationError ||
    error instanceof ArtifactValidationFailure
  ) {
    const json = args.includes("--json");
    io.stderr(formatValidationFailure(error.results, json));
    return 3;
  }
  io.stderr(error instanceof Error ? error.message : "configuration error");
  return 2;
}
