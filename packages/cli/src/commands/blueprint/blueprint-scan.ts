import {
  blueprintFlagError,
  type BlueprintParseState,
} from "./blueprint-parse-contracts.js";
import {
  applyBlueprintJsonFlag,
  consumeBlueprintValueFlag,
} from "./blueprint-option-parse.js";

export function scanBlueprintFlags(
  state: BlueprintParseState,
  args: readonly string[],
): void {
  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === undefined) {
      continue;
    }
    if (applyBlueprintJsonFlag(state, token)) {
      continue;
    }
    if (consumeBlueprintValueFlag(state, args, index, token)) {
      index += 1;
      continue;
    }
    if (token.startsWith("--")) {
      throw blueprintFlagError(`unknown option: ${token}`);
    }
    state.positional.push(token);
  }
}
