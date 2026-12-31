import { acceptSecurityRisk } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityAcceptRiskCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { args, flags, values, root, fileSystem, io } = context;
  const id =
    values.get("--id") ??
    (args[2] && !args[2].startsWith("--") ? args[2] : undefined);
  const approvedBy = values.get("--approved-by") ?? "maintainer";
  const reason = values.get("--reason") ?? "Accepted risk";
  if (!id) {
    throw new CliUsageError(
      "security accept-risk requires finding ID (--id or positional argument)",
    );
  }
  const updated = await acceptSecurityRisk(
    id,
    { root, approvedBy, reason },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(updated, null, 2));
  } else {
    io.stdout(`Accepted risk for security finding ${id} by ${approvedBy}`);
  }
  return 0;
}
