import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { createMemoryFileSystem, initProject } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");

async function brokenCatalogRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "intentloom-workspace-catalog-"));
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

describe("workspace command failure characterization", () => {
  it("reports parser errors before catalog errors and keeps invalid mode exit 2", async () => {
    const brokenRoot = await brokenCatalogRoot();
    expect(
      await invoke(["workspace", "list", "--unknown-flag"], {
        catalogRoot: brokenRoot,
      }),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unknown option: --unknown-flag",
    });
    const { root, dependencies } = await preparedProject();
    expect(
      await invoke(
        ["workspace", "start", "--mode", "bad", "--root", root],
        dependencies,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "invalid workspace mode 'bad'",
    });
    expect(
      await invoke(["workspace", "append", "--root", root], dependencies),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "Conversation  not found",
    });
  });

  it("returns exit code 3 for a broken schema catalog after a valid parse", async () => {
    const brokenRoot = await brokenCatalogRoot();
    const { fs, root } = await preparedProject();
    const result = await invoke(["workspace", "list", "--root", root], {
      catalogRoot: brokenRoot,
      fileSystem: fs,
    });
    expect(result.exitCode).toBe(3);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain(
      "Intentloom schema catalog validation failed",
    );
  });
});
