import { runContinuousSecurityAudit } from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityAuditCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, root, projectId, fileSystem, io } = context;
  const report = await runContinuousSecurityAudit(
    { root, projectId },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(report, null, 2));
  } else {
    const lines = [
      `Continuous Security Audit & Verification for ${report.projectId}:`,
      `Security Health Score: ${report.healthScore}%`,
      `Audit Hash: ${report.auditHash.slice(0, 8)}`,
      `Invariant Verification (${report.invariantChecks.length} checks):`,
      ...report.invariantChecks.map(
        (c) =>
          `- [#${c.invariantId}] ${c.title}: ${c.status.toUpperCase()} (${c.details})`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  const hasFailedInvariant = report.invariantChecks.some(
    (c) => c.status === "failed",
  );
  return (
    report.healthScore >= 80 && !hasFailedInvariant ? 0 : 3
  ) as SecurityCliExitCode;
}
