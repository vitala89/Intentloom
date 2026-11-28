import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GitRunner } from "@intentloom/evidence-git";

const evidenceGitSource = fileURLToPath(
  new URL("../packages/evidence-git/src/index.ts", import.meta.url),
);

const evidenceCalls = vi.hoisted(() => [] as Record<string, unknown>[]);
const evidenceDiagnostics = vi.hoisted(() => ["marker"]);

const scratch: string[] = [];

const explicitGitRunner: GitRunner = async () => ({
  stdout: "",
  stderr: "",
});

afterEach(async () => {
  evidenceCalls.splice(0);
  evidenceDiagnostics.splice(0, evidenceDiagnostics.length, "marker");
  vi.resetModules();
  vi.doUnmock("@intentloom/evidence-git");
  vi.doUnmock(evidenceGitSource);
  await Promise.all(
    scratch.splice(0).map((path) => rm(path, { recursive: true, force: true })),
  );
});

async function loadTimelineProject() {
  vi.resetModules();
  const factory = async () => {
    const actual =
      await vi.importActual<typeof import("@intentloom/evidence-git")>(
        evidenceGitSource,
      );
    return {
      ...actual,
      collectGitEvidence: async (options: Record<string, unknown>) => {
        evidenceCalls.push(options);
        return {
          operationVersion: 1 as const,
          source: "local-git" as const,
          trust: "local-observed-unverified" as const,
          root: "." as const,
          status: "available" as const,
          commitLimit: 50,
          commits: [],
          diagnostics: evidenceDiagnostics,
        };
      },
    };
  };
  vi.doMock("@intentloom/evidence-git", factory);
  vi.doMock(evidenceGitSource, factory);
  const application = await import("@intentloom/application");
  return application.timelineProject;
}

describe("P1K.10 timeline evidence option omission", () => {
  it("omits undefined evidence options and copies diagnostics", async () => {
    const timelineProject = await loadTimelineProject();
    const parent = await mkdtemp(join(tmpdir(), "intentloom-p1k10-omit-"));
    scratch.push(parent);
    const result = await timelineProject({
      root: parent,
      caseId: "release:omit",
    });
    expect(evidenceCalls).toHaveLength(1);
    expect(evidenceCalls[0]).toStrictEqual({ root: resolve(parent) });
    expect(Object.keys(evidenceCalls[0] ?? {})).toStrictEqual(["root"]);
    expect(result.diagnostics).toStrictEqual(["marker"]);
    expect(result.diagnostics).not.toBe(evidenceDiagnostics);
    expect(evidenceDiagnostics).toStrictEqual(["marker"]);
    const diagnosticsBeforeMutation = [...evidenceDiagnostics];
    evidenceDiagnostics.push("mutated-after-timeline");
    expect(result.diagnostics).toStrictEqual(diagnosticsBeforeMutation);

    evidenceCalls.splice(0);
    await timelineProject({
      root: parent,
      caseId: "release:limit",
      limit: 3,
    });
    expect(evidenceCalls).toHaveLength(1);
    expect(evidenceCalls[0]).toStrictEqual({
      limit: 3,
      root: resolve(parent),
    });
    expect(Object.keys(evidenceCalls[0] ?? {}).toSorted()).toStrictEqual([
      "limit",
      "root",
    ]);
  });

  it("forwards every defined evidence option with exact objects", async () => {
    const timelineProject = await loadTimelineProject();
    const parent = await mkdtemp(join(tmpdir(), "intentloom-p1k10-forward-"));
    scratch.push(parent);
    await timelineProject({
      root: parent,
      caseId: "release:forward",
      limit: 7,
      timeoutMs: 900,
      maxOutputBytes: 4_096,
      run: explicitGitRunner,
    });
    expect(evidenceCalls).toHaveLength(1);
    expect(evidenceCalls[0]).toStrictEqual({
      root: resolve(parent),
      limit: 7,
      timeoutMs: 900,
      maxOutputBytes: 4_096,
      run: explicitGitRunner,
    });
    expect(evidenceCalls[0]?.run).toBe(explicitGitRunner);
    expect(Object.keys(evidenceCalls[0] ?? {}).toSorted()).toStrictEqual([
      "limit",
      "maxOutputBytes",
      "root",
      "run",
      "timeoutMs",
    ]);

    evidenceCalls.splice(0);
    await timelineProject({
      root: parent,
      caseId: "release:explicit-undefined",
      limit: undefined,
      timeoutMs: undefined,
      maxOutputBytes: undefined,
      run: undefined,
    });
    expect(evidenceCalls).toHaveLength(1);
    expect(evidenceCalls[0]).toStrictEqual({ root: resolve(parent) });
    expect(Object.keys(evidenceCalls[0] ?? {})).toStrictEqual(["root"]);
  });

  it("collects evidence exactly once per successful timeline request", async () => {
    const timelineProject = await loadTimelineProject();
    const parent = await mkdtemp(join(tmpdir(), "intentloom-p1k10-once-"));
    scratch.push(parent);
    await timelineProject({ root: parent, caseId: "release:first" });
    expect(evidenceCalls).toHaveLength(1);
    await timelineProject({ root: parent, caseId: "release:second" });
    expect(evidenceCalls).toHaveLength(2);
    expect(evidenceCalls[0]?.root).toBe(resolve(parent));
    expect(evidenceCalls[1]?.root).toBe(resolve(parent));
  });

  it("does not collect evidence when the root is missing", async () => {
    const timelineProject = await loadTimelineProject();
    const parent = await mkdtemp(
      join(tmpdir(), "intentloom-p1k10-omit-missing-"),
    );
    scratch.push(parent);
    const missing = join(parent, "guaranteed-absent");
    await expect(
      timelineProject({ root: missing, caseId: "release:missing" }),
    ).rejects.toMatchObject({ clientErrorCode: "invalid_root" });
    expect(evidenceCalls).toStrictEqual([]);
  });
});
