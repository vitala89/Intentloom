import type { HarnessBenchmarkExecutionProfile } from "@intentloom/protocol";
import type { HarnessParseState } from "./harness-parse-contracts.js";

const harnessValueFlags = new Set([
  "--root",
  "--file",
  "--mode",
  "--profile",
  "--warmup",
  "--samples",
  "--output",
]);

export function parseNonNegativeInteger(value: string, flag: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0)
    throw new Error(`${flag} must be a non-negative integer`);
  return parsed;
}

export function parseBenchmarkProfile(
  value: string,
): HarnessBenchmarkExecutionProfile {
  if (
    value !== "calibration" &&
    value !== "local-repeat" &&
    value !== "matrix-observation"
  )
    throw new Error(
      "harness benchmark --profile must be calibration, local-repeat, or matrix-observation",
    );
  return value;
}

export function applyHarnessJsonFlag(
  state: HarnessParseState,
  token: string,
): boolean {
  if (token !== "--json") return false;
  if (state.json) throw new Error("harness --json specified more than once");
  state.json = true;
  return true;
}

function readHarnessFlagValue(
  args: readonly string[],
  index: number,
  token: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--"))
    throw new Error(`missing value for ${token}`);
  return value;
}

function applyHarnessRootFlag(state: HarnessParseState, value: string): void {
  if (state.rootProvided)
    throw new Error("harness --root specified more than once");
  state.rootProvided = true;
  state.root = value;
}

function applyHarnessFileFlag(state: HarnessParseState, value: string): void {
  if (state.subcommand === "benchmark")
    throw new Error("harness benchmark does not support --file");
  if (state.file !== undefined)
    throw new Error("harness --file specified more than once");
  state.file = value;
}

function applyHarnessModeFlag(state: HarnessParseState, value: string): void {
  if (state.subcommand !== "replay")
    throw new Error("harness --mode is only supported by replay");
  if (state.modeProvided)
    throw new Error("harness --mode specified more than once");
  if (value !== "simulate" && value !== "strict")
    throw new Error("harness replay --mode must be simulate or strict");
  state.modeProvided = true;
  state.mode = value;
}

function applyHarnessProfileFlag(
  state: HarnessParseState,
  value: string,
): void {
  if (state.subcommand !== "benchmark")
    throw new Error("harness --profile is only supported by benchmark");
  if (state.profileProvided)
    throw new Error("harness --profile specified more than once");
  state.profileProvided = true;
  state.profile = parseBenchmarkProfile(value);
}

function applyHarnessWarmupFlag(state: HarnessParseState, value: string): void {
  if (state.subcommand !== "benchmark")
    throw new Error("harness --warmup is only supported by benchmark");
  if (state.warmupProvided)
    throw new Error("harness --warmup specified more than once");
  state.warmupProvided = true;
  state.warmupSampleCount = parseNonNegativeInteger(value, "harness --warmup");
}

function applyHarnessSamplesFlag(
  state: HarnessParseState,
  value: string,
): void {
  if (state.subcommand !== "benchmark")
    throw new Error("harness --samples is only supported by benchmark");
  if (state.samplesProvided)
    throw new Error("harness --samples specified more than once");
  state.samplesProvided = true;
  state.measuredSampleCount = parseNonNegativeInteger(
    value,
    "harness --samples",
  );
}

function applyHarnessOutputFlag(state: HarnessParseState, value: string): void {
  if (state.subcommand !== "benchmark")
    throw new Error("harness --output is only supported by benchmark");
  if (state.output !== undefined)
    throw new Error("harness --output specified more than once");
  state.output = value;
}

export function consumeHarnessValueFlag(
  state: HarnessParseState,
  args: readonly string[],
  index: number,
  token: string | undefined,
): void {
  if (token === undefined || !harnessValueFlags.has(token))
    throw new Error(`unknown harness option: ${token}`);
  const value = readHarnessFlagValue(args, index, token);
  if (token === "--root") applyHarnessRootFlag(state, value);
  else if (token === "--file") applyHarnessFileFlag(state, value);
  else if (token === "--mode") applyHarnessModeFlag(state, value);
  else if (token === "--profile") applyHarnessProfileFlag(state, value);
  else if (token === "--warmup") applyHarnessWarmupFlag(state, value);
  else if (token === "--samples") applyHarnessSamplesFlag(state, value);
  else applyHarnessOutputFlag(state, value);
}
