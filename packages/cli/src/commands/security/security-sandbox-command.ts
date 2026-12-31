import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";
import { runSecuritySandboxEvaluationCommand } from "./security-sandbox-evaluation-command.js";
import { runSecuritySandboxPolicyCommand } from "./security-sandbox-policy-command.js";

export async function runSecuritySandboxCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const action = context.args[2] ?? "policy";
  if (action === "policy" || action === "check")
    return runSecuritySandboxPolicyCommand(context);
  if (action === "validate" || action === "eval")
    return runSecuritySandboxEvaluationCommand(context);
  return 0;
}
