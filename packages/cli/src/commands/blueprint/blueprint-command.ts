import { emitCliResult } from "../../engineering-workspace/engineering-workspace-output.js";
import {
  blueprintUsage,
  isBlueprintSubcommand,
  parseBlueprintFlags,
  type BlueprintSubcommand,
} from "./blueprint-parse.js";
import { runFoundationBlueprintCommand } from "../../foundation/foundation-blueprint-operation.js";
import type {
  WorkspaceCliExitCode,
  WorkspaceCliIo,
} from "../../engineering-workspace/engineering-workspace-contracts.js";

function foundationBlueprintCommand(
  subcommand: BlueprintSubcommand,
):
  | "blueprint-propose"
  | "blueprint-compare"
  | "blueprint-approve"
  | "blueprint-revoke" {
  switch (subcommand) {
    case "propose":
      return "blueprint-propose";
    case "compare":
      return "blueprint-compare";
    case "approve":
      return "blueprint-approve";
    case "revoke":
      return "blueprint-revoke";
  }
}

export async function runBlueprintCommand(
  args: readonly string[],
  io: WorkspaceCliIo,
): Promise<WorkspaceCliExitCode> {
  const subcommand = args[1];
  if (!isBlueprintSubcommand(subcommand)) {
    io.stderr(blueprintUsage);
    return 2;
  }

  try {
    const flags = parseBlueprintFlags(args.slice(2));
    const result = runFoundationBlueprintCommand(
      foundationBlueprintCommand(subcommand),
      {
        json: flags.json,
        ...(flags.workshopId !== undefined
          ? { workshopId: flags.workshopId }
          : {}),
        ...(flags.tier !== undefined ? { tier: flags.tier } : {}),
        ...(flags.leftTier !== undefined ? { leftTier: flags.leftTier } : {}),
        ...(flags.rightTier !== undefined
          ? { rightTier: flags.rightTier }
          : {}),
        ...(flags.approver !== undefined ? { approver: flags.approver } : {}),
      },
    );
    return emitCliResult(result, io);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    io.stderr(
      message.includes("Usage:") ? message : `${blueprintUsage}\n${message}`,
    );
    return 2;
  }
}
