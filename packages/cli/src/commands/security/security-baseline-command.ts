import {
  checkSecurityPolicyAndBaseline,
  updateSecurityBaseline,
} from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityBaselineCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { args, flags, root, projectId, fileSystem, io } = context;
  const action = args[2] ?? "check";
  if (action === "update") {
    const baseline = await updateSecurityBaseline(
      { root, projectId },
      fileSystem,
    );
    if (flags.has("--json")) {
      io.stdout(JSON.stringify(baseline, null, 2));
    } else {
      io.stdout(
        `Updated security baseline for ${projectId}: ${baseline.acceptedFindings.length} findings accepted (hash: ${baseline.baselineHash.slice(0, 8)})`,
      );
    }
    return 0;
  }
  const result = await checkSecurityPolicyAndBaseline(
    { root, projectId },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(result, null, 2));
  } else {
    const lines = [
      `Security Baseline & Policy Check for ${projectId}:`,
      `New Findings: ${result.newFindings.length}`,
      `Resolved Findings: ${result.resolvedFindings.length}`,
      `Policy Violations: ${result.policyViolations.length}`,
      `Exit Code: ${result.exitCode}`,
    ];
    io.stdout(lines.join("\n"));
  }
  return result.exitCode as SecurityCliExitCode;
}
