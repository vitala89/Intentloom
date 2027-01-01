import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  planPackUpdate,
} from "@intentloom/application";
import { stableStringify } from "@intentloom/core/adoption";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const root = "/project";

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
    join(tmpdir(), "intentloom-update-catalog-"),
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

describe("update command precedence characterization", () => {
  it("lets --plan win over --apply and keeps the last --apply value", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const planWins = await invoke(
      ["update", "--plan", "--apply", "missing-plan.json", root],
      fs,
    );
    expect(planWins.exitCode).toBe(0);
    expect(planWins.stderr).toBe("");
    expect(
      planWins.stdout.startsWith("Adoption Plan: duty-watch (v1.1.0)\n"),
    ).toBe(true);

    const applyFs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const plan = await planPackUpdate({ root }, applyFs);
    applyFs.files.set(`${root}/plan.json`, stableStringify(plan));
    expect(
      await invoke(
        ["update", "--apply", "missing.json", "--apply", "plan.json", root],
        applyFs,
      ),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Pack update apply status: success\nApplied operations: 2\nCreated files: 1\nUpdated files: 0\n",
      stderr: "",
    });
  });

  it("reports parser errors before catalog bootstrap and catalog errors before apply", async () => {
    const broken = await brokenCatalogRoot();
    const parser = await invoke(
      ["update", "--unknown-flag"],
      createMemoryFileSystem(),
      broken,
    );
    expect(parser.exitCode).toBe(2);
    expect(parser.stderr).toContain("unknown option: --unknown-flag");
    expect(parser.stderr).not.toContain(
      "Intentloom schema catalog validation failed",
    );

    const applyCatalog = await invoke(
      ["update", "--apply", "missing-plan.json", root],
      createMemoryFileSystem({ [`${root}/DUTY_WATCH.md`]: "duty watch log" }),
      broken,
    );
    expect(applyCatalog.exitCode).toBe(3);
    expect(applyCatalog.stderr).toContain(
      "Intentloom schema catalog validation failed",
    );
    expect(applyCatalog.stderr).not.toContain("Update plan file not found");
  });

  it("lets plan and standard update succeed with invalid metadata", async () => {
    const planFs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
      [`${root}/.aif/config.yaml`]: "private-value: [",
    });
    const plan = await invoke(["update", "--plan", root], planFs);
    expect(plan.exitCode).toBe(0);
    expect(plan.stdout.startsWith("Adoption Plan: duty-watch (v1.1.0)\n")).toBe(
      true,
    );
    expect(plan.stdout).not.toContain("private-value");

    const standard = await invoke(
      ["update", "--root", root, "--task", "meta-task", "--json"],
      createMemoryFileSystem({
        [`${root}/.aif/config.yaml`]: "private-value: [",
      }),
    );
    expect(standard.exitCode).toBe(0);
    expect(standard.stderr).toBe("");
    expect(JSON.parse(standard.stdout)).toContain("meta-task");
    expect(standard.stdout).not.toContain("private-value");
  });

  it("ignores --strict on apply and still uses the injected filesystem", async () => {
    const fs = createMemoryFileSystem({
      [`${root}/DUTY_WATCH.md`]: "duty watch log",
    });
    const plan = await planPackUpdate({ root }, fs);
    fs.files.set(`${root}/plan.json`, stableStringify(plan));

    expect(
      await invoke(["update", "--apply", "plan.json", root, "--strict"], fs),
    ).toEqual({
      exitCode: 0,
      stdout:
        "Pack update apply status: success\nApplied operations: 2\nCreated files: 1\nUpdated files: 0\n",
      stderr: "",
    });
    expect(fs.files.has(`${root}/AGENT_START_HERE.md`)).toBe(true);
  });

  it("keeps standard adapter validation and the missing-task error", async () => {
    expect(
      await invoke(
        ["update", "--task", "adapter-task", "--adapters", "not-an-adapter"],
        createMemoryFileSystem(),
      ),
    ).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "invalid --adapters value",
    });
    expect(await invoke(["update"], createMemoryFileSystem())).toEqual({
      exitCode: 2,
      stdout: "",
      stderr: "task identifier is required",
    });
  });
});
