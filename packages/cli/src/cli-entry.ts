import { runCli } from "./dispatch/dispatch-command.js";
import type {
  CliDependencies,
  CliExitCode,
  CliIo,
} from "./dispatch/dispatch-contracts.js";
import { runBlueprintCommand } from "./commands/blueprint/blueprint-command.js";
import { runFoundationCommand } from "./commands/foundation/foundation-command.js";
import { runInceptionCommand } from "./commands/inception/inception-command.js";
import { runSpecializedPacksCommand } from "./commands/specialized-packs/specialized-packs-command.js";

export type { CliDependencies, CliExitCode, CliIo };

export async function runCliEntry(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode> {
  if (args[0] === "inception") {
    return runInceptionCommand(args, io);
  }
  if (args[0] === "foundation") {
    return await runFoundationCommand(args, io);
  }
  if (args[0] === "blueprint") {
    return await runBlueprintCommand(args, io);
  }
  if (args[0] === "specialized-packs") {
    return runSpecializedPacksCommand(args.slice(1), io);
  }
  return runCli(args, dependencies, io);
}
