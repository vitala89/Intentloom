import type { HarnessBenchmarkResult } from "@intentloom/protocol";

export function formatHarnessBenchmarkResult(
  result: HarnessBenchmarkResult,
): string {
  const stageLines = result.stageSummaries.map(
    (summary) =>
      `  ${summary.stage}: median=${summary.medianMs.toFixed(2)}ms p90=${summary.p90Ms.toFixed(2)}ms min=${summary.minMs.toFixed(2)}ms max=${summary.maxMs.toFixed(2)}ms`,
  );
  return [
    "Intentloom harness benchmark",
    `Status: ${result.status}`,
    `Profile: ${result.executionProfile}`,
    `Fixture: ${result.fixtureVersion}`,
    `Warmup samples: ${result.warmupSampleCount}`,
    `Measured samples: ${result.measuredSampleCount}`,
    "Stages:",
    ...(stageLines.length > 0 ? stageLines : ["  (none)"]),
    `Total duration median: ${result.totalDurationSummary.medianMs.toFixed(2)}ms`,
    `Diagnostics: ${result.diagnostics.join("; ") || "none"}`,
  ].join("\n");
}
