import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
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

async function brokenCatalogRoot(): Promise<string> {
  const catalogCopy = await mkdtemp(
    join(tmpdir(), "intentloom-checkpoint-catalog-"),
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

describe("checkpoint command precedence characterization", () => {
  it("keeps parser errors ahead of identifier checks and ignores a broken catalog", async () => {
    const fs = createMemoryFileSystem();
    const broken = await brokenCatalogRoot();

    expect(
      await invoke(["checkpoint", "create", "--unknown"], fs, broken),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unknown option: --unknown",
    });
    expect(
      await invoke(
        ["checkpoint", "create", "task-positional", "--root", "/project"],
        fs,
        broken,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unexpected argument: task-positional",
    });
    expect(await invoke(["checkpoint", "create"], fs, broken)).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "checkpoint create requires --task-id <id>",
    });
    expect(
      await invoke(
        ["checkpoint", "list", "--root", "/empty", "--json"],
        fs,
        broken,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "[]",
      stderr: "",
    });
  });

  it("keeps identifier flags, last-value wins, and the args[2] fallback", async () => {
    const root = "/project/checkpoint-ids";
    const fs = createMemoryFileSystem();

    const created = JSON.parse(
      (
        await invoke(
          [
            "checkpoint",
            "create",
            "--id",
            "ignored-id",
            "--task-id",
            "first",
            "--task-id",
            "second",
            "--root",
            root,
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { taskId: string; id: string };
    expect(created.taskId).toBe("second");

    expect(
      await invoke(["checkpoint", "create", "--root", root], fs),
    ).toMatchObject({
      exitCode: 0,
      stderr: "",
    });
    expect(
      (await invoke(["checkpoint", "list", "--root", root, "--json"], fs))
        .stdout,
    ).toContain('"taskId": "--root"');

    expect(await invoke(["checkpoint", "pause"], fs)).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "checkpoint pause requires --id <id>",
    });
    expect(await invoke(["checkpoint", "pause", "--root", root], fs)).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "Task checkpoint not found: --root",
    });
    expect(
      await invoke(
        ["checkpoint", "pause", "--root", root, "--task-id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "Task checkpoint not found: --root",
    });
    expect(
      await invoke(
        ["checkpoint", "redirect", "--new-intent", "only-intent"],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "Task checkpoint not found: --new-intent",
    });
    expect(
      await invoke(["checkpoint", "redirect", "--id", created.id], fs),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "checkpoint redirect requires --id <id> and --new-intent <intent>",
    });
    expect(await invoke(["checkpoint", "delete"], fs)).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "checkpoint delete requires --id <id>",
    });
  });

  it("isolates checkpoints by --root and still writes under --dry-run", async () => {
    const fs = createMemoryFileSystem();
    const created = JSON.parse(
      (
        await invoke(
          [
            "checkpoint",
            "create",
            "--root",
            "/iso-a",
            "--task-id",
            "task-iso",
            "--dry-run",
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { id: string };

    expect(
      [...fs.files.keys()].some((path) =>
        path.startsWith("/iso-a/.aif/memory/checkpoints/"),
      ),
    ).toBe(true);
    expect(
      await invoke(["checkpoint", "list", "--root", "/iso-b"], fs),
    ).toEqual({
      exitCode: 0,
      stdout: "",
      stderr: "",
    });
    expect(
      await invoke(
        ["checkpoint", "pause", "--root", "/iso-b", "--id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: `Task checkpoint not found: ${created.id}`,
    });
    expect(
      await invoke(
        [
          "checkpoint",
          "list",
          "--root",
          "/iso-a",
          "--task-id",
          "task-iso",
          "--json",
        ],
        fs,
      ),
    ).toMatchObject({ exitCode: 0, stderr: "" });
  });

  it("keeps cancelled resume and missing pause as exit 2", async () => {
    const root = "/project/checkpoint-lifecycle";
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
            "task-cancel",
            "--json",
          ],
          fs,
        )
      ).stdout,
    ) as { id: string };

    expect(
      await invoke(
        ["checkpoint", "cancel", "--root", root, "--id", created.id],
        fs,
      ),
    ).toMatchObject({ exitCode: 0 });
    expect(
      await invoke(
        ["checkpoint", "resume", "--root", root, "--id", created.id],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: `Cannot resume cancelled task checkpoint: ${created.id}`,
    });
    expect(
      await invoke(
        ["checkpoint", "pause", "--root", root, "--id", "missing-checkpoint"],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "Task checkpoint not found: missing-checkpoint",
    });
  });
});
