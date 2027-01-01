import type { BlueprintParseState } from "./blueprint-parse-contracts.js";
import { parseBlueprintTier } from "./blueprint-tier-parse.js";

export function resolveBlueprintPositionalTiers(
  state: BlueprintParseState,
): void {
  if (
    state.leftTier === undefined &&
    state.rightTier === undefined &&
    state.positional.length >= 2
  ) {
    state.leftTier = parseBlueprintTier(state.positional[0]!, "--left-tier");
    state.rightTier = parseBlueprintTier(state.positional[1]!, "--right-tier");
  }
}
