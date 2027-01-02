import type { SpecializedPacksParseState } from "./specialized-packs-parse-contracts.js";
import {
  applySpecializedPacksJsonFlag,
  consumeSpecializedPacksValueFlag,
} from "./specialized-packs-option-parse.js";

export function scanSpecializedPacksFlags(
  state: SpecializedPacksParseState,
  args: readonly string[],
): void {
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === undefined) continue;
    if (applySpecializedPacksJsonFlag(state, token)) continue;
    consumeSpecializedPacksValueFlag(state, args, index, token);
    index += 1;
  }
}
