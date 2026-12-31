import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  exportPersistentMemory,
  listPersistentMemoryItems,
} from "@intentloom/application";
import { runMemoryCommand } from "../packages/cli/src/commands/memory/memory-command.js";
import { createCliArtifactValidator } from "../packages/cli/src/project/project-metadata.js";

vi.mock(import("../packages/cli/src/project/project-metadata.js"), {
  spy: true,
});
vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const io = { stdout: () => undefined, stderr: () => undefined };

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockReset();
  vi.mocked(listPersistentMemoryItems).mockReset();
  vi.mocked(exportPersistentMemory).mockReset();
});

function catalogGate() {
  let release!: () => void;
  const gate = new Promise<void>((resolveGate) => {
    release = resolveGate;
  });
  vi.mocked(createCliArtifactValidator).mockReturnValue(gate);
  return { gate, release };
}

describe("memory route timing characterization", () => {
  it("starts list without unmatched procedural-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(listPersistentMemoryItems).mockImplementation(async () => {
      started = true;
      return [];
    });

    const pending = runMemoryCommand(
      ["memory", "list", "--root", "/project"],
      { catalogRoot },
      io,
    );
    expect(started).toBe(false);
    release();
    await gate;
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("starts export without unmatched procedural or lifecycle microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(exportPersistentMemory).mockImplementation(async () => {
      started = true;
      return { schemaVersion: "1", projectId: "p", exportedAt: "", items: [] };
    });

    const pending = runMemoryCommand(
      ["memory", "export", "--root", "/project", "--project-id", "p"],
      { catalogRoot },
      io,
    );
    expect(started).toBe(false);
    release();
    await gate;
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });
});
