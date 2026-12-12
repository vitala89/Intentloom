import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { checksum, type GeneratedFile } from "@intentloom/core";
import type { ApprovedApplyRequest } from "@intentloom/protocol";
import { describe, expect, it } from "vitest";
import { ApplyBlockedBeforeWrite } from "../packages/application/src/approved-apply-baseline.js";
import * as application from "../packages/application/src/index.js";
import {
  createMemoryFileSystem,
  executeApprovedApplyPlan,
  GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
  synchronizeGeneratedFiles,
  type FileSystem,
} from "../packages/application/src/index.js";

const ENGINE_FUNCTION_SHA256 =
  "465779c141436228a82c9fda5efa4af3fccc1b4795c3cc5cfdad4fbc3a206681";

function normalizeCharacterizedPath(path: string): string {
  return path.replaceAll("\\", "/").replace(/^[A-Za-z]:/u, "");
}

function generated(path: string, content: string): GeneratedFile {
  return { path, content, sources: ["test"], checksum: checksum(content) };
}

function request(
  changedPaths: readonly string[],
  plan: Partial<ApprovedApplyRequest["plan"]> = {},
  grantedApprovals: ApprovedApplyRequest["grantedApprovals"] = [
    "atomic-commit-approval",
  ],
): ApprovedApplyRequest {
  return {
    schemaVersion: 1,
    targetResourceId: "res-1",
    grantedApprovals,
    plan: {
      schemaVersion: 1,
      planDigest: "sha256:plan1",
      projectStateDigest: "sha256:state1",
      targetRoot: "/project",
      changedPaths: [...changedPaths],
      ...plan,
    },
  };
}

function observe(initial: Record<string, string> = {}) {
  const inner = createMemoryFileSystem(initial);
  const writes: string[] = [];
  const reads: string[] = [];
  const fs: FileSystem = {
    ...inner,
    async read(path) {
      reads.push(path);
      return inner.read(path);
    },
    async write(path, content) {
      writes.push(normalizeCharacterizedPath(path));
      await inner.write(path, content);
    },
  };
  return { fs, writes, reads, files: inner.files };
}

function engineFunctionSource(): string {
  const source = readFileSync(
    "packages/application/src/approved-apply-engine.ts",
    "utf8",
  );
  const marker = "export async function executeApprovedApplyPlan";
  const start = source.indexOf(marker);
  let index = start + marker.length;
  let angle = 0;
  let parentheses = 0;
  let quote: '"' | "'" | "`" | null = null;
  let bodyStart = -1;
  for (; index < source.length; index += 1) {
    const character = source[index] ?? "";
    const previous = source[index - 1];
    if (quote) {
      if (character === "\\") {
        index += 1;
        continue;
      }
      if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }
    if (character === "<" && parentheses === 0) angle += 1;
    else if (character === ">" && angle > 0 && previous !== "=") angle -= 1;
    else if (character === "(" && angle === 0) parentheses += 1;
    else if (character === ")" && angle === 0 && parentheses > 0)
      parentheses -= 1;
    else if (character === "{" && angle === 0 && parentheses === 0) {
      bodyStart = index;
      break;
    }
  }
  let depth = 0;
  quote = null;
  for (index = bodyStart; index < source.length; index += 1) {
    const character = source[index] ?? "";
    if (quote) {
      if (character === "\\") {
        index += 1;
        continue;
      }
      if (character === quote) quote = null;
      continue;
    }
    if (character === '"' || character === "'" || character === "`") {
      quote = character;
      continue;
    }
    if (character === "{") depth += 1;
    if (character === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start, index + 1);
    }
  }
  throw new Error("executeApprovedApplyPlan was not found");
}

describe("Approved Apply dispatcher security characterization", () => {
  it("keeps the public dispatcher shape and the engine function bytes", () => {
    expect(typeof synchronizeGeneratedFiles).toBe("function");
    expect(synchronizeGeneratedFiles.length).toBe(3);
    expect(executeApprovedApplyPlan.length).toBe(2);
    expect("TransactionMetadata" in application).toBe(false);
    expect(GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY).toBe("declared-paths-only");
    const dispatcher = synchronizeGeneratedFiles.toString();
    expect(dispatcher).toMatch(
      /synchronizeDeclaredProjectPaths\)\(root, files, fs, options\)/,
    );
    expect(dispatcher).toMatch(
      /commitOwnedGeneratedFiles\)\(root, files, fs, options, validatedMetadata\)/,
    );
    expect(
      createHash("sha256").update(engineFunctionSource()).digest("hex"),
    ).toBe(ENGINE_FUNCTION_SHA256);
  });

  it("rejects a missing approval before any filesystem read or write", async () => {
    const project = observe({ "/project/src/a.ts": "old a\n" });
    const result = await executeApprovedApplyPlan(
      request(["src/a.ts"], {}, []),
      [generated("src/a.ts", "new a\n")],
      { fs: project.fs },
    );
    expect(result).toMatchObject({
      schemaVersion: 1,
      applied: false,
      diagnostics: [
        "gate-evaluation-failed",
        "missing-required-approval:atomic-commit-approval",
      ],
    });
    expect(result.gateResult.schemaVersion).toBe(1);
    expect(result.rollbackEvidence).toBeUndefined();
    expect(project.reads).toEqual([]);
    expect(project.writes).toEqual([]);
    expect(project.files.get("/project/src/a.ts")).toBe("old a\n");
  });

  it("rejects an expired plan before any filesystem read or write", async () => {
    const project = observe({ "/project/src/a.ts": "old a\n" });
    const result = await executeApprovedApplyPlan(
      request(["src/a.ts"], { expiresAt: 1 }),
      [generated("src/a.ts", "new a\n")],
      { fs: project.fs, now: () => 2 },
    );
    expect(result.applied).toBe(false);
    expect(result.diagnostics).toEqual([
      "gate-evaluation-failed",
      "approved-apply-plan-expired:sha256:plan1",
    ]);
    expect(result.rollbackEvidence).toBeUndefined();
    expect(project.writes).toEqual([]);
  });

  it("rejects a mismatched supplied state digest before any write", async () => {
    const project = observe({ "/project/src/a.ts": "old a\n" });
    const result = await executeApprovedApplyPlan(
      request(["src/a.ts"]),
      [generated("src/a.ts", "new a\n")],
      { fs: project.fs, currentProjectStateDigest: "sha256:other" },
    );
    expect(result.applied).toBe(false);
    expect(result.diagnostics).toEqual([
      "gate-evaluation-failed",
      "project-state-diverged:expected=sha256:state1:actual=sha256:other",
    ]);
    expect(result.rollbackEvidence).toBeUndefined();
    expect(project.writes).toEqual([]);
  });

  it.each(["planDigest", "projectStateDigest"])(
    "preserves the validation exception for a blank %s",
    async (field) => {
      const project = observe({ "/project/src/a.ts": "old a\n" });
      const approved = request(["src/a.ts"]);
      const malformed = {
        ...approved,
        plan: { ...approved.plan, [field]: " " },
      };
      await expect(
        executeApprovedApplyPlan(
          malformed,
          [generated("src/a.ts", "new a\n")],
          { fs: project.fs },
        ),
      ).rejects.toThrow(`${field} must be a non-empty string`);
      expect(project.reads).toEqual([]);
      expect(project.writes).toEqual([]);
    },
  );

  it("rejects unequal declared path sets before baseline reads or writes", async () => {
    const project = observe({
      "/project/src/a.ts": "old a\n",
      "/project/.aif/manifest.lock.json": "sentinel-manifest",
      "/project/.aif/source-map.json": "sentinel-source-map",
    });
    const result = await executeApprovedApplyPlan(
      request(["src/b.ts"]),
      [generated("src/a.ts", "new a\n")],
      {
        fs: project.fs,
        syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
      },
    );
    expect(result).toMatchObject({
      schemaVersion: 1,
      applied: false,
      diagnostics: ["path-scope-mismatch"],
    });
    expect(result.gateResult.passed).toBe(true);
    expect(result.rollbackEvidence).toBeUndefined();
    expect(project.reads).toEqual([]);
    expect(project.writes).toEqual([]);
    expect(project.files.get("/project/.aif/manifest.lock.json")).toBe(
      "sentinel-manifest",
    );
  });

  it("preserves declared bytes, unrelated files, and metadata sentinels", async () => {
    const project = observe({
      "/project/src/a.ts": "old a\n",
      "/project/notes.txt": "keep notes\n",
      "/project/.aif/manifest.lock.json": "sentinel-manifest",
      "/project/.aif/source-map.json": "sentinel-source-map",
    });
    const result = await executeApprovedApplyPlan(
      request(["src/a.ts"]),
      [generated("src/a.ts", "new a\n")],
      {
        fs: project.fs,
        syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
        now: () => 1000,
      },
    );
    expect(result).toMatchObject({
      schemaVersion: 1,
      applied: true,
      diagnostics: [],
      rollbackEvidence: {
        schemaVersion: 1,
        planDigest: "sha256:plan1",
        targetRoot: "/project",
      },
    });
    expect(project.files.get("/project/src/a.ts")).toBe("new a\n");
    expect(project.files.get("/project/notes.txt")).toBe("keep notes\n");
    expect(project.files.get("/project/.aif/manifest.lock.json")).toBe(
      "sentinel-manifest",
    );
    expect(project.files.get("/project/.aif/source-map.json")).toBe(
      "sentinel-source-map",
    );
    expect(project.writes).toEqual(["/project/src/a.ts"]);
  });

  it("accepts a matching trusted baseline and rejects a stale one before dispatch", async () => {
    const files = [generated("src/a.ts", "new a\n")];
    const baseline = [{ path: "src/a.ts", previousContent: "old a\n" }];
    const current = observe({ "/project/src/a.ts": "old a\n" });
    const applied = await executeApprovedApplyPlan(
      request(["src/a.ts"]),
      files,
      { fs: current.fs, baseline },
    );
    expect(applied.applied).toBe(true);
    expect(applied.rollbackEvidence?.rollbackFiles).toEqual(baseline);

    const stale = observe({ "/project/src/a.ts": "old a\n" });
    await expect(
      executeApprovedApplyPlan(request(["src/a.ts"]), files, {
        fs: stale.fs,
        baseline: [{ path: "src/a.ts", previousContent: "stale a\n" }],
      }),
    ).rejects.toMatchObject({
      name: "ApplyBlockedBeforeWrite",
      failureCode: "project-stale",
      message: "restoration-baseline-changed",
    });
    expect(stale.writes).toEqual([]);
    expect(stale.files.get("/project/src/a.ts")).toBe("old a\n");
  });

  it("keeps declared-mode drift failure before the first write", async () => {
    const inner = createMemoryFileSystem({ "/project/src/a.ts": "old a\n" });
    let reads = 0;
    const writes: string[] = [];
    const fs: FileSystem = {
      ...inner,
      async read(path) {
        const text = await inner.read(path);
        if (path.endsWith("src/a.ts")) {
          reads += 1;
          if (reads === 1) inner.files.set(path, "drifted a\n");
        }
        return text;
      },
      async write(path, content) {
        writes.push(normalizeCharacterizedPath(path));
        await inner.write(path, content);
      },
    };
    await expect(
      executeApprovedApplyPlan(
        request(["src/a.ts"]),
        [generated("src/a.ts", "new a\n")],
        {
          fs,
          syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
          baseline: [{ path: "src/a.ts", previousContent: "old a\n" }],
        },
      ),
    ).rejects.toBeInstanceOf(ApplyBlockedBeforeWrite);
    expect(writes).toEqual([]);
    expect(inner.files.get("/project/src/a.ts")).toBe("drifted a\n");
  });
});
