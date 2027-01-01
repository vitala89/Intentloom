import type { HarnessParseState } from "./harness-parse-contracts.js";
import {
  applyHarnessJsonFlag,
  consumeHarnessValueFlag,
} from "./harness-option-parse.js";

export function scanHarnessArguments(
  state: HarnessParseState,
  args: readonly string[],
): void {
  for (let index = 2; index < args.length; index += 1) {
    const token = args[index];
    if (token !== undefined && applyHarnessJsonFlag(state, token)) continue;
    consumeHarnessValueFlag(state, args, index, token);
    index += 1;
  }
}
