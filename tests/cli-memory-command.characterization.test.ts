import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  initProject,
  proposePersistentMemory,
} from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

async function brokenCatalogRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "intentloom-memory-catalog-"));
  await cp(resolve("catalog"), join(root, "catalog"), { recursive: true });
  await cp(resolve("profiles"), join(root, "profiles"), { recursive: true });
  const schemaPath = join(root, "catalog/schemas/aif-config.schema.json");
  const schema = JSON.parse(await readFile(schemaPath, "utf8"));
  schema.properties.profile = { $ref: "#/$defs/missing" };
  await writeFile(schemaPath, JSON.stringify(schema), "utf8");
  return join(root, "catalog");
}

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

async function proposedItem(
  fs: ReturnType<typeof createMemoryFileSystem>,
  root: string,
  id = "mem-item",
) {
  return proposePersistentMemory(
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
}

describe("memory command characterization", () => {
  it("prints exact procedural summary and inspect text", async () => {
    const { root, dependencies } = await preparedProject();
    expect(
      await invoke(["memory", "summary", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Procedural Memory Summary:\n- Total Proposals: 0\n- Active Skills: 0\n- Evaluations: 0 (Pass Rate: 100%)\n- Lock Status: unverified",
      stderr: "",
    });
    expect(
      await invoke(["memory", "inspect", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Procedural Memory Inspection:\n- Total Proposals: 0\n- Active Skills: 0\n- Evaluation Pass Rate: 100%\n- Lock Status: unverified\n\nIssues (1):\n  - Extension lock file .aif/memory/lock.json is missing",
      stderr: "",
    });
  });

  it("prints exact lifecycle text and keeps classification on list", async () => {
    const { fs, root, dependencies } = await preparedProject();
    expect(
      await invoke(["memory", "list", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: "",
      stderr: "",
    });
    await proposedItem(fs, root);
    expect(
      await invoke(["memory", "list", "--root", root], dependencies),
    ).toEqual({
      exitCode: 0,
      stdout: "[mem-item] proposed working-context",
      stderr: "",
    });
    expect(
      await invoke(
        ["memory", "review", "--root", root, "--id", "mem-item"],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "[mem-item] proposed\nmemory content",
      stderr: "",
    });
    expect(
      await invoke(
        [
          "memory",
          "propose",
          "--root",
          root,
          "--json-input",
          JSON.stringify({
            id: "proposed-cli",
            projectId: "p",
            classification: "working-context",
            content: "proposal body",
            provenance: "cli",
          }),
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Proposed persistent memory [proposed-cli]",
      stderr: "",
    });
  });

  it("requires approval and evidence before accept and redacts forgotten content", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await proposedItem(fs, root);
    expect(
      await invoke(
        ["memory", "accept", "--root", root, "--id", "mem-item"],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory accept requires --id, --approved-by, and --evidence",
    });
    expect(
      await invoke(
        [
          "memory",
          "accept",
          "--root",
          root,
          "--id",
          "mem-item",
          "--approved-by",
          "maintainer",
          "--evidence",
          "review",
        ],
        dependencies,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Accepted persistent memory [mem-item]",
      stderr: "",
    });
    const forgotten = await invoke(
      ["memory", "forget", "--root", root, "--id", "mem-item", "--json"],
      dependencies,
    );
    expect(forgotten.exitCode).toBe(0);
    expect(JSON.parse(forgotten.stdout)).toMatchObject({
      id: "mem-item",
      lifecycleState: "deleted",
      content: "[REDACTED]",
    });
  });

  it("falls back to args[2] when --id is absent", async () => {
    const { fs, root, dependencies } = await preparedProject();
    await proposedItem(fs, root);
    expect(
      await invoke(["memory", "review"], { catalogRoot, fileSystem: fs }),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory review requires --id <id>",
    });
    expect(
      await invoke(["memory", "review", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "memory id must be a safe identifier",
    });
    expect(
      await invoke(
        [
          "memory",
          "review",
          "--root",
          root,
          "--id",
          "missing",
          "--id",
          "mem-item",
        ],
        dependencies,
      ),
    ).toMatchObject({
      exitCode: 0,
      stdout: "[mem-item] proposed\nmemory content",
    });
  });

  it("reports parser errors before catalog errors and catalog errors before required flags", async () => {
    const { fs, root } = await preparedProject();
    const brokenRoot = await brokenCatalogRoot();
    expect(
      await invoke(["memory", "review", "--unknown-flag"], {
        catalogRoot: brokenRoot,
        fileSystem: fs,
      }),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unknown option: --unknown-flag",
    });
    expect(
      await invoke(["memory", "review", "--root", root], {
        catalogRoot: brokenRoot,
        fileSystem: fs,
      }),
    ).toEqual({
      exitCode: 3,
      stdout: "",
      stderr:
        "Intentloom schema catalog validation failed: aif-config.schema.json [schema-catalog-invalid]",
    });
    expect(
      await invoke(["memory", "accept", "--root", root], {
        catalogRoot: brokenRoot,
        fileSystem: fs,
      }),
    ).toMatchObject({ exitCode: 3 });
    expect(
      await invoke(["memory", "index", "--root", root], {
        catalogRoot: brokenRoot,
        fileSystem: fs,
      }),
    ).toMatchObject({ exitCode: 3 });
  });

  it("returns silent exit 3 when review cannot find the item", async () => {
    const { root, dependencies } = await preparedProject();
    expect(
      await invoke(
        ["memory", "review", "--root", root, "--id", "missing-review"],
        dependencies,
      ),
    ).toEqual({ exitCode: 3, stdout: "", stderr: "" });
  });
});
