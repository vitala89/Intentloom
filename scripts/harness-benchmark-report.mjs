#!/usr/bin/env node
/**
 * Render a human-readable harness benchmark summary from a structured JSON
 * result. The reporting workflow uses this after one matrix-observation run
 * so the printed summary and the uploaded artifact describe the same samples.
 */

import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const validatorDist = join(
  repoRoot,
  "packages/validator/dist/harness-benchmark.js",
);
const validatorSource = join(
  repoRoot,
  "packages/validator/src/harness-benchmark.ts",
);

export function formatHarnessBenchmarkSummary(result) {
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

async function loadValidator() {
  const modulePath = existsSync(validatorDist)
    ? validatorDist
    : validatorSource;
  if (!existsSync(modulePath)) {
    throw new Error("harness benchmark validator is missing");
  }
  return import(pathToFileURL(modulePath).href);
}

export async function readValidatedBenchmarkResult(filePath) {
  let raw;
  try {
    raw = readFileSync(filePath, "utf8");
  } catch {
    throw new Error(`benchmark result file is missing: ${filePath}`);
  }

  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("benchmark result JSON is malformed");
  }

  const { validateHarnessBenchmarkResult } = await loadValidator();
  const result = validateHarnessBenchmarkResult(parsed);
  if (result.status === "invalid" || result.status === "unsupported") {
    const error = new Error(`benchmark result status is ${result.status}`);
    error.exitCode = result.status === "invalid" ? 2 : 1;
    throw error;
  }
  return result;
}

export async function renderHarnessBenchmarkReport(filePath) {
  const result = await readValidatedBenchmarkResult(filePath);
  return formatHarnessBenchmarkSummary(result);
}

function isDirectRun() {
  const entry = process.argv[1];
  if (!entry) return false;
  return pathToFileURL(entry).href === import.meta.url;
}

if (isDirectRun()) {
  const filePath = process.argv[2];
  if (!filePath) {
    console.error(
      "Usage: node scripts/harness-benchmark-report.mjs RESULT.json",
    );
    process.exit(1);
  }
  try {
    const summary = await renderHarnessBenchmarkReport(filePath);
    console.log(summary);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(
      error && typeof error === "object" && "exitCode" in error
        ? Number(error.exitCode) || 1
        : 1,
    );
  }
}
