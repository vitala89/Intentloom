import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { createCliArtifactValidator } from "../../project/project-metadata.js";
import type {
  NeutronCliDependencies,
  NeutronCliExitCode,
  NeutronCliIo,
  NeutronCommandContext,
} from "./neutron-contracts.js";
import { parseNeutronArguments } from "./neutron-parse.js";
import { runNeutronSubagentGetCommand } from "./neutron-subagent-get-command.js";
import { runNeutronSubagentListCommand } from "./neutron-subagent-list-command.js";
import { runNeutronSubagentSpawnCommand } from "./neutron-subagent-spawn-command.js";
import { runNeutronSyncCommand } from "./neutron-sync-command.js";

export type { NeutronCliDependencies, NeutronCliExitCode, NeutronCliIo };

export async function runNeutronCommand(
  args: readonly string[],
  dependencies: NeutronCliDependencies,
  io: NeutronCliIo,
): Promise<NeutronCliExitCode> {
  const parsed = parseNeutronArguments(args);
  await createCliArtifactValidator(dependencies.catalogRoot);
  const context: NeutronCommandContext = {
    values: parsed.values,
    root: parsed.values.get("--root") ?? cwd(),
    json: parsed.flags.has("--json"),
    fileSystem: dependencies.fileSystem ?? nodeFileSystem,
    io,
  };

  if (parsed.section === "sync") return runNeutronSyncCommand(context);
  if (parsed.section === "subagent") {
    if (parsed.nestedAction === "spawn")
      return runNeutronSubagentSpawnCommand(context);
    if (parsed.nestedAction === "get")
      return runNeutronSubagentGetCommand(context);
    if (parsed.nestedAction === "list")
      return runNeutronSubagentListCommand(context);
    throw new Error("task identifier is required");
  }

  return 2;
}
