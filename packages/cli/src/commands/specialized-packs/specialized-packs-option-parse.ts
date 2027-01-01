import {
  specializedPacksFlagError,
  type SpecializedPacksParseState,
} from "./specialized-packs-parse-contracts.js";
import { parseSpecializedPacksList } from "./specialized-packs-list-parse.js";

export function applySpecializedPacksJsonFlag(
  state: SpecializedPacksParseState,
  token: string,
): boolean {
  if (token !== "--json") return false;
  if (state.json) {
    throw specializedPacksFlagError(
      state.usage,
      "--json specified more than once",
    );
  }
  state.json = true;
  return true;
}

function readSpecializedPacksFlagValue(
  args: readonly string[],
  index: number,
  token: string,
  usage: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw specializedPacksFlagError(usage, `missing value for ${token}`);
  }
  return value;
}

const specializedPacksStringFlags = {
  "--root": "root",
  "--pack-id": "packId",
  "--manifest-file": "manifestFile",
  "--manifest-json": "manifestJson",
  "--source-json": "sourceJson",
  "--approval-file": "approvalFile",
  "--approval-json": "approvalJson",
  "--declared-publisher": "declaredPublisher",
  "--declared-license": "declaredLicense",
} as const;

function isSpecializedPacksStringFlag(
  token: string,
): token is keyof typeof specializedPacksStringFlags {
  return Object.hasOwn(specializedPacksStringFlags, token);
}

function applySpecializedPacksStringFlag(
  state: SpecializedPacksParseState,
  token: string,
  value: string,
): void {
  if (!isSpecializedPacksStringFlag(token)) return;
  state[specializedPacksStringFlags[token]] = value;
}

export function consumeSpecializedPacksValueFlag(
  state: SpecializedPacksParseState,
  args: readonly string[],
  index: number,
  token: string,
): void {
  if (token !== "--pack-ids" && !isSpecializedPacksStringFlag(token)) {
    throw specializedPacksFlagError(state.usage, `unknown argument: ${token}`);
  }
  const value = readSpecializedPacksFlagValue(args, index, token, state.usage);
  if (token === "--pack-ids") {
    state.packIds = parseSpecializedPacksList(value);
    return;
  }
  applySpecializedPacksStringFlag(state, token, value);
}
