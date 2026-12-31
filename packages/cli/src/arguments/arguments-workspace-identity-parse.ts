import type { WorkspaceFlagParseState } from "./arguments-workspace-flags-contracts.js";

const identityFlagKeys = {
  "--root": "root",
  "--idea": "idea",
  "--session-id": "sessionId",
  "--workshop-id": "workshopId",
  "--inception-session-id": "inceptionSessionId",
  "--json-input": "jsonInput",
  "--model-profile": "modelProfile",
  "--approver": "approver",
} as const;

type IdentityFlag = keyof typeof identityFlagKeys;

function isIdentityFlag(token: string): token is IdentityFlag {
  return token in identityFlagKeys;
}

export function applyWorkspaceIdentityFlag(
  state: WorkspaceFlagParseState,
  token: string,
  value: string,
  usage: string,
): boolean {
  if (!isIdentityFlag(token)) return false;
  const key = identityFlagKeys[token];
  if (state[key] !== undefined) {
    throw new Error(`${usage}\n${token} specified more than once`);
  }
  state[key] = value;
  return true;
}
