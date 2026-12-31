import {
  acceptPersistentMemory,
  forgetPersistentMemory,
  getPersistentMemoryItem,
  listPersistentMemoryItems,
  proposePersistentMemory,
} from "@intentloom/application";
import { CliUsageError } from "../../project/project-metadata.js";
import type {
  MemoryCliExitCode,
  MemoryCommandRuntime,
} from "./memory-contracts.js";

export function resolveMemoryItemId(
  runtime: MemoryCommandRuntime,
): string | undefined {
  return runtime.parsed.values.get("--id") ?? runtime.args[2];
}

export async function runMemoryListCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const items = await listPersistentMemoryItems(
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(items, null, 2)
      : items
          .map(
            (item) =>
              `[${item.id}] ${item.lifecycleState} ${item.classification}`,
          )
          .join("\n"),
  );
  return 0;
}

export async function runMemoryReviewCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const id = resolveMemoryItemId(runtime);
  if (!id) throw new CliUsageError("memory review requires --id <id>");
  const item = await getPersistentMemoryItem(
    id,
    { root: runtime.root },
    runtime.fileSystem,
  );
  if (!item) return 3;
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(item, null, 2)
      : `[${item.id}] ${item.lifecycleState}\n${item.content}`,
  );
  return 0;
}

export async function runMemoryProposeCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const raw = runtime.parsed.values.get("--json-input");
  if (!raw)
    throw new CliUsageError("memory propose requires --json-input <json>");
  const item = await proposePersistentMemory(
    JSON.parse(raw),
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(item, null, 2)
      : `Proposed persistent memory [${item.id}]`,
  );
  return 0;
}

export async function runMemoryAcceptCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const id = resolveMemoryItemId(runtime);
  const approvedBy = runtime.parsed.values.get("--approved-by");
  const evidence = runtime.parsed.values.get("--evidence");
  if (!id || !approvedBy || !evidence)
    throw new CliUsageError(
      "memory accept requires --id, --approved-by, and --evidence",
    );
  const item = await acceptPersistentMemory(
    id,
    { approvedBy, evidence },
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(item, null, 2)
      : `Accepted persistent memory [${item.id}]`,
  );
  return 0;
}

export async function runMemoryForgetCommand(
  runtime: MemoryCommandRuntime,
): Promise<MemoryCliExitCode> {
  const id = resolveMemoryItemId(runtime);
  if (!id) throw new CliUsageError("memory forget requires --id <id>");
  const item = await forgetPersistentMemory(
    id,
    { root: runtime.root },
    runtime.fileSystem,
  );
  runtime.io.stdout(
    runtime.parsed.flags.has("--json")
      ? JSON.stringify(item, null, 2)
      : `Forgot persistent memory [${item.id}]`,
  );
  return 0;
}
