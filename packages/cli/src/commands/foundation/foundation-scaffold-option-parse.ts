import {
  foundationScaffoldUsage,
  type ScaffoldParseState,
} from "./foundation-scaffold-parse-contracts.js";
import { parseScaffoldList } from "./foundation-scaffold-list-parse.js";

function scaffoldFlagError(detail: string): Error {
  return new Error(`${foundationScaffoldUsage}\n${detail}`);
}

export function applyScaffoldJsonFlag(
  state: ScaffoldParseState,
  token: string,
): boolean {
  if (token !== "--json") return false;
  if (state.json) {
    throw scaffoldFlagError("--json specified more than once");
  }
  state.json = true;
  return true;
}

function readScaffoldFlagValue(
  args: readonly string[],
  index: number,
  token: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw scaffoldFlagError(`missing value for ${token}`);
  }
  return value;
}

function applyScaffoldStringFlag(
  current: string | undefined,
  token: string,
  value: string,
): string {
  if (current !== undefined) {
    throw scaffoldFlagError(`${token} specified more than once`);
  }
  return value;
}

function applyScaffoldListFlag(
  current: readonly string[] | undefined,
  token: string,
  value: string,
): readonly string[] {
  if (current !== undefined) {
    throw scaffoldFlagError(`${token} specified more than once`);
  }
  return parseScaffoldList(value);
}

const scaffoldValueFlags = new Set([
  "--workshop-id",
  "--root",
  "--plan-id",
  "--existing-paths",
  "--granted-capabilities",
]);

export function consumeScaffoldValueFlag(
  state: ScaffoldParseState,
  args: readonly string[],
  index: number,
  token: string,
): void {
  if (!scaffoldValueFlags.has(token)) {
    throw scaffoldFlagError(`unexpected argument: ${token}`);
  }
  const value = readScaffoldFlagValue(args, index, token);
  if (token === "--workshop-id") {
    state.workshopId = applyScaffoldStringFlag(state.workshopId, token, value);
    return;
  }
  if (token === "--root") {
    state.root = applyScaffoldStringFlag(state.root, token, value);
    return;
  }
  if (token === "--plan-id") {
    state.planId = applyScaffoldStringFlag(state.planId, token, value);
    return;
  }
  if (token === "--existing-paths") {
    state.existingPaths = applyScaffoldListFlag(
      state.existingPaths,
      token,
      value,
    );
    return;
  }
  if (token === "--granted-capabilities") {
    state.grantedCapabilities = applyScaffoldListFlag(
      state.grantedCapabilities,
      token,
      value,
    );
    return;
  }
  throw scaffoldFlagError(`unexpected argument: ${token}`);
}
