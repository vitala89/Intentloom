import type { SpecializedPacksCliCommand } from "./specialized-packs-catalog-command.js";
import type { SpecializedPacksExternalCliCommand } from "./specialized-packs-external-pack-command.js";
import {
  createSpecializedPacksParseState,
  type ParsedSpecializedPacksFlags,
} from "./specialized-packs-parse-contracts.js";
import { assembleParsedSpecializedPacksFlags } from "./specialized-packs-result.js";
import { scanSpecializedPacksFlags } from "./specialized-packs-scan.js";

export {
  specializedPacksExternalUsage,
  specializedPacksUsage,
} from "./specialized-packs-parse-contracts.js";

const firstPartySubcommands = [
  "list",
  "detect",
  "explain",
  "compatibility",
  "checks",
] as const satisfies readonly SpecializedPacksCliCommand[];

const externalSubcommands = [
  "preview",
  "activate",
] as const satisfies readonly SpecializedPacksExternalCliCommand[];

export function isFirstPartySubcommand(
  value: string | undefined,
): value is SpecializedPacksCliCommand {
  return (
    value !== undefined &&
    (firstPartySubcommands as readonly string[]).includes(value)
  );
}

export function isExternalSubcommand(
  value: string | undefined,
): value is SpecializedPacksExternalCliCommand {
  return (
    value !== undefined &&
    (externalSubcommands as readonly string[]).includes(value)
  );
}

export function parseSpecializedPacksFlags(
  args: readonly string[],
  usage: string,
): ParsedSpecializedPacksFlags {
  const state = createSpecializedPacksParseState(usage);
  scanSpecializedPacksFlags(state, args);
  return assembleParsedSpecializedPacksFlags(state);
}
