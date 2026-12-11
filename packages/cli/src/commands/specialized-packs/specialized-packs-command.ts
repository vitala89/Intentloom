import {
  specializedPacksUsage,
  specializedPacksExternalUsage,
  isFirstPartySubcommand,
  isExternalSubcommand,
  parseSpecializedPacksFlags,
} from "./specialized-packs-parse.js";
import { runSpecializedPacksCliCommand } from "./specialized-packs-catalog-command.js";
import { runSpecializedPacksExternalCliCommand } from "./specialized-packs-external-pack-command.js";

export type SpecializedPacksCliExitCode = CliExitCode;

import type { CliExitCode, CliIo } from "../../dispatch/dispatch-contracts.js";

export async function runSpecializedPacksCommand(
  args: readonly string[],
  io: CliIo,
): Promise<CliExitCode> {
  const subcommand = args[0];
  if (subcommand === "external") {
    const externalCommand = args[1];
    if (!isExternalSubcommand(externalCommand)) {
      io.stderr(specializedPacksExternalUsage);
      return 2;
    }
    const flags = parseSpecializedPacksFlags(
      args.slice(2),
      specializedPacksExternalUsage,
    );
    const result = await runSpecializedPacksExternalCliCommand(
      externalCommand,
      flags,
    );
    if (result.stdout) io.stdout(result.stdout);
    if (result.stderr) io.stderr(result.stderr);
    return result.exitCode === 0 ? 0 : 2;
  }

  if (!isFirstPartySubcommand(subcommand)) {
    io.stderr(`${specializedPacksUsage}\n${specializedPacksExternalUsage}`);
    return 2;
  }

  const flags = parseSpecializedPacksFlags(
    args.slice(1),
    specializedPacksUsage,
  );
  const result = await runSpecializedPacksCliCommand(subcommand, flags);
  if (result.stdout) io.stdout(result.stdout);
  if (result.stderr) io.stderr(result.stderr);
  return result.exitCode === 0 ? 0 : 2;
}
