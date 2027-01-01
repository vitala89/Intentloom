import { cwd } from "node:process";
import type { HarnessBenchmarkExecutionProfile } from "@intentloom/protocol";

export interface HarnessArguments {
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

export type HarnessSubcommand = HarnessArguments["subcommand"];

export const harnessUsage =
  "Usage: intentloom harness <inspect|replay> --file SCORECARD.json [--root PATH] [--mode simulate|strict] [--json]\n" +
  "       intentloom harness benchmark --profile calibration|local-repeat [--warmup N] [--samples N] [--output PATH] [--root PATH] [--json]";

export interface HarnessParseState {
  readonly subcommand: HarnessSubcommand;
  root: string;
  file: string | undefined;
  mode: "simulate" | "strict";
  json: boolean;
  profile: HarnessBenchmarkExecutionProfile | undefined;
  warmupSampleCount: number;
  measuredSampleCount: number;
  output: string | undefined;
  rootProvided: boolean;
  modeProvided: boolean;
  profileProvided: boolean;
  warmupProvided: boolean;
  samplesProvided: boolean;
}

export function parseHarnessSubcommand(
  subcommand: string | undefined,
): HarnessSubcommand {
  if (
    subcommand !== "inspect" &&
    subcommand !== "replay" &&
    subcommand !== "benchmark"
  )
    throw new Error(harnessUsage);
  return subcommand;
}

export function createHarnessParseState(
  subcommand: HarnessSubcommand,
): HarnessParseState {
  return {
    subcommand,
    root: cwd(),
    file: undefined,
    mode: "simulate",
    json: false,
    profile: undefined,
    warmupSampleCount: 3,
    measuredSampleCount: 10,
    output: undefined,
    rootProvided: false,
    modeProvided: false,
    profileProvided: false,
    warmupProvided: false,
    samplesProvided: false,
  };
}
