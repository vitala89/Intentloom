import { existsSync } from "node:fs";
import { mkdtemp, mkdir, readdir, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  doctorProject,
  initProject,
  nodeFileSystem,
} from "../packages/application/src/index.js";
import { startLocalDaemon } from "../packages/daemon/src/index.js";
import { createDoctorRequest } from "@intentloom/protocol";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const secretToken = "s".repeat(32);

function localTestEndpoint(parent: string, suffix: string): string {
  if (process.platform === "win32") {
    return `\\\\.\\pipe\\intentloom-cli-doctor-daemon-${suffix}-${process.pid}-${randomUUID()}`;
  }
  return join(parent, "daemon.sock");
}

async function applicationDoctor(
  doctorRequest: ReturnType<typeof createDoctorRequest>,
) {
  const report = await doctorProject(
    {
      root: doctorRequest.params.root,
      profile: doctorRequest.params.profile,
      adapters: doctorRequest.params.adapters as ["codex"],
      catalogRoot,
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

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("doctor daemon characterization", () => {
  it("rejects a raw daemon token flag without echoing the value", async () => {
    const result = await invoke(["doctor", "--daemon-token", secretToken]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["unknown option: --daemon-token"]);
    expect(result.stderr.join("\n")).not.toContain(secretToken);
  });

  it("requires the daemon endpoint when only the token file is present", async () => {
    const parent = await mkdtemp(
      join(tmpdir(), "intentloom-doctor-token-only-"),
    );
    const tokenFile = join(parent, "token");
    await writeFile(tokenFile, secretToken, { mode: 0o600 });
    const result = await invoke(["doctor", "--daemon-token-file", tokenFile]);
    expect(result.exitCode).toBe(2);
    expect(result.stderr).toEqual([
      "--daemon-endpoint and --daemon-token-file must be used together",
    ]);
    expect(result.stderr.join("\n")).not.toContain(secretToken);
  });

  it("fails closed when the daemon is absent and does not start one", async () => {
    const parent = await mkdtemp(join(tmpdir(), "intentloom-doctor-absent-"));
    const root = join(parent, "project");
    const endpoint = localTestEndpoint(parent, "absent");
    const tokenFile = join(parent, "token");
    await mkdir(root);
    await writeFile(tokenFile, secretToken, { mode: 0o600 });
    await initProject(
      { root, profile: "generic", adapters: ["codex"], catalogRoot },
      nodeFileSystem,
    );
    const before = await readdir(parent);

    const result = await invoke([
      "doctor",
      "--root",
      root,
      "--daemon-endpoint",
      endpoint,
      "--daemon-token-file",
      tokenFile,
    ]);

    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["daemon connection failed"]);
    expect(result.stderr.join("\n")).not.toContain(secretToken);
    expect(existsSync(endpoint)).toBe(false);
    expect(await readdir(parent)).toEqual(before);
  });

  it("keeps daemon doctor JSON keys and content-safe equivalence", async () => {
    const parent = await mkdtemp(join(tmpdir(), "intentloom-doctor-equiv-"));
    const root = join(parent, "project");
    const endpoint = localTestEndpoint(parent, "equiv");
    const tokenFile = join(parent, "token");
    await mkdir(root);
    await writeFile(tokenFile, secretToken, { mode: 0o600 });
    await initProject(
      { root, profile: "generic", adapters: ["codex"], catalogRoot },
      nodeFileSystem,
    );
    const daemon = await startLocalDaemon({
      endpoint,
      sessionToken: secretToken,
      doctor: applicationDoctor,
    });
    try {
      const direct = await invoke(["doctor", "--root", root, "--json"]);
      const remote = await invoke([
        "doctor",
        "--root",
        root,
        "--json",
        "--daemon-endpoint",
        endpoint,
        "--daemon-token-file",
        tokenFile,
      ]);
      expect(remote.exitCode).toBe(direct.exitCode);
      expect(remote.stderr).toEqual([]);
      expect(remote.stdout.join("\n")).not.toContain(secretToken);
      const directResult = JSON.parse(direct.stdout.join("\n")) as {
        findings: Array<Record<string, unknown>>;
        diagnostics: unknown;
      };
      const daemonResult = JSON.parse(remote.stdout.join("\n")) as Record<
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
        exitCode: direct.exitCode,
      });
    } finally {
      await daemon.close();
    }
  });

  it("treats an empty daemon token file as too short", async () => {
    const parent = await mkdtemp(
      join(tmpdir(), "intentloom-doctor-empty-token-"),
    );
    const tokenFile = join(parent, "token");
    await writeFile(tokenFile, "", { mode: 0o600 });
    const result = await invoke([
      "doctor",
      "--root",
      parent,
      "--daemon-endpoint",
      localTestEndpoint(parent, "empty-token"),
      "--daemon-token-file",
      tokenFile,
    ]);
    expect(result.exitCode).toBe(2);
    expect(result.stderr).toEqual(["session token is too short"]);
  });
});
