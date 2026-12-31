import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import {
  CliUsageError,
  createCliArtifactValidator,
} from "../../project/project-metadata.js";
import { runSessionCloseCommand } from "./session-close-command.js";
import type {
  SessionCliDependencies,
  SessionCliExitCode,
  SessionCliIo,
  SessionCommandContext,
} from "./session-contracts.js";
import { runSessionDeleteCommand } from "./session-delete-command.js";
import { runSessionExportCommand } from "./session-export-command.js";
import { runSessionGetCommand } from "./session-get-command.js";
import { runSessionListCommand } from "./session-list-command.js";
import { parseSessionArguments } from "./session-parse.js";
import { runSessionStartCommand } from "./session-start-command.js";

export type { SessionCliDependencies, SessionCliExitCode, SessionCliIo };

export async function runSessionCommand(
  args: readonly string[],
  dependencies: SessionCliDependencies,
  io: SessionCliIo,
): Promise<SessionCliExitCode> {
  const parsed = parseSessionArguments(args);
  await createCliArtifactValidator(dependencies.catalogRoot);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const sessionId =
    parsed.values.get("--id") ??
    (args[2] && !args[2].startsWith("--") ? args[2] : undefined);
  const context: SessionCommandContext = {
    values: parsed.values,
    root,
    sessionId,
    activeTask: parsed.values.get("--task") ?? "unspecified-task",
    projectId: parsed.values.get("--project-id") ?? "project-local",
    json: parsed.flags.has("--json"),
    fileSystem,
    io,
  };

  if (parsed.subcommand === "start") return runSessionStartCommand(context);
  if (parsed.subcommand === "close") return runSessionCloseCommand(context);
  if (parsed.subcommand === "list") return runSessionListCommand(context);
  if (parsed.subcommand === "get") return runSessionGetCommand(context);
  if (parsed.subcommand === "delete") return runSessionDeleteCommand(context);
  if (parsed.subcommand === "export") return runSessionExportCommand(context);
  throw new CliUsageError(
    "session requires start, close, list, get, delete, or export subcommand",
  );
}
