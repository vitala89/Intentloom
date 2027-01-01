import type { ScaffoldParseState } from "./foundation-scaffold-parse-contracts.js";
import {
  applyScaffoldJsonFlag,
  consumeScaffoldValueFlag,
} from "./foundation-scaffold-option-parse.js";

export function scanScaffoldFlags(
  state: ScaffoldParseState,
  args: readonly string[],
): void {
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === undefined) continue;
    if (applyScaffoldJsonFlag(state, token)) continue;
    consumeScaffoldValueFlag(state, args, index, token);
    index += 1;
  }
}
