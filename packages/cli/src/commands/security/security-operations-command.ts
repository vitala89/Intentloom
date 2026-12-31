import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";
import { runSecurityAuditCommand } from "./security-audit-command.js";
import { runSecurityBaselineCommand } from "./security-baseline-command.js";
import { runSecurityPolicyCommand } from "./security-policy-command.js";
import { runSecuritySandboxCommand } from "./security-sandbox-command.js";
import { runSecurityScanCommand } from "./security-scan-command.js";

export type SecurityOperationsContext = SecurityCommandContext;

export async function runSecurityOperationsCommand(
  context: SecurityOperationsContext,
): Promise<SecurityCliExitCode> {
  const { subcommand } = context;

  if (subcommand === "scan") return runSecurityScanCommand(context);
  if (subcommand === "baseline") return runSecurityBaselineCommand(context);
  if (subcommand === "policy") return runSecurityPolicyCommand(context);
  if (subcommand === "sandbox") return runSecuritySandboxCommand(context);
  if (subcommand === "audit" || subcommand === "verify")
    return runSecurityAuditCommand(context);

  throw new Error(`unsupported security operations subcommand: ${subcommand}`);
}
