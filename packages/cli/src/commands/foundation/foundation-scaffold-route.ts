import {
  foundationScaffoldUsage,
  isFoundationScaffoldSubcommand,
  parseScaffoldFlags,
} from "./foundation-scaffold-parse.js";
import { runFoundationScaffoldCliCommand } from "../../foundation/foundation-scaffold-command.js";
import type {
  WorkspaceCliExitCode,
  WorkspaceCliIo,
} from "../../engineering-workspace/engineering-workspace-contracts.js";

export async function runFoundationScaffoldCommand(
  args: readonly string[],
  io: WorkspaceCliIo,
): Promise<WorkspaceCliExitCode> {
  const subcommand = args[1];
  if (!isFoundationScaffoldSubcommand(subcommand)) {
    io.stderr(foundationScaffoldUsage);
    return 2;
  }

  try {
    const flags = parseScaffoldFlags(args.slice(2));
    const result = await runFoundationScaffoldCliCommand(subcommand, {
      json: flags.json,
      ...(flags.workshopId !== undefined
        ? { workshopId: flags.workshopId }
        : {}),
      ...(flags.root !== undefined ? { root: flags.root } : {}),
      ...(flags.planId !== undefined ? { planId: flags.planId } : {}),
      ...(flags.existingPaths !== undefined
        ? { existingPaths: flags.existingPaths }
        : {}),
      ...(flags.grantedCapabilities !== undefined
        ? { grantedCapabilities: flags.grantedCapabilities }
        : {}),
    });
    if (result.stdout.length > 0) io.stdout(result.stdout);
    if (result.stderr.length > 0) io.stderr(result.stderr);
    return result.exitCode === 0 ? 0 : 2;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    io.stderr(
      message.includes("Usage:")
        ? message
        : `${foundationScaffoldUsage}\n${message}`,
    );
    return 2;
  }
}
