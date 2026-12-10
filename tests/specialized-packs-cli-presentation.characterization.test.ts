import { resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  computeExternalSpecializedPackDigest,
  createMemoryFileSystem,
  nodeFileSystem,
} from "@intentloom/application";
import {
  QUALITY_PACK_ACTIVATION_SCHEMA_URN,
  QUALITY_SPECIALIZED_PACK_SCHEMA_URN,
  type QualitySpecializedPackManifest,
} from "@intentloom/protocol";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

const root = "/intentloom-pack-fixture";
const resolvedRoot = resolve(root);
const escapedRoot = JSON.stringify(resolvedRoot).slice(1, -1);
const manifest: QualitySpecializedPackManifest = {
  schemaVersion: QUALITY_SPECIALIZED_PACK_SCHEMA_URN,
  id: "pack-reviewed-org-mlops",
  version: "1.0.0",
  name: "Reviewed Org MLOps Pack",
  publisher: "Example Org",
  targetDisciplineIds: ["discipline-ml-ai"],
  providedArchitectureStrategies: ["batch-inference"],
  providedRuleIds: ["MLOPS-001-dataset-pin"],
  requiredTooling: [],
  permissionsRequired: ["project.files.read"],
  conflicts: [],
  dependencies: [],
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function snapshotMessage(message: string): string {
  const normalized = message
    .replaceAll(escapedRoot, root)
    .replaceAll(resolvedRoot, root);
  return JSON.stringify(normalized + "\n");
}

function recorder(json: boolean) {
  return async (label: string, args: string[], expectedExit = 0) => {
    const stdout: string[] = [];
    const stderr: string[] = [];
    const exitCode = await runCliEntry(
      ["specialized-packs", ...args, ...(json ? ["--json"] : [])],
      { catalogRoot: "catalog" },
      {
        stdout: (message) => stdout.push(snapshotMessage(message)),
        stderr: (message) => stderr.push(snapshotMessage(message)),
      },
    );
    expect(exitCode).toBe(expectedExit);
    expect({ exitCode, stdout, stderr }).toMatchSnapshot(label);
  };
}

function externalFlags(pack: QualitySpecializedPackManifest = manifest) {
  const source = {
    kind: "local",
    locator: "./packs/mlops.json",
    pin: "local-v1",
    digest: computeExternalSpecializedPackDigest(pack),
  };
  return {
    input: [
      "--manifest-json",
      JSON.stringify(pack),
      "--source-json",
      JSON.stringify(source),
      "--declared-publisher",
      pack.publisher,
      "--declared-license",
      "MIT",
    ],
    approval: [
      "--approval-json",
      JSON.stringify({
        schemaVersion: QUALITY_PACK_ACTIVATION_SCHEMA_URN,
        decision: "approve",
        reviewerId: "reviewer-ada",
        source,
      }),
    ],
  };
}

function wireMemoryProject() {
  const fs = createMemoryFileSystem({ [root]: "" });
  vi.spyOn(nodeFileSystem, "exists").mockImplementation(fs.exists!);
  vi.spyOn(nodeFileSystem, "read").mockImplementation(fs.read!);
  vi.spyOn(nodeFileSystem, "write").mockImplementation(fs.write!);
  vi.spyOn(nodeFileSystem, "mkdir").mockImplementation(fs.mkdir!);
  vi.spyOn(nodeFileSystem, "remove").mockImplementation(fs.remove!);
  vi.spyOn(nodeFileSystem, "realpath").mockImplementation(fs.realpath!);
  vi.spyOn(nodeFileSystem, "isSymbolicLink").mockImplementation(
    fs.isSymbolicLink!,
  );
}

describe.each([false, true])(
  "specialized packs dispatcher with JSON %s",
  (json) => {
    it("preserves first-party catalog, selection, and checks output", async () => {
      expect.hasAssertions();
      const record = recorder(json);
      const list = vi.spyOn(nodeFileSystem, "list").mockResolvedValue([]);
      await record("usage", ["unknown"], 2);
      await record("list", ["list"]);
      await record("explain", ["explain", "--pack-id", "pack-tauri-desktop"]);
      await record("explain missing id", ["explain"], 2);
      await record(
        "explain unknown id",
        ["explain", "--pack-id", "unknown"],
        2,
      );
      await record("detect empty", ["detect", "--root", root]);
      await record("detect without root", ["detect"], 2);
      list.mockResolvedValue(["apps/desktop/src-tauri/Cargo.toml"]);
      await record("detect Tauri", ["detect", "--root", root]);
      await record("compatibility", ["compatibility", "--root", root]);
      await record("compatibility filtered", [
        "compatibility",
        "--root",
        root,
        "--pack-ids",
        "pack-tauri-desktop,unknown",
      ]);
      await record("compatibility empty filter", [
        "compatibility",
        "--root",
        root,
        "--pack-ids",
        "unknown",
      ]);
      await record("checks fail on stdout", ["checks", "--root", root], 2);
      await record("checks without root", ["checks"], 2);
      list.mockResolvedValue([
        "apps/desktop/src-tauri/Cargo.toml",
        "apps/desktop/src-tauri/src/main.rs",
        "apps/desktop/src/App.tsx",
      ]);
      await record("checks pass", ["checks", "--root", root]);
    });

    it("preserves external pack preview and input error channels", async () => {
      expect.hasAssertions();
      const record = recorder(json);
      const { input } = externalFlags();
      await record("external usage", ["external", "unknown"], 2);
      await record("preview ready", ["external", "preview", ...input]);
      await record(
        "preview rejected on stdout",
        [
          "external",
          "preview",
          ...externalFlags({
            ...manifest,
            permissionsRequired: ["network.connect"],
          }).input,
        ],
        2,
      );
      await record("preview missing manifest", ["external", "preview"], 2);
      await record(
        "preview missing source",
        ["external", "preview", ...input.slice(0, 2)],
        2,
      );
      await record(
        "preview invalid source",
        ["external", "preview", ...input, "--source-json", "{}"],
        2,
      );
      await expect(
        runCliEntry(
          [
            "specialized-packs",
            "external",
            "preview",
            "--wrong",
            ...(json ? ["--json"] : []),
          ],
          { catalogRoot: "catalog" },
          {
            stdout: vi.fn<(message: string) => void>(),
            stderr: vi.fn<(message: string) => void>(),
          },
        ),
      ).rejects.toThrowErrorMatchingSnapshot();
    });

    it("preserves activation, repeat apply, and denial", async () => {
      expect.hasAssertions();
      wireMemoryProject();
      const record = recorder(json);
      const { input, approval } = externalFlags();
      const activate = ["external", "activate", ...input, "--root", root];
      await record("activate missing approval", activate, 2);
      await record(
        "activate missing root",
        ["external", "activate", ...input, ...approval],
        2,
      );
      await record("apply", [...activate, ...approval]);
      await record("already applied", [...activate, ...approval]);
      await record(
        "denied on stdout",
        [
          ...activate,
          ...externalFlags({ ...manifest, version: "2.0.0" }).approval,
        ],
        2,
      );
    });
  },
);
