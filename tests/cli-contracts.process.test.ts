import { execFile, execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import {
  chmod,
  mkdtemp,
  mkdir,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { promisify } from "node:util";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { INTENTLOOM_VERSION } from "@intentloom/core";
import {
  doctorProject,
  initProject,
  nodeFileSystem,
} from "../packages/application/src/index.js";
import { startLocalDaemon } from "../packages/daemon/src/index.js";
import { createDoctorRequest } from "@intentloom/protocol";
import { resolvePackedCliEntry, runPackedCli } from "./helpers/packed-cli.js";

const execute = promisify(execFile);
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

async function aifAsync(args: string[]) {
  try {
    const result = await execute(process.execPath, [packedCliEntry, ...args], {
      cwd: runtime,
      encoding: "utf8",
    });
    return { status: 0, stdout: result.stdout, stderr: result.stderr };
  } catch (error) {
    const failure = error as {
      code?: number | string;
      stdout?: string;
      stderr?: string;
    };
    return {
      status: typeof failure.code === "number" ? failure.code : 1,
      stdout: failure.stdout ?? "",
      stderr: failure.stderr ?? "",
    };
  }
}

async function snapshot(root: string) {
  const entries = (await readdir(root, { recursive: true })).sort();
  return Promise.all(
    entries.map(async (entry) => {
      try {
        return [entry, await readFile(join(root, entry), "utf8")] as const;
      } catch {
        return [entry, null] as const;
      }
    }),
  );
}

async function applicationDoctor(
  doctorRequest: ReturnType<typeof createDoctorRequest>,
) {
  const report = await doctorProject(
    {
      root: doctorRequest.params.root,
      profile: doctorRequest.params.profile,
      adapters: doctorRequest.params.adapters as ["codex"],
      catalogRoot: resolve("catalog"),
    },
    nodeFileSystem,
  );
  return {
    findings: report.findings.map(
      ({ code, severity, category, path, message }) => ({
        code,
        severity,
        category,
        path,
        message,
      }),
    ),
    diagnostics: report.diagnostics,
    exitCode: report.findings.some((finding) => finding.severity === "error")
      ? (3 as const)
      : (0 as const),
  };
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

  it(
    "keeps packed live-daemon doctor equivalent and content-safe",
    async () => {
      const root = join(packRoot, "live-daemon-doctor");
      const tokenFile = join(packRoot, "live-daemon-token");
      const token = "p".repeat(32);
      await mkdir(root);
      await writeFile(tokenFile, token, { mode: 0o600 });
      await chmod(tokenFile, 0o600);
      await initProject(
        {
          root,
          profile: "generic",
          adapters: ["codex"],
          catalogRoot: resolve("catalog"),
        },
        nodeFileSystem,
      );
      const before = await snapshot(root);
      const endpoint = localTestEndpoint(packRoot, "live");
      const daemon = await startLocalDaemon({
        endpoint,
        sessionToken: token,
        doctor: applicationDoctor,
      });
      try {
        const direct = await aifAsync(["doctor", "--root", root, "--json"]);
        const remote = await aifAsync([
          "doctor",
          "--root",
          root,
          "--json",
          "--daemon-endpoint",
          endpoint,
          "--daemon-token-file",
          tokenFile,
        ]);
        const human = await aifAsync([
          "doctor",
          "--root",
          root,
          "--daemon-endpoint",
          endpoint,
          "--daemon-token-file",
          tokenFile,
        ]);

        expect(direct.status).toBe(0);
        expect(remote.status).toBe(direct.status);
        expect(human.status).toBe(direct.status);
        expect(direct.stderr).toBe("");
        expect(remote.stderr).toBe("");
        expect(human.stderr).toBe("");
        expect(direct.stdout).not.toContain(token);
        expect(remote.stdout).not.toContain(token);
        expect(human.stdout).not.toContain(token);
        expect(direct.stderr).not.toContain(token);
        expect(remote.stderr).not.toContain(token);

        const directResult = JSON.parse(direct.stdout) as {
          findings: Array<Record<string, unknown>>;
          diagnostics: unknown;
        };
        const daemonResult = JSON.parse(remote.stdout) as Record<
          string,
          unknown
        >;
        expect(Object.keys(daemonResult)).toEqual([
          "protocolVersion",
          "findings",
          "diagnostics",
          "exitCode",
        ]);
        expect(daemonResult).toEqual({
          protocolVersion: 1,
          findings: directResult.findings.map(
            ({ code, severity, category, path, message }) => ({
              code,
              severity,
              category,
              path,
              message,
            }),
          ),
          diagnostics: directResult.diagnostics,
          exitCode: direct.status,
        });
        expect(human.stdout).toContain("installation-healthy");
        expect(await snapshot(root)).toEqual(before);
      } finally {
        await daemon.close();
      }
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
