import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem, initProject } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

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

async function preparedProject(root = "/project") {
  const fs = createMemoryFileSystem();
  await initProject({ root, adapters: ["codex"], catalogRoot }, fs);
  return fs;
}

function prettyJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}

describe("neutron command characterization", () => {
  it("prints exact sync human bytes and pretty JSON without a trailing newline", async () => {
    const root = "/project";
    const fs = await preparedProject(root);
    const json = await invoke(["neutron", "sync", root, "--json"], fs);
    const state = JSON.parse(json.stdout) as {
      projectId: string;
      readiness: string;
      findingsCount: number;
      securityScore: number | null;
      activeConversationsCount: number;
      subagentTasksCount: number;
    };

    expect(json.exitCode).toBe(0);
    expect(json.stderr).toBe("");
    expect(json.stdout).toBe(prettyJson(state));
    expect(json.stdout.endsWith("\n")).toBe(false);
    expect(Object.keys(state)).toEqual([
      "projectId",
      "root",
      "readiness",
      "findingsCount",
      "securityScore",
      "activeConversationsCount",
      "subagentTasksCount",
      "syncedAt",
    ]);
    expect(state).toMatchObject({
      projectId: "project-local",
      root,
      readiness: "ready",
      securityScore: null,
      activeConversationsCount: 0,
      subagentTasksCount: 0,
    });

    expect(await invoke(["neutron", "sync", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout: [
        `Neutron Workspace Sync (${state.projectId}):`,
        `Readiness: ${state.readiness}`,
        `Findings: ${state.findingsCount}`,
        "Security Score: N/A",
        `Active Conversations: ${state.activeConversationsCount}`,
        `Subagent Tasks: ${state.subagentTasksCount}`,
      ].join("\n"),
      stderr: "",
    });
  });

  it("prints exact spawn, get, and list bytes with default role and input", async () => {
    const root = "/project";
    const fs = await preparedProject(root);
    const spawnJson = await invoke(
      ["neutron", "subagent", "spawn", "--root", root, "--json"],
      fs,
    );
    const spawned = JSON.parse(spawnJson.stdout) as {
      schemaVersion: string;
      id: string;
      projectId: string;
      conversationId: string | null;
      role: string;
      status: string;
      taskInput: string;
      resultOutput: string | null;
    };

    expect(spawnJson.exitCode).toBe(0);
    expect(spawnJson.stdout).toBe(prettyJson(spawned));
    expect(Object.keys(spawned)).toEqual([
      "schemaVersion",
      "id",
      "projectId",
      "conversationId",
      "role",
      "status",
      "taskInput",
      "resultOutput",
      "createdAt",
      "completedAt",
    ]);
    expect(spawned).toMatchObject({
      schemaVersion: "1",
      projectId: "project-local",
      conversationId: null,
      role: "research",
      status: "completed",
      taskInput: "General research task",
      resultOutput:
        'Neutron subagent (research) completed research task: "General research task"',
    });

    expect(
      await invoke(
        [
          "neutron",
          "subagent",
          "spawn",
          "--role",
          "arch-checker",
          "--input",
          "check",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: expect.stringMatching(
        /^Spawned Neutron subagent task task-\d+-[a-z0-9]+ \(role: arch-checker, status: completed\)$/,
      ),
      stderr: "",
    });

    expect(
      await invoke(
        ["neutron", "subagent", "get", "--task-id", spawned.id, "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Neutron subagent task ${spawned.id} [research]: completed\nOutput: ${spawned.resultOutput}`,
      stderr: "",
    });
    expect(
      (
        await invoke(
          [
            "neutron",
            "subagent",
            "get",
            "--task-id",
            spawned.id,
            "--root",
            root,
            "--json",
          ],
          fs,
        )
      ).stdout,
    ).toBe(prettyJson(spawned));

    const listed = await invoke(
      ["neutron", "subagent", "list", "--root", root, "--json"],
      fs,
    );
    const tasks = JSON.parse(listed.stdout) as Array<{
      id: string;
      role: string;
      status: string;
      taskInput: string;
    }>;
    expect(listed.stdout).toBe(prettyJson(tasks));
    expect(tasks).toHaveLength(2);
    expect(tasks[0]?.taskInput).toBe("check");
    expect(tasks[1]?.id).toBe(spawned.id);
    expect(
      await invoke(["neutron", "subagent", "list", "--root", root], fs),
    ).toEqual({
      exitCode: 0,
      stdout: [
        `Neutron Subagent Tasks (${tasks.length}):`,
        ...tasks.map(
          (task) =>
            `- ${task.id} [${task.role}] (${task.status}): ${task.taskInput}`,
        ),
      ].join("\n"),
      stderr: "",
    });
  });

  it("prints exact empty-list, missing-id, and unknown-action bytes", async () => {
    const root = "/project";
    const fs = await preparedProject(root);

    expect(
      await invoke(
        ["neutron", "subagent", "list", "--root", root, "--json"],
        fs,
      ),
    ).toEqual({ exitCode: 0, stdout: "[]", stderr: "" });
    expect(
      await invoke(["neutron", "subagent", "list", "--root", root], fs),
    ).toEqual({
      exitCode: 0,
      stdout: "Neutron Subagent Tasks (0):",
      stderr: "",
    });
    expect(
      await invoke(["neutron", "subagent", "get", "--root", root], fs),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: "Neutron subagent task  not found\n",
    });
    expect(
      await invoke(
        [
          "neutron",
          "subagent",
          "get",
          "--task-id",
          "missing-task",
          "--root",
          root,
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: "Neutron subagent task missing-task not found\n",
    });
    expect(
      await invoke(["neutron", "subagent", "unknown", "--root", root], fs),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "task identifier is required",
    });
  });
});
