import { importSarifSecurityReport } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityImportCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, values, root, fileSystem, io } = context;
  const filePath = values.get("--file");
  if (!filePath) {
    throw new CliUsageError("security import requires --file <path>");
  }
  const fullPath = resolveWithin(root, filePath);
  if (!(await fileSystem.exists(fullPath))) {
    throw new Error(`security report file not found: ${filePath}`);
  }
  const content = await fileSystem.read(fullPath);
  const result = await importSarifSecurityReport(
    content,
    filePath,
    { root },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(result, null, 2));
  } else {
    io.stdout(
      `Imported ${result.importedCount} security findings from ${filePath}`,
    );
  }
  return 0;
}
