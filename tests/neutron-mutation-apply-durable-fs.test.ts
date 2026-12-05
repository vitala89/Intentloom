import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  acquireDirectoryGate,
  acquireDirectoryGateWith,
  contentionDelayMs,
  exclusiveCreateDecision,
  exclusiveCreateUtf8File,
  releaseDirectoryGate,
  type DirectoryGateOperations,
} from "../packages/application/src/neutron/mutation/apply/neutron-mutation-apply-durable-fs.js";

describe("durable file contention", () => {
  it("treats a Windows sharing failure on an existing path as lost", () => {
    expect(exclusiveCreateDecision("EEXIST", false)).toBe("exists");
    expect(exclusiveCreateDecision("EPERM", true)).toBe("exists");
    expect(exclusiveCreateDecision("EBUSY", true)).toBe("exists");
    expect(exclusiveCreateDecision("EPERM", false)).toBe("retry");
    expect(exclusiveCreateDecision("EBUSY", false)).toBe("retry");
    expect(exclusiveCreateDecision("ENOENT", false)).toBe("retry");
    expect(exclusiveCreateDecision("EACCES", true)).toBe("throw");
  });

  it("backs off exponentially up to a cap", () => {
    expect(contentionDelayMs(0)).toBe(5);
    expect(contentionDelayMs(1)).toBe(10);
    expect(contentionDelayMs(2)).toBe(20);
    expect(contentionDelayMs(5)).toBe(160);
    expect(contentionDelayMs(6)).toBe(200);
    expect(contentionDelayMs(12)).toBe(200);
    const total = Array.from({ length: 20 }, (_, attempt) =>
      contentionDelayMs(attempt),
    ).reduce((sum, delayMs) => sum + delayMs, 0);
    expect(total).toBeGreaterThan(2_000);
  });

  it("lets one of many callers create the same file", async () => {
    const directory = await mkdtemp(join(tmpdir(), "neutron-exclusive-"));
    try {
      const path = join(directory, "locks", "a.lock");
      const results = await Promise.all(
        Array.from({ length: 16 }, () =>
          exclusiveCreateUtf8File(path, "owned\n"),
        ),
      );
      expect(results.filter((result) => result === "created")).toHaveLength(1);
      expect(results.filter((result) => result === "exists")).toHaveLength(15);
    } finally {
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("lets one caller own a directory gate", async () => {
    const directory = await mkdtemp(join(tmpdir(), "neutron-gate-"));
    try {
      const path = join(directory, "gate");
      const results = await Promise.all(
        Array.from({ length: 16 }, () => acquireDirectoryGate(path)),
      );
      expect(results.filter(Boolean)).toHaveLength(1);
    } finally {
      await releaseDirectoryGate(join(directory, "gate"));
      await rm(directory, { recursive: true, force: true });
    }
  });

  it("acquires a gate after EPERM while the previous directory is removed", async () => {
    let removing = true;
    const waits: number[] = [];
    const operations: DirectoryGateOperations = {
      async mkdir() {
        if (!removing) return;
        throw errno("EPERM");
      },
      async wait(ms) {
        waits.push(ms);
        removing = false;
      },
    };
    await expect(acquireDirectoryGateWith("gate", operations)).resolves.toBe(
      true,
    );
    expect(waits).toEqual([5]);
  });

  it("does not report gate removal EPERM as a held gate", async () => {
    const operations: DirectoryGateOperations = {
      async mkdir() {
        throw errno("EPERM");
      },
      async wait() {
        return undefined;
      },
    };
    await expect(acquireDirectoryGateWith("gate", operations)).rejects.toThrow(
      /EPERM/,
    );
  });
});

function errno(code: string): NodeJS.ErrnoException {
  const error = new Error(code) as NodeJS.ErrnoException;
  error.code = code;
  return error;
}
