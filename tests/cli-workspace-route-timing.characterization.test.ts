import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  applyWorkspaceProposal,
  listWorkspaceConversations,
} from "@intentloom/application";
import { runWorkspaceCommand } from "../packages/cli/src/commands/workspace/workspace-command.js";
import { createCliArtifactValidator } from "../packages/cli/src/project/project-metadata.js";

vi.mock(import("../packages/cli/src/project/project-metadata.js"), {
  spy: true,
});
vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const io = { stdout: () => undefined, stderr: () => undefined };

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockReset();
  vi.mocked(listWorkspaceConversations).mockReset();
  vi.mocked(applyWorkspaceProposal).mockReset();
});

function catalogGate() {
  let release!: () => void;
  const gate = new Promise<void>((resolveGate) => {
    release = resolveGate;
  });
  vi.mocked(createCliArtifactValidator).mockReturnValue(gate);
  return { gate, release };
}

describe("workspace route timing characterization", () => {
  it("starts list without unmatched-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(listWorkspaceConversations).mockImplementation(async () => {
      started = true;
      return [];
    });

    const pending = runWorkspaceCommand(
      ["workspace", "list", "--root", "/project"],
      { catalogRoot },
      io,
    );
    expect(started).toBe(false);
    release();
    await gate;
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("starts apply without unmatched-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(applyWorkspaceProposal).mockImplementation(async () => {
      started = true;
      return {
        kind: "adoption-proposal",
        items: [],
        applicationStatus: "not-requested",
        transactionOutcome: null,
      } as never;
    });

    const pending = runWorkspaceCommand(
      [
        "workspace",
        "apply",
        "--proposal-id",
        "prop-text",
        "--approved-by",
        "lead-engineer",
        "--root",
        "/project",
      ],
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
