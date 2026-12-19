import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import type { HarnessBenchmarkResult } from "@intentloom/protocol";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";
import { formatHarnessBenchmarkResult } from "../packages/cli/src/commands/harness/harness-benchmark-format.js";
import {
  benchmarkReportExitCode,
  renderHarnessBenchmarkReport,
} from "../scripts/harness-benchmark-report.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const workflowPath = join(repoRoot, ".github/workflows/harness-benchmark.yml");
const dependencies = { catalogRoot: join(repoRoot, "catalog") };

function stageSummary() {
  return {
    sampleCount: 3,
    discardedSampleCount: 0,
    medianMs: 1.25,
    p90Ms: 1.5,
    p95Ms: 1.75,
    minMs: 1,
    maxMs: 2,
    spreadMs: 0.25,
    samples: [1, 1.25, 2],
  };
}

function validResult(
  overrides: Partial<HarnessBenchmarkResult> = {},
): HarnessBenchmarkResult {
  return {
    schemaVersion: 1,
    benchmarkVersion: "1",
    scenarioId: "scenario:h9-evidence-drill",
    fixtureVersion: "h9-evidence-drill@1",
    policyVersion: "1",
    scorerVersion: "1",
    executionProfile: "matrix-observation",
    status: "observed",
    environment: {
      runtimeVersion: "v22.0.0",
      os: "linux",
      arch: "x64",
      cold: true,
      repositoryCommit: "5561454e6c25bc4faf5ae7ffa87c900d9d3855af",
    },
    clockSource: "process.hrtime.bigint",
    warmupSampleCount: 1,
    measuredSampleCount: 3,
    stageSummaries: [
      { stage: "adoption-gate-pass", ...stageSummary() },
      { stage: "adoption-gate-fail", ...stageSummary() },
      { stage: "replay", ...stageSummary() },
      { stage: "resume-cross-project-reject", ...stageSummary() },
      { stage: "purge", ...stageSummary() },
      { stage: "rollback", ...stageSummary() },
    ],
    totalDurationSummary: stageSummary(),
    diagnostics: [],
    ...overrides,
  };
}

function writeTempJson(contents: string): string {
  const directory = mkdtempSync(join(tmpdir(), "harness-benchmark-report-"));
  const filePath = join(directory, "benchmark-observation.json");
  writeFileSync(filePath, contents);
  return filePath;
}

describe("harness benchmark reporting workflow", () => {
  const workflow = readFileSync(workflowPath, "utf8");

  it("executes each requested matrix-observation sample set once", () => {
    const invocations = workflow.match(/harness benchmark/g) ?? [];
    expect(invocations).toHaveLength(1);
    expect(workflow).toContain(
      "harness benchmark --profile matrix-observation --warmup 1 --samples 3 --json",
    );
    expect(workflow).not.toMatch(
      /harness benchmark --profile matrix-observation --warmup 1 --samples 3\s*$/m,
    );
  });

  it("renders the human-readable summary from the JSON artifact", () => {
    expect(workflow).toContain("scripts/harness-benchmark-report.mjs");
    expect(workflow).toContain(
      "benchmark-observation-${{ matrix.os }}-node${{ matrix.node }}.json",
    );
    expect(workflow).toContain(
      "name: harness-benchmark-matrix-${{ matrix.os }}-node${{ matrix.node }}",
    );
  });

  it("preserves the six reporting-only matrix cells and existing triggers", () => {
    expect(workflow).toContain(
      "os: [ubuntu-latest, macos-latest, windows-latest]",
    );
    expect(workflow).toContain("node: [22, 24]");
    expect(workflow).toContain("continue-on-error: true");
    expect(workflow).toContain("(reporting only)");
    expect(workflow).toContain("workflow_dispatch:");
    expect(workflow).toContain("packages/application/**");
    expect(workflow).toContain("packages/harness/**");
    expect(workflow).toContain("packages/cli/**");
    expect(workflow).toContain(
      "docs/specs/AGENTIC_HARNESS_PERFORMANCE_BENCHMARK_SPEC.md",
    );
    expect(workflow).toContain(".github/workflows/harness-benchmark.yml");
    expect(workflow).toContain('- "scripts/harness-benchmark-report.mjs"');
    expect(workflow).toContain("fail-fast: false");
  });
});

describe("harness benchmark JSON-to-summary report", () => {
  it("formats a validated JSON result with the existing CLI summary contract", async () => {
    const result = validResult();
    const filePath = writeTempJson(`${JSON.stringify(result, null, 2)}\n`);
    const summary = await renderHarnessBenchmarkReport(filePath);

    expect(summary).toBe(formatHarnessBenchmarkResult(result));
    expect(summary).toContain("Status: observed");
    expect(summary).toContain("Profile: matrix-observation");
    expect(summary).toContain("Warmup samples: 1");
    expect(summary).toContain("Measured samples: 3");
    expect(summary).toContain("replay: median=1.25ms");
    expect(summary).toContain("Total duration median: 1.25ms");
  });

  it("renders the live CLI JSON result from the same sample set", async () => {
    const output: string[] = [];
    const exitCode = await runCli(
      [
        "harness",
        "benchmark",
        "--profile",
        "matrix-observation",
        "--warmup",
        "1",
        "--samples",
        "3",
        "--json",
      ],
      dependencies,
      { stdout: (message) => output.push(message), stderr: () => undefined },
    );

    expect(exitCode).toBe(0);
    const result = JSON.parse(output.join("\n")) as HarnessBenchmarkResult;
    expect(result.warmupSampleCount).toBe(1);
    expect(result.measuredSampleCount).toBe(3);
    expect(result.executionProfile).toBe("matrix-observation");

    const filePath = writeTempJson(output.join("\n"));
    await expect(renderHarnessBenchmarkReport(filePath)).resolves.toBe(
      formatHarnessBenchmarkResult(result),
    );
  });

  it("rejects malformed JSON", async () => {
    const filePath = writeTempJson("{not-json");
    await expect(renderHarnessBenchmarkReport(filePath)).rejects.toThrow(
      /malformed/i,
    );
  });

  it("rejects a result that fails the benchmark contract", async () => {
    const filePath = writeTempJson(
      `${JSON.stringify({ ...validResult(), schemaVersion: 2 }, null, 2)}\n`,
    );
    await expect(renderHarnessBenchmarkReport(filePath)).rejects.toThrow(
      /schemaVersion/,
    );
  });

  it("keeps an invalid benchmark status visible without calling it observed", async () => {
    const result = validResult({ status: "invalid" });
    const filePath = writeTempJson(`${JSON.stringify(result, null, 2)}\n`);
    const summary = await renderHarnessBenchmarkReport(filePath);

    expect(summary).toBe(formatHarnessBenchmarkResult(result));
    expect(summary).toContain("Status: invalid");
    expect(summary).not.toContain("Status: observed");
    expect(benchmarkReportExitCode("invalid")).toBe(2);
  });

  it("keeps an unsupported benchmark status visible without calling it observed", async () => {
    const result = validResult({ status: "unsupported" });
    const filePath = writeTempJson(`${JSON.stringify(result, null, 2)}\n`);
    const summary = await renderHarnessBenchmarkReport(filePath);

    expect(summary).toBe(formatHarnessBenchmarkResult(result));
    expect(summary).toContain("Status: unsupported");
    expect(summary).not.toContain("Status: observed");
    expect(benchmarkReportExitCode("unsupported")).toBe(0);
  });

  it("keeps an inconclusive benchmark status visible without calling it observed", async () => {
    const result = validResult({ status: "inconclusive" });
    const filePath = writeTempJson(`${JSON.stringify(result, null, 2)}\n`);
    const summary = await renderHarnessBenchmarkReport(filePath);

    expect(summary).toBe(formatHarnessBenchmarkResult(result));
    expect(summary).toContain("Status: inconclusive");
    expect(summary).not.toContain("Status: observed");
    expect(benchmarkReportExitCode("inconclusive")).toBe(0);
  });

  it("uses the CLI formatter as the only summary implementation", () => {
    const script = readFileSync(
      join(repoRoot, "scripts/harness-benchmark-report.mjs"),
      "utf8",
    );
    expect(script).toContain("harness-benchmark-format");
    expect(script).not.toContain("Intentloom harness benchmark");
    expect(script).not.toContain("Total duration median:");
  });
});
