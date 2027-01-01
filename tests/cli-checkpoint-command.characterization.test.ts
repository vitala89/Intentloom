import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const timestamp = "2027-01-01T00:00:00.000Z";
const later = "2027-01-01T00:00:00.001Z";
const root = "/project/checkpoint-bytes";

async function invoke(
  args: readonly string[],
  fileSystem: ReturnType<typeof createMemoryFileSystem>,
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot, fileSystem },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout: stdout.join(""), stderr: stderr.join("") };
}

function prettyJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(timestamp));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("checkpoint command characterization", () => {
  it("prints exact create, pause, cancel, list, and delete bytes", async () => {
    const fs = createMemoryFileSystem();

    const createdJson = await invoke(
      [
        "checkpoint",
        "create",
        "--root",
        root,
        "--task-id",
        "task-bytes",
        "--json",
      ],
      fs,
    );
    const created = JSON.parse(createdJson.stdout) as {
      id: string;
      taskId: string;
      state: string;
    };
    expect(createdJson).toEqual({
      exitCode: 0,
      stdout: prettyJson(created),
      stderr: "",
    });
    expect(createdJson.stdout.endsWith("\n")).toBe(false);
    expect(Object.keys(created)).toEqual([
      "schemaVersion",
      "id",
      "taskId",
      "state",
      "completedSteps",
      "unresolvedWork",
      "createdSnapshotChecksum",
      "invalidatedPlans",
      "createdAt",
      "updatedAt",
    ]);
    expect(created).toMatchObject({
      taskId: "task-bytes",
      state: "active",
      createdAt: timestamp,
      updatedAt: timestamp,
    });
    expect(created.id).toBe(`chk-task-bytes-${Date.parse(timestamp)}`);

    expect(
      await invoke(
        ["checkpoint", "create", "--root", root, "--task-id", "task-human"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Created task checkpoint [chk-task-human-${Date.parse(timestamp)}] for task [task-human]`,
      stderr: "",
    });

    expect(
      await invoke(
        ["checkpoint", "pause", "--root", root, "--id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Paused task checkpoint [${created.id}]`,
      stderr: "",
    });

    const pausedJson = await invoke(
      ["checkpoint", "pause", "--root", root, "--id", created.id, "--json"],
      fs,
    );
    const paused = JSON.parse(pausedJson.stdout) as { state: string };
    expect(pausedJson.stdout).toBe(prettyJson(paused));
    expect(paused.state).toBe("paused");

    vi.setSystemTime(new Date(later));
    const cancelled = JSON.parse(
      (
        await invoke(
          [
            "checkpoint",
            "create",
            "--root",
            root,
            "--task-id",
            "task-cancel",
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { id: string };
    expect(
      await invoke(
        ["checkpoint", "cancel", "--root", root, "--id", cancelled.id],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Cancelled task checkpoint [${cancelled.id}]`,
      stderr: "",
    });

    const listedJson = await invoke(
      ["checkpoint", "list", "--root", root, "--json"],
      fs,
    );
    const listed = JSON.parse(listedJson.stdout) as Array<{ id: string }>;
    expect(listedJson).toEqual({
      exitCode: 0,
      stdout: prettyJson(listed),
      stderr: "",
    });
    expect(listedJson.stdout.endsWith("\n")).toBe(false);

    const listedHuman = await invoke(
      ["checkpoint", "list", "--root", root],
      fs,
    );
    expect(listedHuman.exitCode).toBe(0);
    expect(listedHuman.stderr).toBe("");
    expect(listedHuman.stdout).toBe(
      listed
        .map(
          (checkpoint) =>
            `- [${checkpoint.id}] task=${(checkpoint as { taskId: string }).taskId} state=${(checkpoint as { state: string }).state}`,
        )
        .join("\n"),
    );
    expect(listedHuman.stdout.endsWith("\n")).toBe(false);

    expect(
      await invoke(
        ["checkpoint", "delete", "--root", root, "--id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Deleted checkpoint [${created.id}]: true`,
      stderr: "",
    });
    expect(
      await invoke(
        ["checkpoint", "delete", "--root", root, "--id", created.id, "--json"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify({ id: created.id, deleted: false }),
      stderr: "",
    });
  });

  it("prints exact redirect and resume bytes and invalidates stale plans", async () => {
    const fs = createMemoryFileSystem();
    const created = JSON.parse(
      (
        await invoke(
          [
            "checkpoint",
            "create",
            "--root",
            root,
            "--task-id",
            "task-resume",
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { id: string };

    expect(
      await invoke(
        [
          "checkpoint",
          "redirect",
          "--root",
          root,
          "--id",
          created.id,
          "--new-intent",
          "Switch to REST API",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Redirected task checkpoint [${created.id}] to: Switch to REST API`,
      stderr: "",
    });

    const redirectedJson = await invoke(
      [
        "checkpoint",
        "redirect",
        "--root",
        root,
        "--id",
        created.id,
        "--new-intent",
        "Second turn",
        "--json",
      ],
      fs,
    );
    const redirected = JSON.parse(redirectedJson.stdout) as {
      state: string;
      unresolvedWork: string[];
      invalidatedPlans: string[];
    };
    expect(redirectedJson.stdout).toBe(prettyJson(redirected));
    expect(redirected.state).toBe("redirected");
    expect(redirected.unresolvedWork).toEqual([
      "Redirected: Switch to REST API",
      "Redirected: Second turn",
    ]);
    expect(redirected.invalidatedPlans).toHaveLength(2);

    expect(
      await invoke(
        ["checkpoint", "resume", "--root", root, "--id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Resumed task checkpoint [${created.id}] (invalidated 2 stale plans)`,
      stderr: "",
    });

    const resumedJson = await invoke(
      ["checkpoint", "resume", "--root", root, "--id", created.id, "--json"],
      fs,
    );
    const resumed = JSON.parse(resumedJson.stdout) as {
      checkpointId: string;
      invalidatedCount: number;
    };
    expect(resumedJson).toEqual({
      exitCode: 0,
      stdout: prettyJson(resumed),
      stderr: "",
    });
    expect(Object.keys(resumed)).toEqual([
      "checkpointId",
      "verifiedRoot",
      "valid",
      "invalidatedCount",
      "resumedAt",
    ]);
    expect(resumed).toMatchObject({
      checkpointId: created.id,
      verifiedRoot: root,
      valid: true,
      invalidatedCount: 2,
      resumedAt: timestamp,
    });
  });

  it("prints empty list bytes and keeps missing delete as a successful false result", async () => {
    const fs = createMemoryFileSystem();
    expect(await invoke(["checkpoint", "list", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout: "",
      stderr: "",
    });
    expect(
      await invoke(["checkpoint", "list", "--root", root, "--json"], fs),
    ).toEqual({
      exitCode: 0,
      stdout: "[]",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "checkpoint",
          "delete",
          "--root",
          root,
          "--id",
          "missing-id",
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: '{"id":"missing-id","deleted":false}',
      stderr: "",
    });
    expect(
      await invoke(
        ["checkpoint", "delete", "--root", root, "--id", "missing-id"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Deleted checkpoint [missing-id]: false",
      stderr: "",
    });
  });
});
