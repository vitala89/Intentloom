import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { importProviderExport } from "../packages/evidence-provider/src/index.js";
import { runEvidenceCommand } from "../packages/cli/src/commands/evidence/evidence-command.js";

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

describe("evidence command characterization", () => {
  it("imports a readable export as unverified provider evidence", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-import-"));
    try {
      const file = join(root, "github.json");
      const payload = {
        pullRequests: [{ number: 7, createdAt: "2026-01-01T00:00:00Z" }],
      };
      await writeFile(file, JSON.stringify(payload));
      const expected = importProviderExport({
        provider: "github",
        projectKey: "org/repo",
        payload,
      });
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
      expect(json.exitCode).toBe(0);
      expect(json.stderr).toBe("");
      expect(JSON.parse(json.stdout)).toEqual(expected);
      expect(json.stdout).toBe(JSON.stringify(expected, null, 2));
      expect(expected).toMatchObject({
        source: "provider-export",
        trust: "provider-supplied-unverified",
        status: "available",
      });

      const human = await invoke([
        "evidence",
        "import",
        "--provider",
        "github",
        "--file",
        file,
        "--project-key",
        "org/repo",
      ]);
      expect(human.exitCode).toBe(0);
      expect(human.stdout).toBe(
        [
          "Provider: github",
          "Project: org/repo",
          "Status: available",
          `Events: ${expected.events.length}`,
        ].join("\n"),
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("reads --file from the process path and ignores unused import flags", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-relative-"));
    try {
      const file = join(root, "github.json");
      await writeFile(
        file,
        JSON.stringify({
          pullRequests: [{ number: 7, createdAt: "2026-01-01T00:00:00Z" }],
        }),
      );
      const relativeFile = relative(process.cwd(), file);
      const result = await invoke([
        "evidence",
        "import",
        "--provider",
        "github",
        "--file",
        relativeFile,
        "--project-key",
        "org/repo",
        "--root",
        "/does-not-need-to-exist",
        "--token",
        "unused-import-token",
        "--case-id",
        "unused-case",
        "--json",
      ]);
      expect(result.exitCode).toBe(0);
      expect(JSON.parse(result.stdout)).toMatchObject({
        source: "provider-export",
        projectKey: "org/repo",
        status: "available",
      });
      expect(result.stdout).not.toContain("unused-import-token");
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("returns invalid JSON for a payload that is not an object", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-null-"));
    try {
      const file = join(root, "null.json");
      await writeFile(file, "null");
      const result = await invoke([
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
      expect(result.exitCode).toBe(3);
      expect(JSON.parse(result.stdout)).toEqual(
        importProviderExport({
          provider: "github",
          projectKey: "org/repo",
          payload: null,
        }),
      );
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("analyzes local git evidence with a readable provider export", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-analyze-"));
    try {
      const file = join(root, "github.json");
      await writeFile(file, JSON.stringify({ pullRequests: [{ number: 7 }] }));
      const result = await invoke([
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        file,
        "--project-key",
        "org/repo",
        "--root",
        resolve("."),
        "--case-id",
        "intentloom-release",
        "--json",
      ]);
      expect(result.exitCode).toBe(0);
      expect(JSON.parse(result.stdout)).toMatchObject({
        operationVersion: 1,
        caseType: "release",
        caseId: "intentloom-release",
        projectKey: "org/repo",
        quality: expect.stringMatching(/^(?:complete|bounded)$/u),
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });

  it("defaults analyze case-id to release and exits 3 when git is unavailable", async () => {
    const root = await mkdtemp(join(tmpdir(), "intentloom-evidence-nongit-"));
    try {
      const file = join(root, "github.json");
      await writeFile(
        file,
        JSON.stringify({
          pullRequests: [{ number: 7, createdAt: "2026-01-01T00:00:00Z" }],
        }),
      );
      const result = await invoke([
        "evidence",
        "analyze",
        "--provider",
        "github",
        "--file",
        file,
        "--project-key",
        "org/repo",
        "--root",
        root,
        "--json",
      ]);
      expect(result.exitCode).toBe(3);
      expect(JSON.parse(result.stdout)).toMatchObject({
        caseId: "release",
        projectKey: "org/repo",
        quality: "unavailable",
      });
    } finally {
      await rm(root, { recursive: true, force: true });
    }
  });
});
