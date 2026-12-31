import type { WorkspaceFlagParseState } from "./arguments-workspace-flags-contracts.js";

export function applyWorkspaceBooleanFlag(
  state: WorkspaceFlagParseState,
  token: string,
  usage: string,
): boolean {
  if (token === "--json") {
    if (state.json)
      throw new Error(`${usage}\n--json specified more than once`);
    state.json = true;
    return true;
  }
  if (token === "--pending-only") {
    if (state.pendingOnly) {
      throw new Error(`${usage}\n--pending-only specified more than once`);
    }
    state.pendingOnly = true;
    return true;
  }
  return false;
}
