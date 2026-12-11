import { runFoundationCliCommand } from "../../foundation/foundation-workshop-command.js";
import type { FoundationAnswer } from "@intentloom/protocol";
import {
  parseAnswerJson,
  parseWorkspaceFlags,
} from "../../arguments/arguments-workspace-flags.js";
import type {
  WorkspaceCliExitCode,
  WorkspaceCliIo,
} from "../../engineering-workspace/engineering-workspace-contracts.js";
import {
  emitCliResult,
  handleCommandError,
} from "../../engineering-workspace/engineering-workspace-output.js";
import { foundationUsage, isFoundationSubcommand } from "./foundation-parse.js";
import { isFoundationScaffoldSubcommand } from "./foundation-scaffold-parse.js";
import { runFoundationScaffoldCommand } from "./foundation-scaffold-route.js";

export async function runFoundationCommand(
  args: readonly string[],
  io: WorkspaceCliIo,
): Promise<WorkspaceCliExitCode> {
  const subcommand = args[1];
  if (isFoundationScaffoldSubcommand(subcommand)) {
    return runFoundationScaffoldCommand(args, io);
  }
  if (!isFoundationSubcommand(subcommand)) {
    io.stderr(foundationUsage);
    return 2;
  }

  try {
    const flags = parseWorkspaceFlags(args.slice(2), foundationUsage);
    const answer =
      flags.jsonInput !== undefined
        ? parseAnswerJson<FoundationAnswer>(flags.jsonInput, foundationUsage)
        : undefined;

    const result = await runFoundationCliCommand(subcommand, {
      json: flags.json,
      ...(flags.root !== undefined ? { root: flags.root } : {}),
      ...(flags.idea !== undefined ? { idea: flags.idea } : {}),
      ...(flags.workshopId !== undefined
        ? { workshopId: flags.workshopId }
        : {}),
      ...(flags.inceptionSessionId !== undefined
        ? { inceptionSessionId: flags.inceptionSessionId }
        : {}),
      ...(flags.pendingOnly ? { pendingOnly: true } : {}),
      ...(answer !== undefined ? { answer } : {}),
      ...(flags.effort !== undefined ? { effort: flags.effort } : {}),
      ...(flags.turnIndex !== undefined ? { turnIndex: flags.turnIndex } : {}),
      ...(flags.modelProfile !== undefined
        ? { modelProfile: flags.modelProfile }
        : {}),
      ...(flags.tier !== undefined ? { tier: flags.tier } : {}),
      ...(flags.leftTier !== undefined ? { leftTier: flags.leftTier } : {}),
      ...(flags.rightTier !== undefined ? { rightTier: flags.rightTier } : {}),
      ...(flags.approver !== undefined ? { approver: flags.approver } : {}),
    });

    return emitCliResult(result, io);
  } catch (error) {
    return handleCommandError(error, foundationUsage, io);
  }
}
