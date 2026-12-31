import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  exportAgentSession,
  listAgentSessions,
  startAgentSession,
} from "@intentloom/application";
import { runSessionCommand } from "../packages/cli/src/commands/session/session-command.js";
import { createCliArtifactValidator } from "../packages/cli/src/project/project-metadata.js";

vi.mock(import("../packages/cli/src/project/project-metadata.js"), {
  spy: true,
});
vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const io = { stdout: () => undefined, stderr: () => undefined };

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockReset();
  vi.mocked(listAgentSessions).mockReset();
  vi.mocked(startAgentSession).mockReset();
  vi.mocked(exportAgentSession).mockReset();
});

function catalogGate() {
  let release!: () => void;
  const gate = new Promise<void>((resolveGate) => {
    release = resolveGate;
  });
  vi.mocked(createCliArtifactValidator).mockReturnValue(gate as never);
  return { gate, release };
}

describe("session route timing characterization", () => {
  it("starts list without unmatched-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(listAgentSessions).mockImplementation(async () => {
      started = true;
      return [];
    });

    const pending = runSessionCommand(
      ["session", "list", "--root", "/project"],
      { catalogRoot },
      io,
    );
    expect(started).toBe(false);
    release();
    await gate;
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("starts start without unmatched-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(startAgentSession).mockImplementation(async () => {
      started = true;
      return {
        schemaVersion: "1",
        sessionId: "sess-timing",
        projectId: "project-local",
        state: "active",
        activeTask: "unspecified-task",
        unresolvedQuestions: [],
        decisions: [],
        outcomes: [],
        trustClass: "user-supplied",
        retentionPolicy: "project",
        createdAt: "2023-11-14T22:13:20.000Z",
        updatedAt: "2023-11-14T22:13:20.000Z",
      };
    });

    const pending = runSessionCommand(
      ["session", "start", "--root", "/project"],
      { catalogRoot },
      io,
    );
    expect(started).toBe(false);
    release();
    await gate;
    expect(started).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("starts export without unmatched-route microtasks", async () => {
    const { gate, release } = catalogGate();
    let started = false;
    vi.mocked(exportAgentSession).mockImplementation(async () => {
      started = true;
      return {
        schemaVersion: "1",
        projectId: "project-local",
        exportedAt: "2023-11-14T22:13:20.000Z",
        session: {
          schemaVersion: "1",
          sessionId: "sess-timing",
          projectId: "project-local",
          state: "active",
          activeTask: "unspecified-task",
          unresolvedQuestions: [],
          decisions: [],
          outcomes: [],
          trustClass: "user-supplied",
          retentionPolicy: "project",
          createdAt: "2023-11-14T22:13:20.000Z",
          updatedAt: "2023-11-14T22:13:20.000Z",
        },
      };
    });

    const pending = runSessionCommand(
      ["session", "export", "--id", "sess-timing", "--root", "/project"],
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
