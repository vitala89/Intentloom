import {
  createHarnessParseState,
  parseHarnessSubcommand,
  type HarnessArguments,
} from "./harness-parse-contracts.js";
import { assembleHarnessArguments } from "./harness-result.js";
import { scanHarnessArguments } from "./harness-scan.js";

export function parseHarnessArguments(
  args: readonly string[],
): HarnessArguments {
  const state = createHarnessParseState(parseHarnessSubcommand(args[1]));
  scanHarnessArguments(state, args);
  return assembleHarnessArguments(state);
}
