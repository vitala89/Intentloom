import {
  discoverFoundationAdaptiveQuestions,
  runFoundationDiscoveryTurn,
} from "@intentloom/application";
import type { FoundationDiscoveryEffort } from "@intentloom/protocol";
import {
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type FoundationDiscoveryCommand = "discover-questions" | "discover-turn";

export async function runFoundationDiscoveryCommand(
  command: FoundationDiscoveryCommand,
  workshopId: string,
  args: {
    readonly json?: boolean;
    readonly effort?: FoundationDiscoveryEffort;
    readonly turnIndex?: number;
    readonly modelProfile?: string;
  },
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  if (command === "discover-questions") {
    return jsonResult(
      discoverFoundationAdaptiveQuestions(
        workshopId,
        args.effort !== undefined ? { effort: args.effort } : undefined,
      ),
      json,
      `Discovery questions for ${workshopId}`,
    );
  }

  return jsonResult(
    await runFoundationDiscoveryTurn(workshopId, {
      ...(args.effort !== undefined ? { effort: args.effort } : {}),
      ...(args.turnIndex !== undefined ? { turnIndex: args.turnIndex } : {}),
      ...(args.modelProfile !== undefined
        ? { modelProfile: args.modelProfile }
        : {}),
    }),
    json,
    `Discovery turn for ${workshopId}`,
  );
}
