import { getSandboxCapabilityPolicy } from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecuritySandboxPolicyCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, root, projectId, fileSystem, io } = context;
  const policy = await getSandboxCapabilityPolicy(
    { root, projectId },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(policy, null, 2));
  } else {
    const lines = [
      `Sandbox Capability Policy for ${policy.projectId}:`,
      `Mode: ${policy.mode}`,
      `Allow Network: ${policy.allowNetwork}`,
      `Path Rules (${policy.pathRules.length}):`,
      ...policy.pathRules.map(
        (r) =>
          `- ${r.pathPrefix} (write: ${r.allowWrite}, delete: ${r.allowDelete})`,
      ),
      `Command Rules (${policy.commandRules.length}):`,
      ...policy.commandRules.map((c) => `- ${c.commandPrefix}`),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
