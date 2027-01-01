export const blueprintSubcommands = [
  "propose",
  "compare",
  "approve",
  "revoke",
] as const;

export type BlueprintSubcommand = (typeof blueprintSubcommands)[number];

export type BlueprintTier = "minimal" | "recommended" | "extensible";

export interface ParsedBlueprintFlags {
  readonly json: boolean;
  readonly workshopId?: string;
  readonly tier?: BlueprintTier;
  readonly leftTier?: BlueprintTier;
  readonly rightTier?: BlueprintTier;
  readonly approver?: string;
}

export const blueprintUsage =
  "Usage: intentloom blueprint <propose|compare|approve|revoke> " +
  "[--workshop-id ID] [--tier minimal|recommended|extensible] " +
  "[--left-tier TIER] [--right-tier TIER] [--approver NAME] [--json] " +
  "(compare also accepts positional tiers: compare minimal recommended ...)";

export interface BlueprintParseState {
  json: boolean;
  workshopId: string | undefined;
  tier: BlueprintTier | undefined;
  leftTier: BlueprintTier | undefined;
  rightTier: BlueprintTier | undefined;
  approver: string | undefined;
  positional: string[];
}

export function createBlueprintParseState(): BlueprintParseState {
  return {
    json: false,
    workshopId: undefined,
    tier: undefined,
    leftTier: undefined,
    rightTier: undefined,
    approver: undefined,
    positional: [],
  };
}

export function blueprintFlagError(detail: string): Error {
  return new Error(`${blueprintUsage}\n${detail}`);
}
