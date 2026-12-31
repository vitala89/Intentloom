import {
  exportPersistentMemory,
  importPersistentMemory,
} from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  MemoryCliExitCode,
  MemoryCommandRuntime,
} from "./memory-contracts.js";

export async function runMemoryExportCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const projectId = runtime.parsed.values.get("--project-id");
  if (!projectId)
    throw new CliUsageError("memory export requires --project-id <id>");
  const bundle = await exportPersistentMemory(
    { root: runtime.root, projectId },
    runtime.fileSystem,
  );
  runtime.io.stdout(JSON.stringify(bundle, null, 2));
  return 0;
}

export async function runMemoryImportCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const projectId = runtime.parsed.values.get("--project-id");
  const raw = runtime.parsed.values.get("--json-input");
  if (!projectId || !raw)
    throw new CliUsageError(
      "memory import requires --project-id and --json-input <json>",
    );
  const items = await importPersistentMemory(
    JSON.parse(raw),
    { root: runtime.root, projectId },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(items, null, 2)
      : `Imported ${items.length} persistent memory proposals`,
  );
  return 0;
}
