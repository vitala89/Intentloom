import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  initProject,
  listNeutronSubagentTasks,
} from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

async function invoke(
  args: readonly string[],
  fileSystem: ReturnType<typeof createMemoryFileSystem>,
  catalog = catalogRoot,
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot: catalog, fileSystem },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout: stdout.join(""), stderr: stderr.join("") };
}

async function preparedProject(root: string) {
  const fs = createMemoryFileSystem();
  await initProject({ root, adapters: ["codex"], catalogRoot }, fs);
  return fs;
}

async function brokenCatalogRoot(): Promise<string> {
  const catalogCopy = await mkdtemp(
    join(tmpdir(), "intentloom-neutron-catalog-"),
  );
  await cp(resolve("catalog"), join(catalogCopy, "catalog"), {
    recursive: true,
  });
  await cp(resolve("profiles"), join(catalogCopy, "profiles"), {
    recursive: true,
  });
  const schemaPath = join(
    catalogCopy,
    "catalog/schemas/aif-config.schema.json",
  );
  const schema = JSON.parse(await readFile(schemaPath, "utf8"));
  schema.properties.profile = { $ref: "#/$defs/missing" };
  await writeFile(schemaPath, JSON.stringify(schema), "utf8");
  return join(catalogCopy, "catalog");
}

describe("neutron command precedence characterization", () => {
  it("keeps parser errors ahead of catalog errors and catalog errors ahead of nested-action errors", async () => {
    const root = "/project";
    const fs = await preparedProject(root);
    const brokenRoot = await brokenCatalogRoot();

    expect(
      await invoke(["neutron", "sync", "--unknown-flag"], fs, brokenRoot),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unknown option: --unknown-flag",
    });
    expect(
      await invoke(["neutron", "subagent", "--root", root], fs, brokenRoot),
    ).toMatchObject({
      exitCode: 3,
      stdout: "",
    });
    expect(
      (
        await invoke(
          ["neutron", "subagent", "unknown", "--root", root],
          fs,
          brokenRoot,
        )
      ).stderr,
    ).toContain("Intentloom schema catalog validation failed");
    expect(
      (
        await invoke(
          ["neutron", "subagent", "unknown", "--root", root],
          fs,
          brokenRoot,
        )
      ).stderr,
    ).not.toContain("task identifier is required");
    expect(
      await invoke(["neutron", "sync", "--root", root], fs, brokenRoot),
    ).toMatchObject({ exitCode: 3, stdout: "" });
  });

  it("keeps identifier, input, role, conversation, and project isolation defaults", async () => {
    const firstRoot = "/project-a";
    const secondRoot = "/project-b";
    const fs = createMemoryFileSystem();
    await initProject(
      { root: firstRoot, adapters: ["codex"], catalogRoot },
      fs,
    );
    await initProject(
      { root: secondRoot, adapters: ["codex"], catalogRoot },
      fs,
    );

    const spawned = JSON.parse(
      (
        await invoke(
          [
            "neutron",
            "subagent",
            "spawn",
            "--input",
            "from-input",
            "--content",
            "from-content",
            "--project-id",
            "ignored-id",
            "--conversation-id",
            "conv-a",
            "--role",
            "test-runner",
            "--root",
            firstRoot,
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { id: string; projectId: string; taskInput: string; role: string };

    expect(spawned).toMatchObject({
      projectId: "project-local",
      taskInput: "from-input",
      role: "test-runner",
    });
    expect(
      JSON.parse(
        (
          await invoke(
            [
              "neutron",
              "subagent",
              "spawn",
              "--content",
              "from-content",
              "--conversation-id",
              "conv-b",
              "--root",
              firstRoot,
              "--json",
            ],
            fs,
          )
        ).stdout,
      ).taskInput,
    ).toBe("from-content");

    expect(
      JSON.parse(
        (
          await invoke(
            [
              "neutron",
              "subagent",
              "get",
              "--task-id",
              spawned.id,
              "--id",
              "other-id",
              "--root",
              firstRoot,
              "--json",
            ],
            fs,
          )
        ).stdout,
      ).id,
    ).toBe(spawned.id);
    expect(
      JSON.parse(
        (
          await invoke(
            [
              "neutron",
              "subagent",
              "get",
              "--id",
              spawned.id,
              "--root",
              firstRoot,
              "--json",
            ],
            fs,
          )
        ).stdout,
      ).id,
    ).toBe(spawned.id);

    const filtered = JSON.parse(
      (
        await invoke(
          [
            "neutron",
            "subagent",
            "list",
            "--conversation-id",
            "conv-a",
            "--root",
            firstRoot,
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as Array<{ conversationId: string }>;
    expect(filtered).toHaveLength(1);
    expect(filtered[0]?.conversationId).toBe("conv-a");

    expect(
      await invoke(
        [
          "neutron",
          "subagent",
          "get",
          "--task-id",
          spawned.id,
          "--root",
          secondRoot,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr: `Neutron subagent task ${spawned.id} not found\n`,
    });
    expect(
      JSON.parse(
        (
          await invoke(
            ["neutron", "subagent", "list", "--root", secondRoot, "--json"],
            fs,
          )
        ).stdout,
      ),
    ).toEqual([]);
    expect(
      JSON.parse(
        (await invoke(["neutron", "sync", "--root", secondRoot, "--json"], fs))
          .stdout,
      ).subagentTasksCount,
    ).toBe(0);
  });

  it("uses the injected filesystem and keeps spawn writes local to that root", async () => {
    const root = "/project";
    const fs = await preparedProject(root);
    const before = new Set(await fs.list(root));

    expect(
      (
        await invoke(
          [
            "neutron",
            "subagent",
            "spawn",
            "--dry-run",
            "--input",
            "persist",
            "--root",
            root,
            "--json",
          ],
          fs,
        )
      ).exitCode,
    ).toBe(0);
    const tasks = await listNeutronSubagentTasks({ root }, fs);
    expect(tasks).toHaveLength(1);
    expect(tasks[0]?.taskInput).toBe("persist");
    expect(
      [...(await fs.list(root))].some((path) =>
        path.includes(".aif/neutron/subagents/"),
      ),
    ).toBe(true);

    const afterSpawn = new Set(await fs.list(root));
    expect(
      (await invoke(["neutron", "sync", "--root", root, "--json"], fs))
        .exitCode,
    ).toBe(0);
    expect(new Set(await fs.list(root))).toEqual(afterSpawn);
    expect(afterSpawn.size).toBeGreaterThan(before.size);

    expect(
      await invoke(
        [
          "neutron",
          "subagent",
          "spawn",
          "--role",
          "invalid-role",
          "--root",
          root,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "invalid neutron subagent role 'invalid-role'",
    });
    expect(await listNeutronSubagentTasks({ root }, fs)).toHaveLength(1);
  });
});
