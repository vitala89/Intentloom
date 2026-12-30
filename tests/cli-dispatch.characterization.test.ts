import { readFileSync } from "node:fs";
import { cp, mkdtemp, readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { INTENTLOOM_VERSION } from "@intentloom/core";
import { runDoctorCommand } from "../packages/cli/src/commands/doctor/doctor-command.js";
import { runPlanCommand } from "../packages/cli/src/commands/plan/plan-command.js";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

vi.mock(import("../packages/cli/src/commands/doctor/doctor-command.js"), {
  spy: true,
});
vi.mock(import("../packages/cli/src/commands/plan/plan-command.js"), {
  spy: true,
});

const catalogRoot = resolve("catalog");
const usage = readFileSync(
  resolve("tests/fixtures/cli/dispatch-usage.txt"),
  "utf8",
);
const frozenUsage = usage.endsWith("\n") ? usage.slice(0, -1) : usage;

async function invoke(
  args: readonly string[],
  catalog = catalogRoot,
): Promise<{
  exitCode: number;
  stdout: string[];
  stderr: string[];
}> {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot: catalog },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

async function brokenCatalogRoot(): Promise<string> {
  const root = await mkdtemp(join(tmpdir(), "intentloom-dispatch-catalog-"));
  await cp(resolve("catalog"), join(root, "catalog"), { recursive: true });
  await cp(resolve("profiles"), join(root, "profiles"), { recursive: true });
  const schemaPath = join(root, "catalog/schemas/aif-config.schema.json");
  const schema = JSON.parse(await readFile(schemaPath, "utf8"));
  schema.properties.profile = { $ref: "#/$defs/missing" };
  await writeFile(schemaPath, JSON.stringify(schema), "utf8");
  return join(root, "catalog");
}

describe("CLI dispatch characterization", () => {
  afterEach(() => {
    vi.mocked(runDoctorCommand).mockReset();
    vi.mocked(runPlanCommand).mockReset();
  });

  it.each([
    { args: ["--version", "--help"] },
    { args: ["--help", "--version"] },
    { args: ["doctor", "--version"] },
  ])(
    "lets --version win over help and commands for $args",
    async ({ args }) => {
      const result = await invoke(args);
      expect(result.exitCode).toBe(0);
      expect(result.stdout).toEqual([INTENTLOOM_VERSION]);
      expect(result.stderr).toEqual([]);
    },
  );

  it("prints usage when --help appears after a command", async () => {
    const result = await invoke(["plan", "--help"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toEqual([frozenUsage]);
    expect(result.stderr).toEqual([]);
  });

  it("routes plan instead of treating it as an unknown command", async () => {
    const result = await invoke(["plan", "--unknown-flag"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr.join("\n")).toContain(
      "unknown option: --unknown-flag",
    );
    expect(result.stderr).not.toEqual([frozenUsage]);
  });

  it("routes doctor instead of treating it as an unknown command", async () => {
    const result = await invoke(["doctor", "--unknown-flag"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr.join("\n")).toContain(
      "unknown option: --unknown-flag",
    );
    expect(result.stderr).not.toEqual([frozenUsage]);
  });

  it("maps an awaited schema catalog failure to stderr and exit 3", async () => {
    const brokenRoot = await brokenCatalogRoot();
    const human = await invoke(
      ["plan", "--task", "dispatch-catalog"],
      brokenRoot,
    );
    expect(human.exitCode).toBe(3);
    expect(human.stdout).toEqual([]);
    expect(human.stderr).toEqual([
      "Intentloom schema catalog validation failed: aif-config.schema.json [schema-catalog-invalid]",
    ]);

    const json = await invoke(
      ["plan", "--task", "dispatch-catalog", "--json"],
      brokenRoot,
    );
    expect(json.exitCode).toBe(3);
    expect(json.stdout).toEqual([]);
    expect(json.stderr).toEqual([
      JSON.stringify(
        {
          status: "invalid",
          errorCode: "schema-catalog-invalid",
          schemaFile: "aif-config.schema.json",
        },
        null,
        2,
      ),
    ]);
  });

  it("keeps doctor schema catalog failures on the doctor channel", async () => {
    const brokenRoot = await brokenCatalogRoot();
    const result = await invoke(["doctor", "--root", "."], brokenRoot);
    expect(result.exitCode).toBe(3);
    expect(result.stdout).toEqual([
      "Intentloom schema catalog validation failed: aif-config.schema.json [schema-catalog-invalid]",
    ]);
    expect(result.stderr).toEqual([]);
  });

  it("maps a synchronous unknown-command throw to usage and exit 2", async () => {
    const result = await invoke(["not-a-command"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual([frozenUsage]);
  });

  it("maps an awaited harness parser rejection to stderr and exit 2", async () => {
    const result = await invoke(["harness"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr.join("\n")).toContain(
      "Usage: intentloom harness <inspect|replay>",
    );
  });

  it("invokes a later awaited command before the next microtask", async () => {
    let invoked = false;
    vi.mocked(runPlanCommand).mockImplementation(async () => {
      invoked = true;
      return 0;
    });
    const pending = runCli(
      ["plan", "--task", "dispatch-timing"],
      { catalogRoot },
      { stdout: () => undefined, stderr: () => undefined },
    );
    expect(invoked).toBe(true);
    await expect(pending).resolves.toBe(0);
  });

  it("maps a synchronous throw from a matched route to exit 2", async () => {
    vi.mocked(runDoctorCommand).mockImplementation(() => {
      throw new Error("doctor sync throw");
    });
    const result = await invoke(["doctor", "--root", "."]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["doctor sync throw"]);
  });

  it("maps an awaited plan rejection to stderr and exit 2", async () => {
    vi.mocked(runPlanCommand).mockRejectedValue(new Error("plan rejected"));
    const result = await invoke(["plan", "--task", "dispatch-reject"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["plan rejected"]);
  });

  it("leaves an unawaited doctor rejection unmapped", async () => {
    vi.mocked(runDoctorCommand).mockRejectedValue(new Error("doctor rejected"));
    await expect(
      runCli(
        ["doctor", "--root", "."],
        { catalogRoot },
        { stdout: () => undefined, stderr: () => undefined },
      ),
    ).rejects.toThrow("doctor rejected");
  });
});
