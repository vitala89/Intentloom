import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyWorkspaceProposal,
  createMemoryFileSystem,
  initProject,
  writeSandboxCapabilityPolicy,
} from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const conversationId = "conv-1700000000000-i";
const timestamp = "2023-11-14T22:13:20.000Z";

async function preparedProject(root = "/project") {
  const fs = createMemoryFileSystem();
  await initProject({ root, adapters: ["codex"], catalogRoot }, fs);
  return { fs, root, dependencies: { catalogRoot, fileSystem: fs } };
}

async function invoke(
  args: readonly string[],
  dependencies: { catalogRoot: string; fileSystem?: unknown },
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(args, dependencies as never, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
}

async function allowMutatingSandbox(
  fs: ReturnType<typeof createMemoryFileSystem>,
  root: string,
) {
  await writeSandboxCapabilityPolicy(
    {
      schemaVersion: "1",
      projectId: "project-local",
      mode: "mutating",
      pathRules: [{ pathPrefix: "*", allowWrite: true, allowDelete: true }],
      commandRules: [],
      allowNetwork: true,
      updatedAt: timestamp,
    },
    { root },
    fs,
  );
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(timestamp));
  vi.spyOn(Math, "random").mockReturnValue(0.5);
});

afterEach(() => {
  vi.mocked(applyWorkspaceProposal).mockReset();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("workspace command characterization", () => {
  it("prints exact start, list, get, and append bytes with defaults", async () => {
    const { root, dependencies } = await preparedProject();
    expect(
      await invoke(["workspace", "start", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: `Started workspace conversation: ${conversationId} [mode=discuss]`,
      stderr: "",
    });
    expect(
      await invoke(["workspace", "list", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: `Workspace Conversations (1):\n- ${conversationId} [mode=discuss, messages=0, updated=${timestamp}]`,
      stderr: "",
    });
    expect(
      await invoke(
        [
          "workspace",
          "get",
          "--conversation-id",
          conversationId,
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Conversation: ${conversationId} (Project: project-local, Mode: discuss)\nMessages (0):`,
      stderr: "",
    });
    expect(
      await invoke(
        [
          "workspace",
          "append",
          "--conversation-id",
          conversationId,
          "--content",
          "hello",
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Appended message to conversation ${conversationId} (total messages: 1)`,
      stderr: "",
    });
    expect(
      await invoke(
        [
          "workspace",
          "get",
          "--conversation-id",
          conversationId,
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Conversation: ${conversationId} (Project: project-local, Mode: discuss)\nMessages (1):\n[USER ${timestamp}]: hello`,
      stderr: "",
    });
  });

  it("prints pretty JSON and keeps start defaults for project and mode", async () => {
    const { root, dependencies } = await preparedProject();
    const started = await invoke(
      ["workspace", "start", "--root", root, "--json"],
      dependencies,
    );
    expect(started.exitCode).toBe(0);
    expect(started.stderr).toBe("");
    expect(started.stdout).toBe(
      JSON.stringify(
        {
          schemaVersion: "1",
          id: conversationId,
          projectId: "project-local",
          mode: "discuss",
          messages: [],
          createdAt: timestamp,
          updatedAt: timestamp,
        },
        null,
        2,
      ),
    );
    const custom = await invoke(
      [
        "workspace",
        "start",
        "--mode",
        "plan",
        "--project-id",
        "proj-custom",
        "--root",
        root,
      ],
      dependencies,
    );
    expect(custom).toEqual({
      exitCode: 0,
      stdout: `Started workspace conversation: ${conversationId} [mode=plan]`,
      stderr: "",
    });
  });

  it("keeps get missing-id defaults and JSON versus text failure channels", async () => {
    const { root, dependencies } = await preparedProject();
    expect(
      await invoke(["workspace", "get", "--root", root], dependencies),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: "Workspace conversation  not found",
    });
    expect(
      await invoke(
        [
          "workspace",
          "get",
          "--conversation-id",
          "conv-missing",
          "--root",
          root,
          "--json",
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 3,
      stdout:
        '{\n  "error": "Workspace conversation conv-missing not found"\n}',
      stderr: "",
    });
  });

  it("promotes with default proposal label and reviews sandbox readiness", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await invoke(["workspace", "start", "--root", root], dependencies);
    expect(
      await invoke(
        [
          "workspace",
          "promote",
          "--conversation-id",
          conversationId,
          "--root",
          root,
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: `Promoted conversation ${conversationId} to proposal default (items: 27)`,
      stderr: "",
    });
    const blocked = await invoke(
      ["workspace", "review", "--proposal-id", "prop-absent", "--root", root],
      dependencies,
    );
    expect(blocked.exitCode).toBe(3);
    expect(blocked.stderr).toBe("");
    expect(blocked.stdout).toContain("Sandbox Evaluation: BLOCKED");
    expect(blocked.stdout).toContain("Ready To Apply: false");
    await allowMutatingSandbox(fs, root);
    await invoke(
      [
        "workspace",
        "promote",
        "--conversation-id",
        conversationId,
        "--proposal-id",
        "prop-text",
        "--root",
        root,
      ],
      dependencies,
    );
    const ready = await invoke(
      [
        "workspace",
        "review",
        "--proposal-id",
        "prop-text",
        "--policy",
        "custom-policy.json",
        "--root",
        root,
      ],
      dependencies,
    );
    expect(ready.exitCode).toBe(0);
    expect(
      ready.stdout.startsWith("Workspace Proposal Review (prop-text):\n"),
    ).toBe(true);
    expect(ready.stdout).toContain("Sandbox Evaluation: ALLOWED");
    expect(ready.stdout.endsWith("Ready To Apply: true")).toBe(true);
  });

  it("requires approval, preserves dry-run apply bytes, and maps failed transactions", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await allowMutatingSandbox(fs, root);
    await invoke(["workspace", "start", "--root", root], dependencies);
    await invoke(
      [
        "workspace",
        "promote",
        "--conversation-id",
        conversationId,
        "--proposal-id",
        "prop-text",
        "--root",
        root,
      ],
      dependencies,
    );
    expect(
      await invoke(
        ["workspace", "apply", "--proposal-id", "prop-text", "--root", root],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "human approval required (--approved-by USER)",
    });
    const dryRun = await invoke(
      [
        "workspace",
        "apply",
        "--proposal-id",
        "prop-text",
        "--approved-by",
        "lead-engineer",
        "--dry-run",
        "--root",
        root,
      ],
      dependencies,
    );
    expect(dryRun.exitCode).toBe(0);
    expect(dryRun.stderr).toBe("");
    expect(dryRun.stdout).toMatch(
      /^Applied workspace proposal prop-text \(status: not-requested, items: \d+\)$/,
    );
    vi.mocked(applyWorkspaceProposal).mockResolvedValue({
      kind: "adoption-proposal",
      items: [],
      applicationStatus: "failed-restored",
      transactionOutcome: {
        status: "failed",
        failedStage: "write",
        errorCode: "write-failed",
        rollbackAttempted: true,
        rollbackCompleted: true,
      },
    } as never);
    expect(
      await invoke(
        [
          "workspace",
          "apply",
          "--proposal-id",
          "prop-text",
          "--approved-by",
          "lead-engineer",
          "--root",
          root,
          "--json",
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 3,
      stdout: JSON.stringify(
        {
          kind: "adoption-proposal",
          items: [],
          applicationStatus: "failed-restored",
          transactionOutcome: {
            status: "failed",
            failedStage: "write",
            errorCode: "write-failed",
            rollbackAttempted: true,
            rollbackCompleted: true,
          },
        },
        null,
        2,
      ),
      stderr: "",
    });
  });
});
