import { createHash } from "node:crypto";
import { checksum, type GeneratedFile } from "@intentloom/core";
import type { ApprovedApplyRequest } from "@intentloom/protocol";
import { describe, expect, it } from "vitest";
import {
  createMemoryFileSystem,
  executeApprovedApplyPlan,
  GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
  measureH9EvidenceStages,
  synchronizeGeneratedFiles,
  type FileSystem,
} from "../packages/application/src/index.js";

const STAGE_IDS = [
  "adoption-gate-pass",
  "adoption-gate-fail",
  "replay",
  "resume-cross-project-reject",
  "purge",
  "rollback",
] as const;

function normalizeCharacterizedPath(path: string): string {
  return path.replaceAll("\\", "/").replace(/^[A-Za-z]:/u, "");
}

function generated(path: string, content: string): GeneratedFile {
  return { path, content, sources: ["test"], checksum: checksum(content) };
}

function request(changedPaths: readonly string[]): ApprovedApplyRequest {
  return {
    schemaVersion: 1,
    targetResourceId: "res-1",
    grantedApprovals: ["atomic-commit-approval"],
    plan: {
      schemaVersion: 1,
      planDigest: "sha256:plan1",
      projectStateDigest: "sha256:state1",
      targetRoot: "/project",
      changedPaths: [...changedPaths],
    },
  };
}

function observe(initial: Record<string, string> = {}) {
  const inner = createMemoryFileSystem(initial);
  const writes: string[] = [];
  const fs: FileSystem = {
    ...inner,
    async write(path, content) {
      writes.push(normalizeCharacterizedPath(path));
      await inner.write(path, content);
    },
  };
  return { fs, writes, files: inner.files };
}

describe("Approved Apply dispatcher transaction characterization", () => {
  it("ignores fifth-argument metadata in declared mode and honors it when owned", async () => {
    const declared = observe({
      "/project/src/a.ts": "old a\n",
      "/project/.aif/manifest.lock.json": "sentinel-manifest",
      "/project/.aif/source-map.json": "sentinel-source-map",
    });
    const isolated = await synchronizeGeneratedFiles(
      "/project",
      [generated("src/a.ts", "new a\n")],
      declared.fs,
      { syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY },
      { manifest: "SENTINEL_MANIFEST", sourceMap: "SENTINEL_SOURCE_MAP" },
    );
    expect(isolated.status).toBe("success");
    expect(isolated.manifestUpdated).toBe(false);
    expect(isolated.sourceMapUpdated).toBe(false);
    expect(declared.files.get("/project/.aif/manifest.lock.json")).toBe(
      "sentinel-manifest",
    );
    expect(declared.files.get("/project/.aif/source-map.json")).toBe(
      "sentinel-source-map",
    );
    expect([...declared.files.values()]).not.toContain("SENTINEL_MANIFEST");
    expect([...declared.files.values()]).not.toContain("SENTINEL_SOURCE_MAP");

    const sample = generated("AGENTS.md", "generated\n");
    const seeded = createMemoryFileSystem();
    const defaults = await synchronizeGeneratedFiles(
      "/project",
      [sample],
      seeded,
    );
    const manifest = seeded.files.get("/project/.aif/manifest.lock.json");
    const sourceMap = seeded.files.get("/project/.aif/source-map.json");
    if (manifest === undefined || sourceMap === undefined) {
      throw new Error("owned synchronization did not write metadata");
    }
    const honoredManifest = `${JSON.stringify(JSON.parse(manifest), null, 4)}\n`;
    const honoredSourceMap = `${JSON.stringify(JSON.parse(sourceMap), null, 4)}\n`;
    expect(honoredManifest).not.toBe(manifest);
    const owned = createMemoryFileSystem();
    const honored = await synchronizeGeneratedFiles(
      "/project",
      [sample],
      owned,
      {},
      { manifest: honoredManifest, sourceMap: honoredSourceMap },
    );
    expect(honored).toMatchObject({
      status: "success",
      consistencyValidated: true,
      cleanupCompleted: true,
      manifestUpdated: true,
      sourceMapUpdated: true,
    });
    expect(owned.files.get("/project/.aif/manifest.lock.json")).toBe(
      honoredManifest,
    );
    expect(owned.files.get("/project/.aif/source-map.json")).toBe(
      honoredSourceMap,
    );
    expect(defaults.status).toBe("success");
  });

  it("records legacy capture evidence and owned success write order", async () => {
    const project = observe({ "/project/src/a.ts": "old a\n" });
    const files = [
      generated("src/a.ts", "new a\n"),
      generated("src/b.ts", "new b\n"),
    ];
    const result = await executeApprovedApplyPlan(
      request(["src/a.ts", "src/b.ts"]),
      files,
      { fs: project.fs, now: () => 1000 },
    );
    expect(result.applied).toBe(true);
    expect(result.diagnostics).toEqual([]);
    expect(result.rollbackEvidence?.rollbackFiles).toEqual([
      { path: "src/a.ts", previousContent: "old a\n" },
      { path: "src/b.ts", previousContent: null },
    ]);
    const direct = observe();
    const transaction = await synchronizeGeneratedFiles(
      "/project",
      [generated("AGENTS.md", "generated\n")],
      direct.fs,
    );
    expect(transaction).toMatchObject({
      status: "success",
      consistencyValidated: true,
      cleanupCompleted: true,
    });
    expect(direct.writes).toEqual([
      "/project/AGENTS.md",
      "/project/.aif/manifest.lock.json",
      "/project/.aif/source-map.json",
    ]);
    expect(
      [...direct.files.keys()].some((path) => path.includes("staging")),
    ).toBe(false);
  });

  it("restores both modes after a post-write failure and reports partial rollback in order", async () => {
    const files = [
      generated("src/a.ts", "new a\n"),
      generated("src/b.ts", "new b\n"),
    ];
    const initial = { "/project/src/a.ts": "old a\n" };
    const restored = observe(initial);
    const ownedFailure = await synchronizeGeneratedFiles(
      "/project",
      files,
      restored.fs,
      { failAt: "post-write-consistency" },
    );
    expect(ownedFailure).toMatchObject({
      status: "failed",
      failedStage: "post-write-consistency",
      rollbackAttempted: true,
      rollbackCompleted: true,
      rollbackFailures: [],
      diagnostics: ["injected:post-write-consistency"],
    });
    expect(restored.files.get("/project/src/a.ts")).toBe("old a\n");
    expect(restored.files.has("/project/src/b.ts")).toBe(false);
    expect(restored.files.has("/project/.aif/manifest.lock.json")).toBe(false);

    const declared = observe(initial);
    const declaredFailure = await synchronizeGeneratedFiles(
      "/project",
      files,
      declared.fs,
      {
        syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
        failAt: "post-write-consistency",
      },
    );
    expect(declaredFailure.rollbackCompleted).toBe(true);
    expect(declared.files.get("/project/src/a.ts")).toBe("old a\n");
    expect(declared.files.has("/project/src/b.ts")).toBe(false);

    const partial = observe(initial);
    const partialResult = await synchronizeGeneratedFiles(
      "/project",
      files,
      partial.fs,
      {
        failAt: "post-write-consistency",
        rollbackFailPaths: ["src/a.ts", "src/b.ts"],
      },
    );
    expect(partialResult.rollbackFailures).toEqual(["src/a.ts", "src/b.ts"]);
    expect(partialResult.diagnostics).toEqual([
      "injected:post-write-consistency",
      "transaction-rollback-incomplete",
    ]);
    expect(partial.files.get("/project/src/a.ts")).toBe("new a\n");
    expect(partial.files.get("/project/src/b.ts")).toBe("new b\n");

    const declaredPartial = observe({
      "/project/src/a.ts": "old a\n",
      "/project/.aif/manifest.lock.json": "sentinel-manifest",
    });
    const declaredPartialResult = await synchronizeGeneratedFiles(
      "/project",
      files,
      declaredPartial.fs,
      {
        syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
        failAt: "post-write-consistency",
        rollbackFailPaths: ["src/b.ts", "src/a.ts"],
      },
    );
    expect(declaredPartialResult.rollbackFailures).toEqual([
      "src/a.ts",
      "src/b.ts",
    ]);
    expect(declaredPartial.files.get("/project/.aif/manifest.lock.json")).toBe(
      "sentinel-manifest",
    );

    const engine = observe(initial);
    const engineResult = await executeApprovedApplyPlan(
      request(["src/a.ts", "src/b.ts"]),
      files,
      {
        fs: engine.fs,
        failAt: "post-write-consistency",
        rollbackFailPaths: ["src/a.ts", "src/b.ts"],
      },
    );
    expect(engineResult.applied).toBe(false);
    expect(engineResult.diagnostics).toEqual([
      "transaction-failed:failed",
      "failed-stage:post-write-consistency",
      "rollback-attempted",
      "rollback-failures:src/a.ts,src/b.ts",
    ]);
    expect(engineResult.rollbackEvidence).toMatchObject({
      schemaVersion: 1,
      planDigest: "sha256:plan1",
      targetRoot: "/project",
    });

    const declaredEngine = observe(initial);
    const declaredEngineResult = await executeApprovedApplyPlan(
      request(["src/a.ts", "src/b.ts"]),
      files,
      {
        fs: declaredEngine.fs,
        syncMode: GENERATED_FILE_SYNC_DECLARED_PATHS_ONLY,
        failAt: "post-write-consistency",
      },
    );
    expect(declaredEngineResult.applied).toBe(false);
    expect(declaredEngineResult.diagnostics).toEqual([
      "transaction-failed:failed",
      "failed-stage:post-write-consistency",
      "rollback-attempted",
    ]);
    expect(declaredEngine.files.get("/project/src/a.ts")).toBe("old a\n");
    expect(declaredEngine.files.has("/project/src/b.ts")).toBe(false);
  });

  it("retains the six harness evidence stages and a stable rollback digest", async () => {
    const clock = (() => {
      let value = 0;
      return () => {
        value += 1;
        return value;
      };
    })();
    const first = await measureH9EvidenceStages(clock);
    const second = await measureH9EvidenceStages(() => 50);
    expect(first.map((record) => record.stage)).toEqual([...STAGE_IDS]);
    for (const stage of STAGE_IDS) {
      const left = first.find((record) => record.stage === stage);
      const right = second.find((record) => record.stage === stage);
      expect(left?.status).toBe("completed");
      expect(right?.status).toBe("completed");
      expect(left?.evidenceDigest).toBe(right?.evidenceDigest);
    }
    const rollback = first.find((record) => record.stage === "rollback");
    expect(rollback?.evidenceDigest).toBe(
      createHash("sha256")
        .update(
          JSON.stringify({
            rollbackAttempted: true,
            rollbackCompleted: true,
            stage: "rollback",
            status: "failed",
          }),
        )
        .digest("hex"),
    );
  });
});
