import {
  blueprintFlagError,
  type BlueprintTier,
} from "./blueprint-parse-contracts.js";

export function parseBlueprintTier(value: string, flag: string): BlueprintTier {
  if (
    value !== "minimal" &&
    value !== "recommended" &&
    value !== "extensible"
  ) {
    throw blueprintFlagError(
      `${flag} must be minimal, recommended, or extensible`,
    );
  }
  return value;
}
