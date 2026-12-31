import { cwd } from "node:process";
import { nodeFileSystem } from "@intentloom/application";
import {
  CliUsageError,
  createCliArtifactValidator,
} from "../../project/project-metadata.js";
import type {
  MemoryCliDependencies,
  MemoryCliExitCode,
  MemoryCliIo,
  MemoryCommandRuntime,
} from "./memory-contracts.js";
import { runMemoryIndexCommand } from "./memory-index-command.js";
import {
  runMemoryAcceptCommand,
  runMemoryForgetCommand,
  runMemoryListCommand,
  runMemoryProposeCommand,
  runMemoryReviewCommand,
} from "./memory-lifecycle-command.js";
import { parseMemoryArguments } from "./memory-parse.js";
import {
  runMemoryInspectCommand,
  runMemorySummaryCommand,
} from "./memory-procedural-command.js";
import { runMemorySearchOrRenderCommand } from "./memory-query-command.js";
import {
  runMemoryExportCommand,
  runMemoryImportCommand,
} from "./memory-transfer-command.js";

export async function runMemoryCommand(
  args: readonly string[],
  dependencies: MemoryCliDependencies,
  io: MemoryCliIo,
): Promise<MemoryCliExitCode> {
  const parsed = parseMemoryArguments(args);
  await createCliArtifactValidator(dependencies.catalogRoot);
  const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
  const root = parsed.values.get("--root") ?? cwd();
  const runtime: MemoryCommandRuntime = {
    args,
    parsed,
    root,
    fileSystem,
    io,
  };
  const procedural = routeProceduralMemoryCommand(runtime);
  if (procedural !== undefined) return await procedural;
  const lifecycle = routeLifecycleMemoryCommand(runtime);
  if (lifecycle !== undefined) return await lifecycle;
  return await routeScopedMemoryCommand(runtime);
}

function routeProceduralMemoryCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> | undefined {
  if (runtime.parsed.subcommand === "summary")
    return runMemorySummaryCommand(runtime);
  if (runtime.parsed.subcommand === "inspect")
    return runMemoryInspectCommand(runtime);
  return undefined;
}

function routeLifecycleMemoryCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> | undefined {
  const subcommand = runtime.parsed.subcommand;
  if (subcommand === "list") return runMemoryListCommand(runtime);
  if (subcommand === "review") return runMemoryReviewCommand(runtime);
  if (subcommand === "propose") return runMemoryProposeCommand(runtime);
  if (subcommand === "accept") return runMemoryAcceptCommand(runtime);
  if (subcommand === "forget") return runMemoryForgetCommand(runtime);
  return undefined;
}

function routeScopedMemoryCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const subcommand = runtime.parsed.subcommand;
  if (subcommand === "export") return runMemoryExportCommand(runtime);
  if (subcommand === "import") return runMemoryImportCommand(runtime);
  if (subcommand === "search" || subcommand === "render")
    return runMemorySearchOrRenderCommand(runtime);
  if (subcommand === "index") return runMemoryIndexCommand(runtime);
  throw new CliUsageError(`unsupported memory subcommand: ${subcommand}`);
}
