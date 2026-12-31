import { getSecurityPolicy } from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityPolicyCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, root, projectId, fileSystem, io } = context;
  const policy = await getSecurityPolicy({ root, projectId }, fileSystem);
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(policy, null, 2));
  } else {
    const lines = [
      `Security Policy for ${policy.projectId}:`,
      `Default Enforcement: ${policy.defaultEnforcement}`,
      `Rules (${policy.rules.length}):`,
      ...policy.rules.map((r) => `- ${r.target}: ${r.enforcement}`),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
