import { mkdir, open, readFile, rename, rm, stat } from "node:fs/promises";
import { dirname } from "node:path";

const CONTENTION_ATTEMPTS = 8;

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

export async function exclusiveCreateUtf8File(
  path: string,
  content: string,
): Promise<"created" | "exists"> {
  let lastError: unknown;
  for (let attempt = 0; attempt < CONTENTION_ATTEMPTS; attempt += 1) {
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
      lastError = error;
      const decision = exclusiveCreateDecision(
        errnoCode(error),
        await pathExists(path),
      );
      if (decision === "exists") return "exists";
      if (decision === "retry") {
        await delay(5);
        continue;
      }
      throw error;
    }
  }
  throw lastError;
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
  let lastError: unknown;
  for (let attempt = 0; attempt < CONTENTION_ATTEMPTS; attempt += 1) {
    try {
      await rename(temporaryPath, path);
      return;
    } catch (error) {
      lastError = error;
      const code = errnoCode(error);
      if (code !== "EPERM" && code !== "EBUSY" && code !== "EEXIST") {
        throw error;
      }
      await delay(5);
    }
  }
  throw lastError;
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
  let lastError: unknown;
  for (let attempt = 0; attempt < CONTENTION_ATTEMPTS; attempt += 1) {
    try {
      await mkdir(path);
      return true;
    } catch (error) {
      lastError = error;
      const code = errnoCode(error);
      if (code === "EEXIST") return false;
      if (
        (code === "EPERM" || code === "EBUSY") &&
        (await directoryExists(path))
      ) {
        return false;
      }
      if (exclusiveCreateDecision(code, false) !== "retry") throw error;
      await delay(5);
    }
  }
  throw lastError;
}

export async function releaseDirectoryGate(path: string): Promise<void> {
  await rm(path, { recursive: true, force: true });
}

export async function removeUtf8File(path: string): Promise<void> {
  await rm(path, { force: true });
}

async function mkdirContended(directory: string): Promise<void> {
  let lastError: unknown;
  for (let attempt = 0; attempt < CONTENTION_ATTEMPTS; attempt += 1) {
    try {
      await mkdir(directory, { recursive: true });
      return;
    } catch (error) {
      lastError = error;
      const code = errnoCode(error);
      if (code === "EEXIST") return;
      if (
        (code === "EPERM" || code === "EBUSY") &&
        (await directoryExists(directory))
      ) {
        return;
      }
      if (exclusiveCreateDecision(code, false) !== "retry") throw error;
      await delay(5);
    }
  }
  throw lastError;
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
