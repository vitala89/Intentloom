import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  acceptPersistentMemory,
  createMemoryFileSystem,
  initProject,
  proposePersistentMemory,
} from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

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

async function acceptedItem(
  fs: ReturnType<typeof createMemoryFileSystem>,
  root: string,
  id: string,
) {
  await proposePersistentMemory(
    {
      id,
      projectId: "p",
      classification: "working-context",
      content: "memory content",
      provenance: "test",
    },
    { root },
    fs,
  );
  await acceptPersistentMemory(
    id,
    { approvedBy: "maintainer", evidence: "review" },
    { root },
    fs,
  );
}

describe("memory query characterization", () => {
  it("keeps export and search as JSON and render text modes", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await acceptedItem(fs, root, "query-item");
    const exported = await invoke(
      ["memory", "export", "--root", root, "--project-id", "p"],
      dependencies,
    );
    expect(exported.exitCode).toBe(0);
    expect(JSON.parse(exported.stdout)).toMatchObject({
      schemaVersion: "1",
      projectId: "p",
    });
    expect(
      await invoke(["memory", "export", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory export requires --project-id <id>",
    });
    expect(
      await invoke(
        ["memory", "search", "--root", root, "--project-id", "p"],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory search requires --project-id and --query",
    });
    const searched = await invoke(
      [
        "memory",
        "search",
        "--root",
        root,
        "--project-id",
        "p",
        "--query",
        "memory",
      ],
      dependencies,
    );
    expect(searched.exitCode).toBe(0);
    expect(
      JSON.parse(searched.stdout).items.map((item: { id: string }) => item.id),
    ).toContain("query-item");
    expect(
      await invoke(
        [
          "memory",
          "render",
          "--root",
          root,
          "--project-id",
          "p",
          "--query",
          "memory",
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory render requires --target",
    });
    expect(
      await invoke(
        [
          "memory",
          "render",
          "--root",
          root,
          "--project-id",
          "p",
          "--query",
          "memory",
          "--target",
          "codex",
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "- [working-context] memory content",
      stderr: "",
    });
  });

  it("lets index --clear win over a missing or present --project-id", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await acceptedItem(fs, root, "index-item");
    expect(
      await invoke(["memory", "index", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory index requires --project-id",
    });
    const rebuilt = await invoke(
      ["memory", "index", "--root", root, "--project-id", "p"],
      dependencies,
    );
    expect(rebuilt).toEqual({
      exitCode: 0,
      stdout:
        '{\n  "schemaVersion": "1",\n  "projectId": "p",\n  "itemIds": [\n    "index-item"\n  ]\n}',
      stderr: "",
    });
    expect(
      await invoke(
        ["memory", "index", "--root", root, "--project-id", "p", "--clear"],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Cleared persistent memory index",
      stderr: "",
    });
    expect(await fs.exists(`${root}/.aif/memory/index.json`)).toBe(false);
    expect(
      await invoke(
        ["memory", "index", "--root", root, "--clear"],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Cleared persistent memory index",
      stderr: "",
    });
  });
});
