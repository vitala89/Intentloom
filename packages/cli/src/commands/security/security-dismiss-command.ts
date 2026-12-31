import { dismissSecurityFinding } from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityDismissCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { args, flags, values, root, fileSystem, io } = context;
  const id =
    values.get("--id") ??
    (args[2] && !args[2].startsWith("--") ? args[2] : undefined);
  const reason = values.get("--reason") ?? "Dismissed by maintainer";
  if (!id) {
    throw new CliUsageError(
      "security dismiss requires finding ID (--id or positional argument)",
    );
  }
  const updated = await dismissSecurityFinding(
    id,
    { root, reason },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(updated, null, 2));
  } else {
    io.stdout(`Dismissed security finding ${id}: ${updated.dismissalReason}`);
  }
  return 0;
}
