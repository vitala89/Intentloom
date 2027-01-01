import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createMemoryFileSystem,
  getNeutronSubagentTask,
  listNeutronSubagentTasks,
  spawnNeutronSubagentTask,
  syncLocalWorkspaceState,
} from "@intentloom/application";
import { runNeutronCommand } from "../packages/cli/src/commands/neutron/neutron-command.js";
import { createCliArtifactValidator } from "../packages/cli/src/project/project-metadata.js";

vi.mock(
  import("../packages/cli/src/project/project-metadata.js"),
  async (importOriginal) => {
    const actual = await importOriginal();
    return {
      ...actual,
      createCliArtifactValidator: vi.fn(actual.createCliArtifactValidator),
    };
  },
);
vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const io = { stdout: () => undefined, stderr: () => undefined };
const task = {
  schemaVersion: "1" as const,
  id: "task-timing",
  projectId: "project-local",
  conversationId: null,
  role: "research" as const,
  status: "completed" as const,
  taskInput: "timing",
  resultOutput: "done",
  createdAt: "2027-01-01T00:00:00.000Z",
  completedAt: "2027-01-01T00:00:00.000Z",
};

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockReset();
  vi.mocked(syncLocalWorkspaceState).mockReset();
  vi.mocked(spawnNeutronSubagentTask).mockReset();
  vi.mocked(getNeutronSubagentTask).mockReset();
  vi.mocked(listNeutronSubagentTasks).mockReset();
});

function catalogGate() {
  let release!: () => void;
  const gate = new Promise<void>((resolveGate) => {
    release = resolveGate;
  });
  const actual = vi.mocked(createCliArtifactValidator).getMockImplementation();
  vi.mocked(createCliArtifactValidator).mockImplementation(async (root) => {
    await gate;
    return actual!(root);
  });
  return { release };
}

describe("neutron route timing characterization", () => {
  it("starts sync only after catalog validation", async () => {
    const { release } = catalogGate();
    let started = false;
    vi.mocked(syncLocalWorkspaceState).mockImplementation(async () => {
      started = true;
      return {
        projectId: "project-local",
        root: "/project",
        readiness: "ready",
        findingsCount: 0,
        securityScore: null,
        activeConversationsCount: 0,
        subagentTasksCount: 0,
        syncedAt: "2027-01-01T00:00:00.000Z",
      };
    });

    const pending = runNeutronCommand(
      ["neutron", "sync", "--root", "/project"],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(started).toBe(false);
    release();
    await expect(pending).resolves.toBe(0);
    expect(started).toBe(true);
  });

  it("starts spawn only after catalog validation", async () => {
    const { release } = catalogGate();
    let started = false;
    vi.mocked(spawnNeutronSubagentTask).mockImplementation(async () => {
      started = true;
      return task;
    });

    const pending = runNeutronCommand(
      ["neutron", "subagent", "spawn", "--root", "/project"],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(started).toBe(false);
    release();
    await expect(pending).resolves.toBe(0);
    expect(started).toBe(true);
  });

  it("starts get and list only after catalog validation", async () => {
    const getGate = catalogGate();
    let getStarted = false;
    vi.mocked(getNeutronSubagentTask).mockImplementation(async () => {
      getStarted = true;
      return task;
    });
    const pendingGet = runNeutronCommand(
      [
        "neutron",
        "subagent",
        "get",
        "--task-id",
        "task-timing",
        "--root",
        "/project",
      ],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(getStarted).toBe(false);
    getGate.release();
    await expect(pendingGet).resolves.toBe(0);
    expect(getStarted).toBe(true);

    vi.mocked(createCliArtifactValidator).mockReset();
    const listGate = catalogGate();
    let listStarted = false;
    vi.mocked(listNeutronSubagentTasks).mockImplementation(async () => {
      listStarted = true;
      return [];
    });
    const pendingList = runNeutronCommand(
      ["neutron", "subagent", "list", "--root", "/project"],
      { catalogRoot, fileSystem: createMemoryFileSystem() },
      io,
    );
    expect(listStarted).toBe(false);
    listGate.release();
    await expect(pendingList).resolves.toBe(0);
    expect(listStarted).toBe(true);
  });

  it("does not start catalog validation when parsing fails", async () => {
    await expect(
      runNeutronCommand(
        ["neutron", "sync", "--unknown-flag"],
        { catalogRoot, fileSystem: createMemoryFileSystem() },
        io,
      ),
    ).rejects.toThrow("unknown option: --unknown-flag");
    expect(createCliArtifactValidator).not.toHaveBeenCalled();
    expect(syncLocalWorkspaceState).not.toHaveBeenCalled();
  });
});
