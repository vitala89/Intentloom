import { getSecurityCoverageReport } from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityCoverageCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, root, projectId, fileSystem, io } = context;
  const report = await getSecurityCoverageReport(
    { root, projectId },
    fileSystem,
  );
  if (flags.has("--json")) {
    io.stdout(JSON.stringify(report, null, 2));
  } else {
    const lines = [
      `Security Posture Report for project ${report.projectId}:`,
      `Total Findings: ${report.totalFindings}`,
      `Scanners: ${report.scanners.join(", ") || "none"}`,
      `Severities: critical=${report.findingsBySeverity.critical}, high=${report.findingsBySeverity.high}, medium=${report.findingsBySeverity.medium}, low=${report.findingsBySeverity.low}, info=${report.findingsBySeverity.info}`,
      `States: open=${report.findingsByState.open}, verified=${report.findingsByState.verified}, dismissed=${report.findingsByState.dismissed}, accepted-risk=${report.findingsByState["accepted-risk"]}, remediated=${report.findingsByState.remediated}`,
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
