import { cwd } from "node:process";
import type { HarnessBenchmarkExecutionProfile } from "@intentloom/protocol";

interface HarnessArguments {
  readonly subcommand: "inspect" | "replay" | "benchmark";
  readonly root: string;
  readonly file: string;
  readonly mode: "simulate" | "strict";
  readonly json: boolean;
  readonly profile: HarnessBenchmarkExecutionProfile;
  readonly warmupSampleCount: number;
  readonly measuredSampleCount: number;
  readonly output?: string;
}

const usage =
  "Usage: intentloom harness <inspect|replay> --file SCORECARD.json [--root PATH] [--mode simulate|strict] [--json]\n" +
  "       intentloom harness benchmark --profile calibration|local-repeat [--warmup N] [--samples N] [--output PATH] [--root PATH] [--json]";

function parseNonNegativeInteger(value: string, flag: string): number {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 0)
    throw new Error(`${flag} must be a non-negative integer`);
  return parsed;
}

function parseBenchmarkProfile(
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

export function parseHarnessArguments(
  args: readonly string[],
): HarnessArguments {
  const subcommand = args[1];
  if (
    subcommand !== "inspect" &&
    subcommand !== "replay" &&
    subcommand !== "benchmark"
  )
    throw new Error(usage);

  let root = cwd();
  let file: string | undefined;
  let mode: "simulate" | "strict" = "simulate";
  let json = false;
  let profile: HarnessBenchmarkExecutionProfile | undefined;
  let warmupSampleCount = 3;
  let measuredSampleCount = 10;
  let output: string | undefined;
  let rootProvided = false;
  let modeProvided = false;
  let profileProvided = false;
  let warmupProvided = false;
  let samplesProvided = false;
  for (let index = 2; index < args.length; index += 1) {
    const token = args[index];
    if (token === "--json") {
      if (json) throw new Error("harness --json specified more than once");
      json = true;
      continue;
    }
    if (
      token !== "--root" &&
      token !== "--file" &&
      token !== "--mode" &&
      token !== "--profile" &&
      token !== "--warmup" &&
      token !== "--samples" &&
      token !== "--output"
    )
      throw new Error(`unknown harness option: ${token}`);
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--"))
      throw new Error(`missing value for ${token}`);
    if (token === "--root") {
      if (rootProvided)
        throw new Error("harness --root specified more than once");
      rootProvided = true;
      root = value;
    } else if (token === "--file") {
      if (subcommand === "benchmark")
        throw new Error("harness benchmark does not support --file");
      if (file !== undefined)
        throw new Error("harness --file specified more than once");
      file = value;
    } else if (token === "--mode") {
      if (subcommand !== "replay")
        throw new Error("harness --mode is only supported by replay");
      if (modeProvided)
        throw new Error("harness --mode specified more than once");
      if (value !== "simulate" && value !== "strict")
        throw new Error("harness replay --mode must be simulate or strict");
      modeProvided = true;
      mode = value;
    } else if (token === "--profile") {
      if (subcommand !== "benchmark")
        throw new Error("harness --profile is only supported by benchmark");
      if (profileProvided)
        throw new Error("harness --profile specified more than once");
      profileProvided = true;
      profile = parseBenchmarkProfile(value);
    } else if (token === "--warmup") {
      if (subcommand !== "benchmark")
        throw new Error("harness --warmup is only supported by benchmark");
      if (warmupProvided)
        throw new Error("harness --warmup specified more than once");
      warmupProvided = true;
      warmupSampleCount = parseNonNegativeInteger(value, "harness --warmup");
    } else if (token === "--samples") {
      if (subcommand !== "benchmark")
        throw new Error("harness --samples is only supported by benchmark");
      if (samplesProvided)
        throw new Error("harness --samples specified more than once");
      samplesProvided = true;
      measuredSampleCount = parseNonNegativeInteger(value, "harness --samples");
    } else {
      if (subcommand !== "benchmark")
        throw new Error("harness --output is only supported by benchmark");
      if (output !== undefined)
        throw new Error("harness --output specified more than once");
      output = value;
    }
    index += 1;
  }
  if (subcommand === "benchmark") {
    if (!profile)
      throw new Error(
        "harness benchmark requires --profile calibration|local-repeat",
      );
    return {
      subcommand,
      root,
      file: "",
      mode,
      json,
      profile,
      warmupSampleCount,
      measuredSampleCount,
      ...(output !== undefined ? { output } : {}),
    };
  }
  if (!file) throw new Error(`${subcommand} requires --file SCORECARD.json`);
  return {
    subcommand,
    root,
    file,
    mode,
    json,
    profile: "local-repeat",
    warmupSampleCount,
    measuredSampleCount,
  };
}
