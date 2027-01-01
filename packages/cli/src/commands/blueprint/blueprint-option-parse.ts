import {
  blueprintFlagError,
  type BlueprintParseState,
} from "./blueprint-parse-contracts.js";
import { parseBlueprintTier } from "./blueprint-tier-parse.js";

export function applyBlueprintJsonFlag(
  state: BlueprintParseState,
  token: string,
): boolean {
  if (token !== "--json") return false;
  if (state.json) {
    throw blueprintFlagError("--json specified more than once");
  }
  state.json = true;
  return true;
}

function readBlueprintFlagValue(
  args: readonly string[],
  index: number,
  token: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw blueprintFlagError(`missing value for ${token}`);
  }
  return value;
}

function applyBlueprintStringFlag(
  current: string | undefined,
  token: string,
  value: string,
): string {
  if (current !== undefined) {
    throw blueprintFlagError(`${token} specified more than once`);
  }
  return value;
}

const blueprintValueFlags = new Set([
  "--workshop-id",
  "--tier",
  "--left-tier",
  "--right-tier",
  "--approver",
]);

export function consumeBlueprintValueFlag(
  state: BlueprintParseState,
  args: readonly string[],
  index: number,
  token: string,
): boolean {
  if (!blueprintValueFlags.has(token)) return false;
  const value = readBlueprintFlagValue(args, index, token);
  if (token === "--workshop-id") {
    state.workshopId = applyBlueprintStringFlag(state.workshopId, token, value);
    return true;
  }
  if (token === "--tier") {
    applyBlueprintStringFlag(state.tier, token, value);
    state.tier = parseBlueprintTier(value, token);
    return true;
  }
  if (token === "--left-tier") {
    applyBlueprintStringFlag(state.leftTier, token, value);
    state.leftTier = parseBlueprintTier(value, token);
    return true;
  }
  if (token === "--right-tier") {
    applyBlueprintStringFlag(state.rightTier, token, value);
    state.rightTier = parseBlueprintTier(value, token);
    return true;
  }
  state.approver = applyBlueprintStringFlag(state.approver, token, value);
  return true;
}
