import {
  clearPersistentMemoryIndex,
  rebuildPersistentMemoryIndex,
} from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  MemoryCliExitCode,
  MemoryCommandRuntime,
} from "./memory-contracts.js";

export async function runMemoryIndexCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  if (runtime.parsed.flags.has("--clear")) {
    await clearPersistentMemoryIndex(
      { root: runtime.root },
      runtime.fileSystem,
    );
    runtime.io.stdout("Cleared persistent memory index");
    return 0;
  }
  const projectId = runtime.parsed.values.get("--project-id");
  if (!projectId) throw new CliUsageError("memory index requires --project-id");
  runtime.io.stdout(
    JSON.stringify(
      await rebuildPersistentMemoryIndex(
        { root: runtime.root, projectId },
        runtime.fileSystem,
      ),
      null,
      2,
    ),
  );
  return 0;
}
