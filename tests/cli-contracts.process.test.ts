import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { mkdtemp, mkdir, readdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { INTENTLOOM_VERSION } from "@intentloom/core";
import { resolvePackedCliEntry, runPackedCli } from "./helpers/packed-cli.js";

const repositoryRoot = resolve(".");
const windows = process.platform === "win32";
const processTestTimeout = windows ? 15_000 : 5_000;
const packedSetupHookTimeout = windows ? 90_000 : 30_000;
const command = (name: string) => (windows ? `${name}.cmd` : name);
const packedUsage = readFileSync(
  resolve("tests/fixtures/cli/dispatch-usage.txt"),
  "utf8",
);
let packRoot: string;
let packedCliEntry: string;
let runtime: string;

function aif(args: string[]) {
  return runPackedCli(packedCliEntry, args, runtime);
}

function localTestEndpoint(parent: string, suffix: string): string {
  if (windows) {
    return `\\\\.\\pipe\\intentloom-packed-doctor-${suffix}-${process.pid}-${randomUUID()}`;
  }
  return join(parent, "daemon.sock");
}

beforeAll(async () => {
  execFileSync(command("pnpm"), ["build"], {
    cwd: repositoryRoot,
    stdio: "pipe",
    shell: windows,
  });
  packRoot = await mkdtemp(join(tmpdir(), "intentloom-cli-contracts-"));
  execFileSync(
    command("pnpm"),
    ["--filter", "./packages/cli", "pack", "--pack-destination", packRoot],
    { cwd: repositoryRoot, stdio: "pipe", shell: windows },
  );
  const tarball = join(
    packRoot,
    (await readdir(packRoot)).find((entry) => entry.endsWith(".tgz"))!,
  );
  runtime = join(packRoot, "runtime");
  await mkdir(runtime);
  execFileSync(
    command("npm"),
    [
      "install",
      "--cache",
      join(packRoot, "npm-cache"),
      "--ignore-scripts",
      "--no-audit",
      "--no-fund",
      tarball,
    ],
    { cwd: runtime, stdio: "pipe", shell: windows },
  );
  packedCliEntry = resolvePackedCliEntry(runtime);
}, packedSetupHookTimeout);

afterAll(async () => {
  await rm(packRoot, { recursive: true, force: true });
});

describe("packed CLI process contracts", () => {
  it("prints frozen help, version, and unknown-command contracts", () => {
    const help = aif(["--help"]);
    expect(help.status).toBe(0);
    expect(help.stdout).toBe(packedUsage);
    expect(help.stderr).toBe("");

    const version = aif(["--version"]);
    expect(version.status).toBe(0);
    expect(version.stdout).toBe(`${INTENTLOOM_VERSION}\n`);
    expect(version.stderr).toBe("");

    const unknown = aif(["not-a-command"]);
    expect(unknown.status).toBe(2);
    expect(unknown.stdout).toBe("");
    expect(unknown.stderr).toBe(packedUsage);
  });

  it(
    "locks packed doctor human, JSON, and read-only contracts",
    async () => {
      const root = join(packRoot, "healthy-doctor");
      await mkdir(root);
      expect(aif(["init", "--root", root, "--adapters", "codex"]).status).toBe(
        0,
      );
      const before = await readdir(root, { recursive: true });

      const human = aif(["doctor", "--root", root]);
      expect(human.status).toBe(0);
      expect(human.stderr).toBe("");
      expect(human.stdout).toContain(
        "warning product-documentation-missing docs/",
      );
      expect(human.stdout).toContain("installation-healthy");

      const json = aif(["doctor", "--root", root, "--json"]);
      expect(json.status).toBe(0);
      expect(json.stderr).toBe("");
      expect(Object.keys(JSON.parse(json.stdout) as object)).toEqual([
        "changes",
        "diagnostics",
        "findings",
        "errors",
      ]);
      expect(await readdir(root, { recursive: true })).toEqual(before);
    },
    processTestTimeout,
  );

  it("fails packed daemon doctor without starting a daemon", async () => {
    const root = join(packRoot, "missing-daemon");
    const tokenFile = join(packRoot, "missing-daemon-token");
    const endpoint = localTestEndpoint(packRoot, "missing");
    await mkdir(root);
    await writeFile(tokenFile, "q".repeat(32), { mode: 0o600 });
    const before = await readdir(packRoot);

    const result = aif([
      "doctor",
      "--root",
      root,
      "--daemon-endpoint",
      endpoint,
      "--daemon-token-file",
      tokenFile,
    ]);

    expect(result.status).toBe(2);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe("daemon connection failed\n");
    expect(existsSync(endpoint)).toBe(false);
    expect(await readdir(packRoot)).toEqual(before);
  });
});
