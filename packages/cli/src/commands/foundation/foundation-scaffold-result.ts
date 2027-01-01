import type {
  ParsedScaffoldFlags,
  ScaffoldParseState,
} from "./foundation-scaffold-parse-contracts.js";

export function assembleParsedScaffoldFlags(
  state: ScaffoldParseState,
): ParsedScaffoldFlags {
  return {
    json: state.json,
    ...(state.workshopId !== undefined ? { workshopId: state.workshopId } : {}),
    ...(state.root !== undefined ? { root: state.root } : {}),
    ...(state.planId !== undefined ? { planId: state.planId } : {}),
    ...(state.existingPaths !== undefined
      ? { existingPaths: state.existingPaths }
      : {}),
    ...(state.grantedCapabilities !== undefined
      ? { grantedCapabilities: state.grantedCapabilities }
      : {}),
  };
}
