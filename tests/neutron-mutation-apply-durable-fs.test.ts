import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  acquireDirectoryGate,
  exclusiveCreateDecision,
  exclusiveCreateUtf8File,
  releaseDirectoryGate,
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
});
