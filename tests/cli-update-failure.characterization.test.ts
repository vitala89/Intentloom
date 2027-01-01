import { resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import {
  createMemoryFileSystem,
  planFeature,
  planPackUpdate,
  type FileSystem,
  type Plan,
} from "@intentloom/application";
import { stableStringify } from "@intentloom/core/adoption";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

vi.mock(import("@intentloom/application"), { spy: true });

const catalogRoot = resolve("catalog");
const root = "/project";

async function invoke(
  args: readonly string[],
  fileSystem: FileSystem,
  extra: {
    transactionOptions?: { failAt?: string; rollbackFailPaths?: string[] };
  } = {},
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot, fileSystem, ...extra },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout: stdout.join(""), stderr: stderr.join("") };
}

describe("update command failure characterization", () => {
  it("returns strict plan findings with exit 3 after printing the plan", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/docs/product/CURRENT_STATE.md`]: "state candidate 1",
      [`${root}/PROJECT_STATE.md`]: "state candidate 2",
    });
    const result = await invoke(["update", "--plan", root, "--strict"], fs);

    expect(result.exitCode).toBe(3);
    expect(result.stderr).toBe("");
    expect(result.stdout).toContain("Automatic Apply Allowed: no\n");
    expect(result.stdout).toContain(
      "[ambiguous] ambiguous-role-mapping: Multiple artifacts are equally likely to fulfil operational-project-state. (docs/product/CURRENT_STATE.md, PROJECT_STATE.md)",
    );
  });

  it("keeps missing, invalid, stale, and escaped apply plans fail-closed", async () => {
    const missing = await invoke(
      ["update", "--apply", "missing-plan.json", root],
      createMemoryFileSystem({ [`${root}/DUTY_WATCH.md`]: "duty watch log" }),
    );
    expect(missing).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: "Update plan file not found: missing-plan.json\n",
    });

    const invalidFs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
      [`${root}/plan.json`]: "{ not json",
    });
    expect(
      await invoke(["update", "--apply", "plan.json", root], invalidFs),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr:
        "Invalid update plan file: Expected property name or '}' in JSON at position 2 (line 1 column 3)\n",
    });

    const staleFs = createMemoryFileSystem({
      [`${root}/docs/product/CURRENT_STATE.md`]: "current focus",
      [`${root}/AGENT_START_HERE.md`]: "start here",
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
      [`${root}/AGENTS.md`]: "working agreements",
      [`${root}/ROADMAP.md`]: "roadmap milestones",
      [`${root}/CHANGELOG.md`]: "changelog entries",
      [`${root}/SECURITY.md`]: "security policy",
      [`${root}/.claude/CLAUDE.md`]: "claude instructions",
    });
    const stalePlan = await planPackUpdate({ root }, staleFs);
    staleFs.files.set(`${root}/plan.json`, stableStringify(stalePlan));
    staleFs.files.set(`${root}/docs/product/CURRENT_STATE.md`, "modified");
    expect(
      await invoke(["update", "--apply", "plan.json", root], staleFs),
    ).toEqual({
      exitCode: 3,
      stdout:
        "Pack update apply status: stale-hash\nApplied operations: 0\nCreated files: 0\nUpdated files: 0\nError: Stale content hash for docs/product/CURRENT_STATE.md\n",
      stderr: "",
    });

    expect(
      await invoke(
        ["update", "--plan", root, "--output", "../escape.json"],
        createMemoryFileSystem({ [`${root}/DUTY_WATCH.md`]: "duty watch log" }),
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../escape.json",
    });
    expect(
      await invoke(
        ["update", "--apply", "../plan.json", root],
        createMemoryFileSystem({ [`${root}/DUTY_WATCH.md`]: "duty watch log" }),
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path escapes the supplied root: ../plan.json",
    });
  });

  it("rolls back a failed pack-update apply and exits 4", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const plan = await planPackUpdate({ root }, fs);
    fs.files.set(`${root}/plan.json`, stableStringify(plan));
    const before = new Map(fs.files);
    const originalWrite = fs.write.bind(fs);
    fs.write = async (path, content) => {
      if (path.endsWith("AGENT_START_HERE.md")) {
        throw new Error("injected write failure");
      }
      return originalWrite(path, content);
    };

    expect(await invoke(["update", "--apply", "plan.json", root], fs)).toEqual({
      exitCode: 4,
      stdout:
        "Pack update apply status: rolled-back\nApplied operations: 0\nCreated files: 0\nUpdated files: 0\nError: injected write failure\n",
      stderr: "",
    });
    expect(fs.files).toEqual(before);
  });

  it("keeps dry-run apply from writing and still reports no-op bytes", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const plan = await planPackUpdate({ root }, fs);
    fs.files.set(`${root}/plan.json`, stableStringify(plan));
    const before = new Map(fs.files);

    expect(
      await invoke(["update", "--apply", "plan.json", root, "--dry-run"], fs),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Pack update apply status: no-op\nApplied operations: 2\nCreated files: 0\nUpdated files: 0\n",
      stderr: "",
    });
    expect(fs.files).toEqual(before);
  });

  it("maps a conflicted standard plan to exit 3 and keeps unused transaction options inert", async () => {
    const conflictPlan = {
      changes: [
        {
          kind: "conflict",
          path: "AGENTS.md",
          reason: "existing project file differs",
        },
      ],
    } as Plan;
    vi.mocked(planFeature).mockResolvedValueOnce(conflictPlan as never);

    const conflict = await invoke(
      ["update", "--task", "conflict-task"],
      createMemoryFileSystem({ [`${root}/AGENTS.md`]: "local\n" }),
    );
    expect(conflict).toEqual({
      exitCode: 3,
      stdout: "conflict AGENTS.md — existing project file differs",
      stderr: "",
    });

    const applyFs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const plan = await planPackUpdate({ root }, applyFs);
    applyFs.files.set(`${root}/plan.json`, stableStringify(plan));
    expect(
      await invoke(["update", "--apply", "plan.json", root], applyFs, {
        transactionOptions: { failAt: "generated-commit" },
      }),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Pack update apply status: success\nApplied operations: 2\nCreated files: 1\nUpdated files: 0\n",
      stderr: "",
    });
  });
});
