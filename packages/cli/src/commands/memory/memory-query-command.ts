import {
  renderPersistentMemoryContext,
  searchPersistentMemory,
} from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  MemoryCliExitCode,
  MemoryCommandRuntime,
} from "./memory-contracts.js";

export async function runMemorySearchOrRenderCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const projectId = runtime.parsed.values.get("--project-id");
  const query = runtime.parsed.values.get("--query");
  if (!projectId || !query)
    throw new CliUsageError(
      `memory ${runtime.parsed.subcommand} requires --project-id and --query`,
    );
  if (runtime.parsed.subcommand === "search") {
    return runMemorySearchCommand(runtime, projectId, query);
  }
  return runMemoryRenderCommand(runtime, projectId, query);
}

async function runMemorySearchCommand(
  runtime: MemoryCommandRuntime,
  projectId: string,
  query: string,
): Promise<MemoryCliExitCode> {
  runtime.io.stdout(
    JSON.stringify(
      await searchPersistentMemory(
        query,
        { root: runtime.root, projectId },
        runtime.fileSystem,
      ),
      null,
      2,
    ),
  );
  return 0;
}

async function runMemoryRenderCommand(
  runtime: MemoryCommandRuntime,
  projectId: string,
  query: string,
): Promise<MemoryCliExitCode> {
  const target = runtime.parsed.values.get("--target") as any;
  if (!target) throw new CliUsageError("memory render requires --target");
  const result = await renderPersistentMemoryContext(
    target,
    query,
    { root: runtime.root, projectId },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(result, null, 2)
      : result.content,
  );
  return 0;
}
