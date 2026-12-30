import { SchemaCatalogError } from "@intentloom/validator";
import { doctorUsage } from "./doctor-parse.js";
import type { DoctorCliExitCode, DoctorCliIo } from "./doctor-contracts.js";

export function writeDoctorCommandError(
  error: unknown,
  args: readonly string[],
  io: DoctorCliIo,
): DoctorCliExitCode {
  if (error instanceof SchemaCatalogError) {
    const payload = {
      status: "invalid",
      errorCode: error.code,
      schemaFile: error.schemaFile,
    };
    io.stdout(
      args.includes("--json")
        ? JSON.stringify(payload, null, 2)
        : `Intentloom schema catalog validation failed: ${error.schemaFile} [${error.code}]`,
    );
    return 3;
  }
  io.stderr(error instanceof Error ? error.message : doctorUsage);
  return 2;
}
