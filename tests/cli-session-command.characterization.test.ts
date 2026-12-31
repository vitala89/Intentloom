import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const timestamp = "2023-11-14T22:13:20.000Z";
const sessionJson = {
  schemaVersion: "1",
  sessionId: "sess-cli-parity",
  projectId: "project-local",
  state: "active",
  activeTask: "parity task",
  unresolvedQuestions: [],
  decisions: [],
  outcomes: [],
  trustClass: "user-supplied",
  retentionPolicy: "project",
  createdAt: timestamp,
  updatedAt: timestamp,
};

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
  return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(timestamp));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("session command characterization", () => {
  it("prints exact start, list, get, close, export, and delete bytes", async () => {
    const root = "/project/session-bytes";
    const fs = createMemoryFileSystem();

    expect(await invoke(["session", "list", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout: "Agent Sessions (0):",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "start",
          "--id",
          "sess-cli-parity",
          "--task",
          "parity task",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Started agent session sess-cli-parity [active] for task: parity task",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "start",
          "--id",
          "sess-cli-json",
          "--task",
          "json task",
          "--root",
          root,
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        { ...sessionJson, sessionId: "sess-cli-json", activeTask: "json task" },
        null,
        2,
      ),
      stderr: "",
    });
    expect(await invoke(["session", "list", "--root", root], fs)).toEqual({
      exitCode: 0,
      stdout:
        "Agent Sessions (2):\n- sess-cli-json [active] (json task)\n- sess-cli-parity [active] (parity task)",
      stderr: "",
    });
    expect(
      await invoke(["session", "list", "--root", root, "--json"], fs),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        [
          {
            ...sessionJson,
            sessionId: "sess-cli-json",
            activeTask: "json task",
          },
          sessionJson,
        ],
        null,
        2,
      ),
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "get", "--id", "sess-cli-parity", "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Agent Session: sess-cli-parity\nState: active\nTask: parity task\nCreated: 2023-11-14T22:13:20.000Z\nUpdated: 2023-11-14T22:13:20.000Z",
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "get", "--id", "sess-cli-parity", "--root", root, "--json"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(sessionJson, null, 2),
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "close", "--id", "sess-cli-parity", "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Closed agent session sess-cli-parity [closed]",
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "get", "--id", "sess-cli-parity", "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Agent Session: sess-cli-parity\nState: closed\nTask: parity task\nCreated: 2023-11-14T22:13:20.000Z\nUpdated: 2023-11-14T22:13:20.000Z\nClosed: 2023-11-14T22:13:20.000Z",
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "export", "--id", "sess-cli-json", "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Exported agent session sess-cli-json for project project-local",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "export",
          "--id",
          "sess-cli-json",
          "--root",
          root,
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        {
          schemaVersion: "1",
          projectId: "project-local",
          exportedAt: timestamp,
          session: {
            ...sessionJson,
            sessionId: "sess-cli-json",
            activeTask: "json task",
          },
        },
        null,
        2,
      ),
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "delete", "--id", "sess-cli-parity", "--root", root],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Deleted agent session: sess-cli-parity",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "delete",
          "--id",
          "sess-cli-json",
          "--root",
          root,
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        { status: "deleted", sessionId: "sess-cli-json" },
        null,
        2,
      ),
      stderr: "",
    });
  });

  it("keeps default task, project, generated ID, export path, and state filter", async () => {
    const root = "/project/session-defaults";
    const fs = createMemoryFileSystem();

    expect(
      await invoke(["session", "start", "--root", root, "--json"], fs),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        {
          ...sessionJson,
          sessionId: `session-${Date.parse(timestamp)}`,
          activeTask: "unspecified-task",
        },
        null,
        2,
      ),
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "start",
          "--id",
          "sess-custom",
          "--project-id",
          "custom-project",
          "--task",
          "custom task",
          "--root",
          root,
        ],
        fs,
      ),
    ).toMatchObject({ exitCode: 0, stderr: "" });
    expect(
      await invoke(
        [
          "session",
          "export",
          "--id",
          "sess-custom",
          "--project-id",
          "export-project",
          "--output",
          "exports/session.json",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Exported agent session sess-custom for project export-project to exports/session.json",
      stderr: "",
    });
    expect(await fs.read(`${root}/exports/session.json`)).toBe(
      `${JSON.stringify(
        {
          schemaVersion: "1",
          projectId: "export-project",
          exportedAt: timestamp,
          session: {
            ...sessionJson,
            sessionId: "sess-custom",
            projectId: "custom-project",
            activeTask: "custom task",
          },
        },
        null,
        2,
      )}\n`,
    );
    await invoke(
      ["session", "close", "--id", "sess-custom", "--root", root],
      fs,
    );
    expect(
      await invoke(
        ["session", "list", "--root", root, "--state", "closed", "--json"],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: JSON.stringify(
        [
          {
            ...sessionJson,
            sessionId: "sess-custom",
            projectId: "custom-project",
            state: "closed",
            activeTask: "custom task",
            closedAt: timestamp,
          },
        ],
        null,
        2,
      ),
      stderr: "",
    });
  });
});
