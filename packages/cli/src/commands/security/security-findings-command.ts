import { CliUsageError } from "../../project/project-metadata.js";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";
import { runSecurityAcceptRiskCommand } from "./security-accept-risk-command.js";
import { runSecurityCoverageCommand } from "./security-coverage-command.js";
import { runSecurityDismissCommand } from "./security-dismiss-command.js";
import { runSecurityImportCommand } from "./security-import-command.js";
import { runSecurityListCommand } from "./security-list-command.js";

export type SecurityFindingsContext = SecurityCommandContext;

export async function runSecurityFindingsCommand(
  context: SecurityFindingsContext,
): Promise<SecurityCliExitCode> {
  const { subcommand } = context;

  if (subcommand === "import") return runSecurityImportCommand(context);
  if (subcommand === "coverage" || subcommand === "inspect")
    return runSecurityCoverageCommand(context);
  if (subcommand === "dismiss") return runSecurityDismissCommand(context);
  if (subcommand === "accept-risk")
    return runSecurityAcceptRiskCommand(context);
  if (subcommand === "list") return runSecurityListCommand(context);

  throw new CliUsageError(`unsupported security subcommand: ${subcommand}`);
}
