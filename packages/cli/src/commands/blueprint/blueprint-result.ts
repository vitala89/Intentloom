import type {
  BlueprintParseState,
  ParsedBlueprintFlags,
} from "./blueprint-parse-contracts.js";

export function assembleParsedBlueprintFlags(
  state: BlueprintParseState,
): ParsedBlueprintFlags {
  return {
    json: state.json,
    ...(state.workshopId !== undefined ? { workshopId: state.workshopId } : {}),
    ...(state.tier !== undefined ? { tier: state.tier } : {}),
    ...(state.leftTier !== undefined ? { leftTier: state.leftTier } : {}),
    ...(state.rightTier !== undefined ? { rightTier: state.rightTier } : {}),
    ...(state.approver !== undefined ? { approver: state.approver } : {}),
  };
}
