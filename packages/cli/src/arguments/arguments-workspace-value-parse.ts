import type { WorkspaceFlagParseState } from "./arguments-workspace-flags-contracts.js";
import { applyWorkspaceConstraintFlag } from "./arguments-workspace-constraint-parse.js";
import { applyWorkspaceIdentityFlag } from "./arguments-workspace-identity-parse.js";

const workspaceValueFlags = new Set([
  "--root",
  "--idea",
  "--session-id",
  "--workshop-id",
  "--inception-session-id",
  "--json-input",
  "--effort",
  "--turn-index",
  "--model-profile",
  "--tier",
  "--left-tier",
  "--right-tier",
  "--approver",
]);

function readWorkspaceFlagValue(
  args: readonly string[],
  index: number,
  token: string,
  usage: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`${usage}\nmissing value for ${token}`);
  }
  return value;
}

export function consumeWorkspaceValueFlag(
  state: WorkspaceFlagParseState,
  args: readonly string[],
  index: number,
  token: string,
  usage: string,
): void {
  if (!workspaceValueFlags.has(token)) {
    throw new Error(`${usage}\nunknown option: ${token}`);
  }
  const value = readWorkspaceFlagValue(args, index, token, usage);
  if (applyWorkspaceIdentityFlag(state, token, value, usage)) return;
  if (applyWorkspaceConstraintFlag(state, token, value, usage)) return;
  throw new Error(`${usage}\nunknown option: ${token}`);
}
