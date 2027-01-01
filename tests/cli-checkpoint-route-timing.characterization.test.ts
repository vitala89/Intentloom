import { afterEach, describe, expect, it, vi } from "vitest";
import {
  cancelTask,
  createMemoryFileSystem,
  createTaskCheckpoint,
  deleteTaskCheckpoint,
  listTaskCheckpoints,
  pauseTask,
  redirectTask,
  resumeTask,
} from "@intentloom/application";
import { runCheckpointCommand } from "../packages/cli/src/commands/checkpoint/checkpoint-command.js";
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

const io = { stdout: () => undefined, stderr: () => undefined };
const checkpoint = {
  schemaVersion: "1" as const,
  id: "chk-timing",
  taskId: "task-timing",
  state: "active" as const,
  completedSteps: [],
  unresolvedWork: [],
  createdSnapshotChecksum: "abc",
  invalidatedPlans: [],
  createdAt: "2027-01-01T00:00:00.000Z",
  updatedAt: "2027-01-01T00:00:00.000Z",
};

afterEach(() => {
  vi.mocked(createCliArtifactValidator).mockClear();
  vi.mocked(createTaskCheckpoint).mockReset();
  vi.mocked(pauseTask).mockReset();
  vi.mocked(cancelTask).mockReset();
  vi.mocked(redirectTask).mockReset();
  vi.mocked(resumeTask).mockReset();
  vi.mocked(listTaskCheckpoints).mockReset();
  vi.mocked(deleteTaskCheckpoint).mockReset();
});

describe("checkpoint route timing characterization", () => {
  it("starts create after parse and does not validate the catalog", async () => {
    const fileSystem = createMemoryFileSystem();
    let started = false;
    vi.mocked(createTaskCheckpoint).mockImplementation(async () => {
      started = true;
      return checkpoint;
    });

    await expect(
      runCheckpointCommand(
        ["checkpoint", "create", "--unknown"],
        { fileSystem },
        io,
      ),
    ).rejects.toThrow("unknown option: --unknown");
    expect(started).toBe(false);
    expect(createCliArtifactValidator).not.toHaveBeenCalled();

    await expect(
      runCheckpointCommand(
        [
          "checkpoint",
          "create",
          "--root",
          "/project",
          "--task-id",
          "task-timing",
        ],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(started).toBe(true);
    expect(createTaskCheckpoint).toHaveBeenCalledWith(
      "task-timing",
      { root: "/project" },
      fileSystem,
    );
    expect(createCliArtifactValidator).not.toHaveBeenCalled();
  });

  it("passes the injected filesystem to pause, cancel, redirect, and resume", async () => {
    const fileSystem = createMemoryFileSystem();
    vi.mocked(pauseTask).mockResolvedValue({ ...checkpoint, state: "paused" });
    vi.mocked(cancelTask).mockResolvedValue({
      ...checkpoint,
      state: "cancelled",
    });
    vi.mocked(redirectTask).mockResolvedValue({
      ...checkpoint,
      state: "redirected",
    });
    vi.mocked(resumeTask).mockResolvedValue({
      checkpointId: checkpoint.id,
      verifiedRoot: "/project",
      valid: true,
      invalidatedCount: 0,
      resumedAt: checkpoint.updatedAt,
    });

    await expect(
      runCheckpointCommand(
        ["checkpoint", "pause", "--root", "/project", "--id", checkpoint.id],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(pauseTask).toHaveBeenCalledWith(
      checkpoint.id,
      { root: "/project" },
      fileSystem,
    );

    await expect(
      runCheckpointCommand(
        ["checkpoint", "cancel", "--root", "/project", "--id", checkpoint.id],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(cancelTask).toHaveBeenCalledWith(
      checkpoint.id,
      { root: "/project" },
      fileSystem,
    );

    await expect(
      runCheckpointCommand(
        [
          "checkpoint",
          "redirect",
          "--root",
          "/project",
          "--id",
          checkpoint.id,
          "--new-intent",
          "Next",
        ],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(redirectTask).toHaveBeenCalledWith(
      checkpoint.id,
      "Next",
      { root: "/project" },
      fileSystem,
    );

    await expect(
      runCheckpointCommand(
        ["checkpoint", "resume", "--root", "/project", "--id", checkpoint.id],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(resumeTask).toHaveBeenCalledWith(
      checkpoint.id,
      { root: "/project" },
      fileSystem,
    );
  });

  it("lists with an optional task filter and deletes through application", async () => {
    const fileSystem = createMemoryFileSystem();
    vi.mocked(listTaskCheckpoints).mockResolvedValue([]);
    vi.mocked(deleteTaskCheckpoint).mockResolvedValue(false);

    await expect(
      runCheckpointCommand(
        ["checkpoint", "list", "--root", "/project"],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(listTaskCheckpoints).toHaveBeenCalledWith(
      { root: "/project" },
      fileSystem,
    );

    await expect(
      runCheckpointCommand(
        [
          "checkpoint",
          "list",
          "--root",
          "/project",
          "--task-id",
          "task-timing",
        ],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(listTaskCheckpoints).toHaveBeenCalledWith(
      { root: "/project", taskId: "task-timing" },
      fileSystem,
    );

    await expect(
      runCheckpointCommand(
        ["checkpoint", "delete", "--root", "/project", "--id", checkpoint.id],
        { fileSystem },
        io,
      ),
    ).resolves.toBe(0);
    expect(deleteTaskCheckpoint).toHaveBeenCalledWith(
      checkpoint.id,
      { root: "/project" },
      fileSystem,
    );
    expect(createCliArtifactValidator).not.toHaveBeenCalled();
  });
});
