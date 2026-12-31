import type { WorkspaceBlueprintTier } from "./arguments-workspace-flags-contracts.js";

export function parseBlueprintTierFlag(
  value: string,
  flag: string,
  usage: string,
): WorkspaceBlueprintTier {
  if (
    value !== "minimal" &&
    value !== "recommended" &&
    value !== "extensible"
  ) {
    throw new Error(
      `${usage}\n${flag} must be minimal, recommended, or extensible`,
    );
  }
  return value;
}
