import {
  listSecurityFindings,
  type SecurityFindingSeverity,
  type SecurityFindingState,
} from "@intentloom/application";
import type {
  SecurityCliExitCode,
  SecurityCommandContext,
} from "./security-contracts.js";

export async function runSecurityListCommand(
  context: SecurityCommandContext,
): Promise<SecurityCliExitCode> {
  const { flags, values, root, fileSystem, io } = context;
  const rawSeverity = values.get("--severity");
  const rawState = values.get("--state");
  const severity = rawSeverity as SecurityFindingSeverity | undefined;
  const state = rawState as SecurityFindingState | undefined;

  const findings = await listSecurityFindings(
    {
      root,
      ...(severity !== undefined ? { severity } : {}),
      ...(state !== undefined ? { state } : {}),
    },
    fileSystem,
  );

  if (flags.has("--json")) {
    io.stdout(JSON.stringify(findings, null, 2));
  } else {
    const lines = [
      `Security Findings (${findings.length}):`,
      ...findings.map(
        (f) =>
          `- [${f.severity.toUpperCase()}] [${f.state}] ${f.id} (${f.title}): ${f.scanner}`,
      ),
    ];
    io.stdout(lines.join("\n"));
  }
  return 0;
}
