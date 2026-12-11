import {
  approveFoundationBlueprint,
  compareFoundationBlueprintTiers,
  proposeFoundationBlueprints,
  revokeFoundationBlueprintApproval,
} from "@intentloom/application";
import type { FoundationBlueprintTier } from "@intentloom/protocol";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type FoundationBlueprintCommand =
  | "blueprint-propose"
  | "blueprint-compare"
  | "blueprint-approve"
  | "blueprint-revoke";

export function runFoundationBlueprintCommand(
  command: FoundationBlueprintCommand,
  args: {
    readonly json?: boolean;
    readonly workshopId?: string;
    readonly tier?: FoundationBlueprintTier;
    readonly leftTier?: FoundationBlueprintTier;
    readonly rightTier?: FoundationBlueprintTier;
    readonly approver?: string;
  },
): WorkspaceCommandResult {
  const { workshopId, tier, leftTier, rightTier } = args;
  const json = args.json ?? false;
  if (!workshopId)
    return errorResult(`Error: workshopId is required for '${command}'`);

  try {
    switch (command) {
      case "blueprint-propose":
        return jsonResult(
          proposeFoundationBlueprints(workshopId),
          json,
          `Blueprint proposal for ${workshopId}`,
        );
      case "blueprint-compare":
        if (!leftTier || !rightTier) {
          return errorResult(
            "Error: leftTier and rightTier are required for blueprint-compare",
          );
        }
        return jsonResult(
          compareFoundationBlueprintTiers(workshopId, leftTier, rightTier),
          json,
          `Blueprint compare for ${workshopId}`,
        );
      case "blueprint-approve":
        if (!tier)
          return errorResult("Error: tier is required for blueprint-approve");
        return jsonResult(
          approveFoundationBlueprint(workshopId, tier, args.approver),
          json,
          `Blueprint approval for ${workshopId}`,
        );
      case "blueprint-revoke":
        return jsonResult(
          revokeFoundationBlueprintApproval(workshopId),
          json,
          `Blueprint approval revoked for ${workshopId}`,
        );
    }
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}
