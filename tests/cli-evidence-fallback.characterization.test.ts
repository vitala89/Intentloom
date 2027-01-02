import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { runEvidenceCommand } from "../packages/cli/src/commands/evidence/evidence-command.js";

const unreadableExport = {
  operationVersion: 1,
  source: "provider-export",
  provider: "github",
  projectKey: "org/repo",
  trust: "provider-supplied-unverified",
  status: "invalid",
  events: [],
  diagnostics: ["export-file-unreadable"],
};

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runEvidenceCommand(args, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return {
    exitCode,
    stdout: stdout.join("\n"),
    stderr: stderr.join("\n"),
  };
}

describe("evidence export fallback characterization", () => {
  it("treats unreadable and malformed import files as invalid exports", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-bad-"));
    try {
      const malformed = join(root, "bad.json");
      const directory = join(root, "dir.json");
      await writeFile(malformed, "{not-json");
      await mkdir(directory);

      for (const file of [join(root, "missing.json"), malformed, directory]) {
        const json = await invoke([
          "evidence",
          "import",
          "--provider",
          "github",
          "--file",
          file,
          "--project-key",
          "org/repo",
          "--json",
        ]);
        expect(json).toEqual({
          exitCode: 3,
          stdout: JSON.stringify(unreadableExport, null, 2),
          stderr: "",
        });
      }

      const human = await invoke([
        "evidence",
        "import",
        "--provider",
        "github",
        "--file",
        malformed,
        "--project-key",
        "org/repo",
      ]);
      expect(human).toEqual({
        exitCode: 3,
        stdout: [
          "Provider: github",
          "Project: org/repo",
          "Status: invalid",
          "Events: 0",
          "Diagnostics: export-file-unreadable",
        ].join("\n"),
        stderr: "",
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("continues analyze after an unreadable or malformed export", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-fallback-"));
    try {
      const malformed = join(root, "bad.json");
      await writeFile(malformed, "{not-json");
      const result = await invoke([
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        malformed,
        "--project-key",
        "org/repo",
        "--root",
        resolve("."),
        "--case-id",
        "fallback-case",
        "--json",
      ]);
      const report = JSON.parse(result.stdout) as {
        caseId: string;
        projectKey: string;
        quality: string;
        findings: readonly { code: string }[];
      };
      expect(result.exitCode).toBe(0);
      expect(report).toMatchObject({
        caseId: "fallback-case",
        projectKey: "org/repo",
        quality: "bounded",
      });
      expect(report.findings.map((finding) => finding.code)).toEqual([
        "local-timeline-bounded",
        "provider-evidence-invalid",
      ]);
      expect(result.stdout).not.toContain("export-file-unreadable");
      expect(result.stderr).toBe("");

      const missing = await invoke([
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        join(root, "missing.json"),
        "--project-key",
        "org/repo",
        "--root",
        resolve("."),
        "--json",
      ]);
      const missingReport = JSON.parse(missing.stdout) as {
        caseId: string;
        projectKey: string;
        quality: string;
        findings: readonly { code: string }[];
      };
      expect(missing.exitCode).toBe(0);
      expect(missingReport).toMatchObject({
        caseId: "release",
        projectKey: "org/repo",
        quality: "bounded",
      });
      expect(missingReport.findings.map((finding) => finding.code)).toEqual([
        "local-timeline-bounded",
        "provider-evidence-invalid",
      ]);
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
