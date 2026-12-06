import { mkdir, open, readFile, rename, rm, stat } from "node:fs/promises";
import { dirname } from "node:path";

const BACKOFF_START_MS = 5;
const BACKOFF_CAP_MS = 200;
const BACKOFF_BUDGET_MS = 2_000;

/**
 * Windows reports EPERM or EBUSY, not EEXIST, when two callers create the
 * same file or directory. ENOENT means the parent is not visible yet.
 */
export function exclusiveCreateDecision(
  code: string | undefined,
  targetExists: boolean,
): "exists" | "retry" | "throw" {
  if (code === "EEXIST") return "exists";
  if ((code === "EPERM" || code === "EBUSY") && targetExists) return "exists";
  if (code === "EPERM" || code === "EBUSY" || code === "ENOENT") return "retry";
  return "throw";
}

/**
 * EEXIST means another caller owns the gate. EPERM or EBUSY while the
 * directory still exists is removal in progress, not a live holder.
 */
export function directoryGateDecision(
  code: string | undefined,
): "held" | "retry" | "throw" {
  if (code === "EEXIST") return "held";
  if (code === "EPERM" || code === "EBUSY" || code === "ENOENT") return "retry";
  return "throw";
}

export function contentionDelayMs(attempt: number): number {
  const shift = Math.min(attempt, 16);
  return Math.min(BACKOFF_CAP_MS, BACKOFF_START_MS * 2 ** shift);
}

export interface DirectoryGateOperations {
  mkdir(path: string): Promise<void>;
  wait(ms: number): Promise<void>;
}

export async function exclusiveCreateUtf8File(
  path: string,
  content: string,
): Promise<"created" | "exists"> {
  const budget = createContentionBudget(delay);
  while (true) {
    await mkdirContended(dirname(path));
    try {
      const handle = await open(path, "wx");
      try {
        await handle.writeFile(content, "utf8");
        await handle.sync();
      } finally {
        await handle.close();
      }
      return "created";
    } catch (error) {
      const decision = exclusiveCreateDecision(
        errnoCode(error),
        await pathExists(path),
      );
      if (decision === "exists") return "exists";
      if (decision !== "retry") throw error;
      await budget.pause(error);
    }
  }
}

export async function replaceUtf8FileAtomic(
  path: string,
  content: string,
): Promise<void> {
  await mkdirContended(dirname(path));
  const temporaryPath = `${path}.tmp-${process.pid}-${Date.now()}`;
  const handle = await open(temporaryPath, "w");
  try {
    await handle.writeFile(content, "utf8");
    await handle.sync();
  } finally {
    await handle.close();
  }
  const budget = createContentionBudget(delay);
  while (true) {
    try {
      await rename(temporaryPath, path);
      return;
    } catch (error) {
      const code = errnoCode(error);
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EEXIST") {
        throw error;
      }
      await budget.pause(error);
    }
  }
}

export async function readUtf8FileIfPresent(
  path: string,
): Promise<string | undefined> {
  try {
    return await readFile(path, "utf8");
  } catch (error) {
    if (errnoCode(error) === "ENOENT") return undefined;
    throw error;
  }
}

export async function acquireDirectoryGate(path: string): Promise<boolean> {
  return acquireDirectoryGateWith(path, { mkdir, wait: delay });
}

export async function acquireDirectoryGateWith(
  path: string,
  operations: DirectoryGateOperations,
): Promise<boolean> {
  const budget = createContentionBudget(operations.wait);
  while (true) {
    try {
      await operations.mkdir(path);
      return true;
    } catch (error) {
      const decision = directoryGateDecision(errnoCode(error));
      if (decision === "held") return false;
      if (decision !== "retry") throw error;
      await budget.pause(error);
    }
  }
}

export async function releaseDirectoryGate(path: string): Promise<void> {
  await rm(path, { recursive: true, force: true });
}

export async function removeUtf8File(path: string): Promise<void> {
  await rm(path, { force: true });
}

async function mkdirContended(directory: string): Promise<void> {
  const budget = createContentionBudget(delay);
  while (true) {
    try {
      await mkdir(directory, { recursive: true });
      return;
    } catch (error) {
      const code = errnoCode(error);
      if (code === "EEXIST") return;
      if (
        (code === "EPERM" || code === "EBUSY") &&
        (await directoryExists(directory))
      ) {
        return;
      }
      if (exclusiveCreateDecision(code, false) !== "retry") throw error;
      await budget.pause(error);
    }
  }
}

function createContentionBudget(wait: (ms: number) => Promise<void>): {
  pause(error: unknown): Promise<void>;
} {
  let elapsed = 0;
  let attempt = 0;
  return {
    async pause(error: unknown): Promise<void> {
      const waitMs = contentionDelayMs(attempt);
      if (elapsed + waitMs > BACKOFF_BUDGET_MS) throw error;
      await wait(waitMs);
      elapsed += waitMs;
      attempt += 1;
    },
  };
}

async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (errnoCode(error) === "ENOENT") return false;
    throw error;
  }
}

async function directoryExists(path: string): Promise<boolean> {
  try {
    return (await stat(path)).isDirectory();
  } catch (error) {
    if (errnoCode(error) === "ENOENT") return false;
    throw error;
  }
}

function errnoCode(error: unknown): string | undefined {
  if (typeof error !== "object" || error === null || !("code" in error)) {
    return undefined;
  }
  const code = error.code;
  return typeof code === "string" ? code : undefined;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}
