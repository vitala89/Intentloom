import type {
  WorkspaceEffort,
  WorkspaceFlagParseState,
} from "./arguments-workspace-flags-contracts.js";
import { parseBlueprintTierFlag } from "./arguments-workspace-tier-parse.js";

function parseWorkspaceEffort(value: string, usage: string): WorkspaceEffort {
  if (value !== "low" && value !== "medium" && value !== "high") {
    throw new Error(`${usage}\n--effort must be low, medium, or high`);
  }
  return value;
}

function parseWorkspaceTurnIndex(value: string, usage: string): number {
  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed) || parsed < 0) {
    throw new Error(`${usage}\n--turn-index must be a non-negative integer`);
  }
  return parsed;
}

function applyWorkspaceEffortFlag(
  state: WorkspaceFlagParseState,
  value: string,
  usage: string,
): void {
  if (state.effort !== undefined) {
    throw new Error(`${usage}\n--effort specified more than once`);
  }
  state.effort = parseWorkspaceEffort(value, usage);
}

function applyWorkspaceTurnIndexFlag(
  state: WorkspaceFlagParseState,
  value: string,
  usage: string,
): void {
  if (state.turnIndex !== undefined) {
    throw new Error(`${usage}\n--turn-index specified more than once`);
  }
  state.turnIndex = parseWorkspaceTurnIndex(value, usage);
}

function applyWorkspaceTierFlag(
  state: WorkspaceFlagParseState,
  token: "--tier" | "--left-tier" | "--right-tier",
  value: string,
  usage: string,
): void {
  const key =
    token === "--tier"
      ? "tier"
      : token === "--left-tier"
        ? "leftTier"
        : "rightTier";
  if (state[key] !== undefined) {
    throw new Error(`${usage}\n${token} specified more than once`);
  }
  state[key] = parseBlueprintTierFlag(value, token, usage);
}

export function applyWorkspaceConstraintFlag(
  state: WorkspaceFlagParseState,
  token: string,
  value: string,
  usage: string,
): boolean {
  if (token === "--effort") {
    applyWorkspaceEffortFlag(state, value, usage);
    return true;
  }
  if (token === "--turn-index") {
    applyWorkspaceTurnIndexFlag(state, value, usage);
    return true;
  }
  if (
    token === "--tier" ||
    token === "--left-tier" ||
    token === "--right-tier"
  ) {
    applyWorkspaceTierFlag(state, token, value, usage);
    return true;
  }
  return false;
}
