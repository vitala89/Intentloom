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
  "packages/validator/dist/harness/harness-benchmark.js",
);
const validatorSource = join(
  repoRoot,
  "packages/validator/src/harness/harness-benchmark.ts",
);
const formatterDist = join(
  repoRoot,
  "packages/cli/dist/commands/harness/harness-benchmark-format.js",
);
const formatterSource = join(
  repoRoot,
  "packages/cli/src/commands/harness/harness-benchmark-format.ts",
);

async function loadModule(distPath, sourcePath, missingMessage) {
  const modulePath = existsSync(distPath) ? distPath : sourcePath;
  if (!existsSync(modulePath)) {
    throw new Error(missingMessage);
  }
  return import(pathToFileURL(modulePath).href);
}

async function loadValidator() {
  return loadModule(
    validatorDist,
    validatorSource,
    "harness benchmark validator is missing",
  );
}

async function loadFormatter() {
  return loadModule(
    formatterDist,
    formatterSource,
    "harness benchmark formatter is missing",
  );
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
  return validateHarnessBenchmarkResult(parsed);
}

export async function renderHarnessBenchmarkReport(filePath) {
  const result = await readValidatedBenchmarkResult(filePath);
  const { formatHarnessBenchmarkResult } = await loadFormatter();
  return formatHarnessBenchmarkResult(result);
}

export function benchmarkReportExitCode(status) {
  return status === "invalid" ? 2 : 0;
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
    const result = await readValidatedBenchmarkResult(filePath);
    const { formatHarnessBenchmarkResult } = await loadFormatter();
    console.log(formatHarnessBenchmarkResult(result));
    process.exit(benchmarkReportExitCode(result.status));
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(message);
    process.exit(1);
  }
}
