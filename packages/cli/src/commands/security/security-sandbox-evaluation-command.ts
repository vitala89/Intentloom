import { evaluateProposalAgainstSandbox } from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecuritySandboxEvaluationCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, values, root, projectId, fileSystem, io } = context;
  const targetPath = values.get("--path") ?? "src/app.ts";
  const sampleProposal = {
    actions: [{ type: "write", path: targetPath }],
  };
  const result = await evaluateProposalAgainstSandbox(
    sampleProposal,
    { root, projectId },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(result, null, 2));
  } else {
    const lines = [
      `Sandbox Evaluation for ${projectId}:`,
      `Allowed: ${result.allowed}`,
      `Violations (${result.violations.length}):`,
      ...result.violations.map((v) => `- ${v}`),
    ];
    io.stdout(lines.join("\n"));
  }
  return (result.allowed ? 0 : 3) as SecurityCliExitCode;
}
