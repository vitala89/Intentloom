import { runInceptionCliCommand } from "../../inception/inception-session-command.js";
import type { InceptionAnswer } from "@intentloom/protocol";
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
import { inceptionUsage, isInceptionSubcommand } from "./inception-parse.js";

export function runInceptionCommand(
  args: readonly string[],
  io: WorkspaceCliIo,
): WorkspaceCliExitCode {
  const subcommand = args[1];
  if (!isInceptionSubcommand(subcommand)) {
    io.stderr(inceptionUsage);
    return 2;
  }

  try {
    const flags = parseWorkspaceFlags(args.slice(2), inceptionUsage);
    const answer =
      flags.jsonInput !== undefined
        ? parseAnswerJson<InceptionAnswer>(flags.jsonInput, inceptionUsage)
        : undefined;

    return emitCliResult(
      runInceptionCliCommand(subcommand, {
        json: flags.json,
        ...(flags.root !== undefined ? { root: flags.root } : {}),
        ...(flags.idea !== undefined ? { idea: flags.idea } : {}),
        ...(flags.sessionId !== undefined
          ? { sessionId: flags.sessionId }
          : {}),
        ...(flags.pendingOnly ? { pendingOnly: true } : {}),
        ...(answer !== undefined ? { answer } : {}),
      }),
      io,
    );
  } catch (error) {
    return handleCommandError(error, inceptionUsage, io);
  }
}
