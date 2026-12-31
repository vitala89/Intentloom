import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import { createCliArtifactValidator } from "../../project/project-metadata.js";
import { runWorkspaceAppendCommand } from "./workspace-append-command.js";
import { runWorkspaceApplyCommand } from "./workspace-apply-command.js";
import type {
  WorkspaceCliDependencies,
  WorkspaceCliExitCode,
  WorkspaceCliIo,
  WorkspaceCommandContext,
} from "./workspace-contracts.js";
import { runWorkspaceGetCommand } from "./workspace-get-command.js";
import { runWorkspaceListCommand } from "./workspace-list-command.js";
import { parseWorkspaceArguments } from "./workspace-parse.js";
import { runWorkspacePromoteCommand } from "./workspace-promote-command.js";
import { runWorkspaceReviewCommand } from "./workspace-review-command.js";
import { runWorkspaceStartCommand } from "./workspace-start-command.js";

export type { WorkspaceCliDependencies, WorkspaceCliExitCode, WorkspaceCliIo };

export async function runWorkspaceCommand(
  args: readonly string[],
  dependencies: WorkspaceCliDependencies,
  io: WorkspaceCliIo,
): Promise<WorkspaceCliExitCode> {
  const parsed = parseWorkspaceArguments(args);
  await createCliArtifactValidator(dependencies.catalogRoot);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const json = parsed.flags.has("--json");
  const projectId = parsed.values.get("--project-id") ?? "project-local";
  const context: WorkspaceCommandContext = {
    flags: parsed.flags,
    values: parsed.values,
    root,
    projectId,
    json,
    fileSystem,
    io,
  };

  if (parsed.subcommand === "start") return runWorkspaceStartCommand(context);
  if (parsed.subcommand === "get") return runWorkspaceGetCommand(context);
  if (parsed.subcommand === "append") return runWorkspaceAppendCommand(context);
  if (parsed.subcommand === "list") return runWorkspaceListCommand(context);
  if (parsed.subcommand === "promote")
    return runWorkspacePromoteCommand(context);
  if (parsed.subcommand === "review") return runWorkspaceReviewCommand(context);
  if (parsed.subcommand === "apply") return runWorkspaceApplyCommand(context);
  return 2;
}
