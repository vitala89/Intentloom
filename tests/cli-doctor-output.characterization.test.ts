import { mkdtemp, mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  initProject,
  nodeFileSystem,
} from "../packages/application/src/index.js";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const catalogRoot = resolve("catalog");
const healthyHuman = [
  "info    adapter-capability-unsupported .aif/config.yaml — codex capability nested-instructions is not generated Remediation: Keep unsupported provider configuration project-owned.",
  "info    adapter-capability-unsupported .aif/config.yaml — codex capability user-configuration is not generated Remediation: Keep unsupported provider configuration project-owned.",
  "info    adapter-capability-unsupported .aif/config.yaml — codex capability custom-agents is not generated Remediation: Keep unsupported provider configuration project-owned.",
  "info    installation-healthy .aif/ — Intentloom required state is healthy",
  "warning product-documentation-missing docs/ — recommended product documentation was not detected Remediation: Map an existing product document or add one when useful.",
].join("\n");
const unhealthyHuman = [
  "error   aif-config-missing .aif/config.yaml — required Intentloom metadata is missing: .aif/config.yaml Remediation: Run adoption dry-run and review the proposed metadata creation.",
  "error   manifest-lock-missing .aif/manifest.lock.json — required Intentloom metadata is missing: .aif/manifest.lock.json Remediation: Run adoption dry-run and review the proposed metadata creation.",
  "warning product-documentation-missing docs/ — recommended product documentation was not detected Remediation: Map an existing product document or add one when useful.",
  "error   source-map-missing .aif/source-map.json — required Intentloom metadata is missing: .aif/source-map.json Remediation: Run adoption dry-run and review the proposed metadata creation.",
].join("\n");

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
  return { exitCode, stdout: stdout.join("\n"), stderr };
}

describe("doctor output characterization", () => {
  it("locks healthy human and JSON doctor contracts", async () => {
    const parent = await mkdtemp(join(tmpdir(), "intentloom-doctor-healthy-"));
    const root = join(parent, "project");
    await mkdir(root);
    await initProject(
      { root, profile: "generic", adapters: ["codex"], catalogRoot },
      nodeFileSystem,
    );

    const human = await invoke(["doctor", "--root", root]);
    expect(human.exitCode).toBe(0);
    expect(human.stderr).toEqual([]);
    expect(human.stdout).toBe(healthyHuman);

    const json = await invoke(["doctor", "--root", root, "--json"]);
    expect(json.exitCode).toBe(0);
    expect(json.stderr).toEqual([]);
    expect(json.stdout.startsWith('{\n  "changes":')).toBe(true);
    const report = JSON.parse(json.stdout) as Record<string, unknown>;
    expect(Object.keys(report)).toEqual([
      "changes",
      "diagnostics",
      "findings",
      "errors",
    ]);
    expect(report.changes).toEqual([]);
    expect(report.diagnostics).toEqual([]);
    expect(report.errors).toEqual([]);
    const findings = report.findings as Array<Record<string, unknown>>;
    expect(findings.map((finding) => finding.code)).toEqual([
      "adapter-capability-unsupported",
      "adapter-capability-unsupported",
      "adapter-capability-unsupported",
      "installation-healthy",
      "product-documentation-missing",
    ]);
    expect(findings.some((finding) => finding.severity === "warning")).toBe(
      true,
    );
    expect(findings.some((finding) => finding.severity === "error")).toBe(
      false,
    );
    expect(Object.keys(findings[0]!)).toEqual([
      "code",
      "severity",
      "category",
      "path",
      "message",
      "remediation",
      "readOnly",
      "adapter",
      "profile",
    ]);
  });

  it("locks unhealthy human and JSON doctor contracts", async () => {
    const parent = await mkdtemp(join(tmpdir(), "intentloom-doctor-empty-"));
    const root = join(parent, "project");
    await mkdir(root);

    const human = await invoke(["doctor", "--root", root]);
    expect(human.exitCode).toBe(3);
    expect(human.stderr).toEqual([]);
    expect(human.stdout).toBe(unhealthyHuman);

    const json = await invoke(["doctor", "--root", root, "--json"]);
    expect(json.exitCode).toBe(3);
    expect(json.stderr).toEqual([]);
    const report = JSON.parse(json.stdout) as {
      findings: Array<{ severity: string }>;
      errors: unknown[];
    };
    expect(Object.keys(JSON.parse(json.stdout) as object)).toEqual([
      "changes",
      "diagnostics",
      "findings",
      "errors",
    ]);
    expect(
      report.findings.some((finding) => finding.severity === "error"),
    ).toBe(true);
    expect(report.errors.length).toBeGreaterThan(0);
  });
});
