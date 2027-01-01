import type {
  HarnessArguments,
  HarnessParseState,
} from "./harness-parse-contracts.js";

function assembleBenchmarkArguments(
  state: HarnessParseState,
): HarnessArguments {
  if (!state.profile)
    throw new Error(
      "harness benchmark requires --profile calibration|local-repeat",
    );
  return {
    subcommand: "benchmark",
    root: state.root,
    file: "",
    mode: state.mode,
    json: state.json,
    profile: state.profile,
    warmupSampleCount: state.warmupSampleCount,
    measuredSampleCount: state.measuredSampleCount,
    ...(state.output !== undefined ? { output: state.output } : {}),
  };
}

function assembleScorecardArguments(
  state: HarnessParseState,
): HarnessArguments {
  if (!state.file)
    throw new Error(`${state.subcommand} requires --file SCORECARD.json`);
  return {
    subcommand: state.subcommand,
    root: state.root,
    file: state.file,
    mode: state.mode,
    json: state.json,
    profile: "local-repeat",
    warmupSampleCount: state.warmupSampleCount,
    measuredSampleCount: state.measuredSampleCount,
  };
}

export function assembleHarnessArguments(
  state: HarnessParseState,
): HarnessArguments {
  if (state.subcommand === "benchmark")
    return assembleBenchmarkArguments(state);
  return assembleScorecardArguments(state);
}
