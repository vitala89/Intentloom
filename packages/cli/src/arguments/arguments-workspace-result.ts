import type {
  ParsedWorkspaceFlags,
  WorkspaceFlagParseState,
} from "./arguments-workspace-flags-contracts.js";

function optionalWorkspaceIdentityFlags(
  state: WorkspaceFlagParseState,
): Partial<ParsedWorkspaceFlags> {
  return {
    ...(state.root !== undefined ? { root: state.root } : {}),
    ...(state.idea !== undefined ? { idea: state.idea } : {}),
    ...(state.sessionId !== undefined ? { sessionId: state.sessionId } : {}),
    ...(state.workshopId !== undefined ? { workshopId: state.workshopId } : {}),
    ...(state.inceptionSessionId !== undefined
      ? { inceptionSessionId: state.inceptionSessionId }
      : {}),
    ...(state.jsonInput !== undefined ? { jsonInput: state.jsonInput } : {}),
  };
}

function optionalWorkspaceConstraintFlags(
  state: WorkspaceFlagParseState,
): Partial<ParsedWorkspaceFlags> {
  return {
    ...(state.effort !== undefined ? { effort: state.effort } : {}),
    ...(state.turnIndex !== undefined ? { turnIndex: state.turnIndex } : {}),
    ...(state.modelProfile !== undefined
      ? { modelProfile: state.modelProfile }
      : {}),
    ...(state.tier !== undefined ? { tier: state.tier } : {}),
    ...(state.leftTier !== undefined ? { leftTier: state.leftTier } : {}),
    ...(state.rightTier !== undefined ? { rightTier: state.rightTier } : {}),
    ...(state.approver !== undefined ? { approver: state.approver } : {}),
  };
}

export function assembleParsedWorkspaceFlags(
  state: WorkspaceFlagParseState,
): ParsedWorkspaceFlags {
  return {
    json: state.json,
    pendingOnly: state.pendingOnly,
    ...optionalWorkspaceIdentityFlags(state),
    ...optionalWorkspaceConstraintFlags(state),
  };
}
