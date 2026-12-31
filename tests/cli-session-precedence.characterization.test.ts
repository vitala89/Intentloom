import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  createMemoryFileSystem,
  getAgentSession,
} from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const timestamp = "2023-11-14T22:13:20.000Z";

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

describe("session command precedence characterization", () => {
  it("keeps last --id, flag defaults, and parser-before-catalog order", async () => {
    const root = "/project/session-precedence";
    const fs = createMemoryFileSystem();

    expect(
      await invoke(
        [
          "session",
          "start",
          "--id",
          "sess-first",
          "--id",
          "sess-second",
          "--task",
          "first task",
          "--task",
          "second task",
          "--project-id",
          "first-project",
          "--project-id",
          "second-project",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Started agent session sess-second [active] for task: second task",
      stderr: "",
    });
    expect(await getAgentSession("sess-first", { root }, fs)).toBeNull();
    expect(await getAgentSession("sess-second", { root }, fs)).toMatchObject({
      sessionId: "sess-second",
      projectId: "second-project",
      activeTask: "second task",
    });
    expect(
      await invoke(
        [
          "session",
          "get",
          "--id",
          "sess-first",
          "--id",
          "sess-second",
          "--root",
          root,
        ],
        fs,
      ),
    ).toMatchObject({
      exitCode: 0,
      stdout: expect.stringContaining("Agent Session: sess-second"),
      stderr: "",
    });
    expect(
      await invoke(
        [
          "session",
          "get",
          "sess-second",
          "--id",
          "sess-second",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unexpected argument: sess-second",
    });
    expect(
      await invoke(["session", "list", "--root", "/a", "--root", "/b"], fs),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "project path specified more than once",
    });
  });
});
