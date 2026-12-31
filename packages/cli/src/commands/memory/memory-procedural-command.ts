import {
  inspectProceduralMemory,
  listProceduralMemorySummary,
} from "@intentloom/application";
import type {
  MemoryCliExitCode,
  MemoryCommandRuntime,
} from "./memory-contracts.js";

export async function runMemorySummaryCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const summary = await listProceduralMemorySummary(
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(summary, null, 2)
      : `Procedural Memory Summary:\n- Total Proposals: ${summary.totalProposals}\n- Active Skills: ${summary.activeSkillsCount}\n- Evaluations: ${summary.totalEvaluations} (Pass Rate: ${summary.evaluationPassRate}%)\n- Lock Status: ${summary.extensionLockStatus}`,
  );
  return 0;
}

export async function runMemoryInspectCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const inspection = await inspectProceduralMemory(
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(inspection, null, 2)
      : formatMemoryInspectText(inspection),
  );
  return 0;
}

function formatMemoryInspectText(
  inspection: Awaited<ReturnType<typeof inspectProceduralMemory>>,
): string {
  return [
    `Procedural Memory Inspection:`,
    `- Total Proposals: ${inspection.summary.totalProposals}`,
    `- Active Skills: ${inspection.summary.activeSkillsCount}`,
    `- Evaluation Pass Rate: ${inspection.summary.evaluationPassRate}%`,
    `- Lock Status: ${inspection.summary.extensionLockStatus}`,
    "",
    `Issues (${inspection.issues.length}):`,
    ...(inspection.issues.length > 0
      ? inspection.issues.map((issue) => `  - ${issue}`)
      : ["  - None"]),
  ].join("\n");
}
