import { cp, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { createMemoryFileSystem } from "@intentloom/application";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const tempDirs: string[] = [];

async function brokenCatalogRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "intentloom-session-catalog-"));
  tempDirs.push(root);
  await cp(resolve("catalog"), join(root, "catalog"), { recursive: true });
  await cp(resolve("profiles"), join(root, "profiles"), { recursive: true });
  const schemaPath = join(root, "catalog/schemas/aif-config.schema.json");
  const schema = JSON.parse(await readFile(schemaPath, "utf8"));
  schema.properties.profile = { $ref: "#/$defs/missing" };
  await writeFile(schemaPath, JSON.stringify(schema), "utf8");
  return join(root, "catalog");
}

async function invoke(
  args: readonly string[],
  fileSystem = createMemoryFileSystem(),
  dependencies: { catalogRoot: string; fileSystem?: unknown } = {
    catalogRoot,
    fileSystem,
  },
) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(args, dependencies as never, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return { exitCode, stdout: stdout.join("\n"), stderr: stderr.join("\n") };
}

afterEach(async () => {
  await Promise.all(
    tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })),
  );
});

describe("session command failure characterization", () => {
  it("keeps parser failures, required IDs, and catalog order on exit 2 or 3", async () => {
    expect(await invoke(["session", "archive"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "session requires start, close, list, get, delete, or export subcommand",
    });
    expect(
      await invoke(["session", "get", "ITEM_ID", "--root", "/project"]),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unexpected argument: ITEM_ID",
    });
    expect(await invoke(["session", "get", "--root", "/project"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "session get requires session ID (--id or positional argument)",
    });
    expect(await invoke(["session", "close", "--root", "/project"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "session close requires session ID (--id or positional argument)",
    });
    expect(await invoke(["session", "delete", "--root", "/project"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "session delete requires session ID (--id or positional argument)",
    });
    expect(await invoke(["session", "export", "--root", "/project"])).toEqual({
      exitCode: 2,
      stdout: "",
      stderr:
        "session export requires session ID (--id or positional argument)",
    });
    const brokenRoot = await brokenCatalogRoot();
    expect(
      await invoke(
        ["session", "list", "--unknown-flag"],
        createMemoryFileSystem(),
        {
          catalogRoot: brokenRoot,
        },
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "unknown option: --unknown-flag",
    });
    const fs = createMemoryFileSystem();
    const catalogFailure = await invoke(
      ["session", "list", "--root", "/project"],
      fs,
      { catalogRoot: brokenRoot, fileSystem: fs },
    );
    expect(catalogFailure.exitCode).toBe(3);
    expect(catalogFailure.stdout).toBe("");
    expect(catalogFailure.stderr).toContain(
      "Intentloom schema catalog validation failed",
    );
  });

  it("keeps missing-session, isolation, delete, and export containment behavior", async () => {
    const fs = createMemoryFileSystem();
    const rootA = "/project/session-a";
    const rootB = "/project/session-b";
    await invoke(
      [
        "session",
        "start",
        "--id",
        "sess-isolated",
        "--task",
        "stay here",
        "--root",
        rootA,
      ],
      fs,
    );

    expect(
      await invoke(
        ["session", "get", "--id", "sess-isolated", "--root", rootB],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "agent session not found: sess-isolated",
    });
    expect(await invoke(["session", "list", "--root", rootB], fs)).toEqual({
      exitCode: 0,
      stdout: "Agent Sessions (0):",
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "delete", "--id", "sess-isolated", "--root", rootB],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Deleted agent session: sess-isolated",
      stderr: "",
    });
    expect(
      await invoke(
        ["session", "get", "--id", "sess-isolated", "--root", rootA],
        fs,
      ),
    ).toMatchObject({ exitCode: 0, stderr: "" });
    expect(
      await invoke(
        [
          "session",
          "get",
          "--id",
          "missing-session",
          "--root",
          rootA,
          "--json",
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "agent session not found: missing-session",
    });
    expect(
      await invoke(
        [
          "session",
          "export",
          "--id",
          "sess-isolated",
          "--output",
          "../escape.json",
          "--root",
          rootA,
        ],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path traversal: ../escape.json",
    });
    expect(await fs.exists("/project/escape.json")).toBe(false);
    expect(
      await invoke(
        ["session", "get", "--id", "../../../../outside", "--root", rootA],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path traversal: .aif/memory/sessions/../../../../outside.json",
    });
    expect(
      await invoke(
        ["session", "start", "--id", "../../../../outside", "--root", rootA],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path traversal: .aif/memory/sessions/../../../../outside.json",
    });
    expect(
      await invoke(
        ["session", "delete", "--id", "../../../../outside", "--root", rootA],
        fs,
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "path traversal: .aif/memory/sessions/../../../../outside.json",
    });
    expect(
      await invoke(
        ["session", "delete", "--id", "missing-delete", "--root", rootA],
        fs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout: "Deleted agent session: missing-delete",
      stderr: "",
    });
  });
});
