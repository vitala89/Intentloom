import {
  blueprintSubcommands,
  blueprintUsage,
  createBlueprintParseState,
  type BlueprintSubcommand,
  type ParsedBlueprintFlags,
} from "./blueprint-parse-contracts.js";
import { resolveBlueprintPositionalTiers } from "./blueprint-positional-parse.js";
import { assembleParsedBlueprintFlags } from "./blueprint-result.js";
import { scanBlueprintFlags } from "./blueprint-scan.js";

export { blueprintUsage };
export type { BlueprintSubcommand };

export function isBlueprintSubcommand(
  value: string | undefined,
): value is BlueprintSubcommand {
  return (
    value !== undefined &&
    (blueprintSubcommands as readonly string[]).includes(value)
  );
}

export function parseBlueprintFlags(
  args: readonly string[],
): ParsedBlueprintFlags {
  const state = createBlueprintParseState();
  scanBlueprintFlags(state, args);
  resolveBlueprintPositionalTiers(state);
  return assembleParsedBlueprintFlags(state);
}
