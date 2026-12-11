import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runCheckersCliCommand } from "../packages/cli/src/engineering-quality/engineering-quality-checkers-command.js";
import { runGraphCliCommand } from "../packages/cli/src/engineering-quality/engineering-quality-graph-command.js";
import { runPacksCliCommand } from "../packages/cli/src/engineering-quality/engineering-quality-catalog-command.js";
import { runQualityCliCommand } from "../packages/cli/src/engineering-quality/engineering-quality-standards-command.js";
import {
  QUALITY_NX_GRAPH_SCHEMA_URN,
  type NxWorkspaceMetadata,
} from "@intentloom/protocol";

const nxMetadata: NxWorkspaceMetadata = {
  schemaUrn: QUALITY_NX_GRAPH_SCHEMA_URN,
  workspaceRoot: "/workspace/app",
  acquisitionMode: "project-metadata",
  projects: {
    "lib-a": { name: "lib-a", root: "libs/a" },
    "app-a": { name: "app-a", root: "apps/a", dependencies: ["lib-a"] },
  },
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T12:00:00Z"));
});

afterEach(() => vi.useRealTimers());

function record(
  label: string,
  result: { exitCode: number; stdout: string; stderr: string },
  exitCode = 0,
) {
  expect(result.exitCode).toBe(exitCode);
  expect({
    exitCode: result.exitCode,
    stdout: JSON.stringify(result.stdout),
    stderr: JSON.stringify(result.stderr),
  }).toMatchSnapshot(label);
}

describe.each([false, true])(
  "engineering quality adapters with JSON %s",
  (json) => {
    it("preserves standards output and argument failures", () => {
      expect.hasAssertions();
      record("show default", runQualityCliCommand("show", { json }));
      record(
        "explain",
        runQualityCliCommand("explain", { json, ruleId: "max-file-lines" }),
      );
      record(
        "explain without rule",
        runQualityCliCommand("explain", { json }),
        1,
      );
      record(
        "baseline preview",
        runQualityCliCommand("baseline-preview", { json }),
      );
      record(
        "decomposition plan",
        runQualityCliCommand("decomposition-plan", {
          json,
          filePath: "packages/core/src/heavy.ts",
          fileContent: "export const example = 1;",
        }),
      );
      record(
        "decomposition without content",
        runQualityCliCommand("decomposition-plan", { json }),
        1,
      );
      record("unimplemented check", runQualityCliCommand("check", { json }), 1);
    });

    it("preserves catalog output, lookup errors, and quarantine failure channels", () => {
      expect.hasAssertions();
      const entryId = "intentloom/base";
      record("list", runPacksCliCommand("list", { json }));
      record("search default", runPacksCliCommand("search", { json }));
      record(
        "search empty",
        runPacksCliCommand("search", { json, query: "no-such-pack" }),
      );
      record("inspect", runPacksCliCommand("inspect", { json, entryId }));
      record("inspect without id", runPacksCliCommand("inspect", { json }), 1);
      record(
        "inspect unknown id",
        runPacksCliCommand("inspect", { json, entryId: "missing" }),
        1,
      );
      record("verify without id", runPacksCliCommand("verify", { json }), 1);
      record(
        "verify matching digest",
        runPacksCliCommand("verify", { json, entryId, quarantineArtifact: "" }),
      );
      record(
        "verify digest mismatch",
        runPacksCliCommand("verify", {
          json,
          entryId,
          quarantineArtifact: "fixture",
        }),
        1,
      );
      record(
        "verify thrown error",
        runPacksCliCommand("verify", { json, entryId }),
        1,
      );
      const versions = { oldVersion: "1.0.0", newVersion: "1.0.0" };
      record(
        "diff",
        runPacksCliCommand("diff", { json, entryId, ...versions }),
      );
      record(
        "diff without versions",
        runPacksCliCommand("diff", { json, entryId }),
        1,
      );
      record(
        "diff unknown version",
        runPacksCliCommand("diff", {
          json,
          entryId,
          ...versions,
          newVersion: "0.0.0",
        }),
        1,
      );
    });

    it("preserves checker catalog, report ingestion, and pinned run preview", () => {
      expect.hasAssertions();
      const adapterId = "eslint-json";
      record("list", runCheckersCliCommand("list", { json }));
      record("inspect", runCheckersCliCommand("inspect", { json, adapterId }));
      record(
        "inspect without id",
        runCheckersCliCommand("inspect", { json }),
        1,
      );
      record(
        "inspect unknown id",
        runCheckersCliCommand("inspect", { json, adapterId: "missing" }),
        1,
      );
      record(
        "consume empty ESLint report",
        runCheckersCliCommand("consume", { json, adapterId, rawReport: "[]" }),
      );
      record(
        "consume without report",
        runCheckersCliCommand("consume", { json, adapterId }),
        1,
      );
      record(
        "run preview",
        runCheckersCliCommand("run", { json, projectRoot: "/workspace/app" }),
      );
      record("run without root", runCheckersCliCommand("run", { json }), 1);
      expect(() =>
        runCheckersCliCommand("consume", { json, adapterId, rawReport: "{" }),
      ).toThrowErrorMatchingSnapshot();
    });

    it("preserves Nx detection, both graph providers, and affected results", () => {
      expect.hasAssertions();
      record("detect default", runGraphCliCommand("detect", { json }));
      record(
        "detect Nx",
        runGraphCliCommand("detect", {
          json,
          files: ["nx.json", "apps/a/project.json"],
        }),
      );
      record(
        "inspect default fallback",
        runGraphCliCommand("inspect", { json }),
      );
      record(
        "inspect TypeScript",
        runGraphCliCommand("inspect", {
          json,
          providerKind: "typescript-workspace",
          nxMetadata,
        }),
      );
      record("inspect Nx", runGraphCliCommand("inspect", { json, nxMetadata }));
      record(
        "affected",
        runGraphCliCommand("affected", {
          json,
          nxMetadata,
          changedPaths: ["libs/a"],
        }),
      );
      record(
        "affected empty",
        runGraphCliCommand("affected", { json, nxMetadata, changedPaths: [] }),
      );
      record(
        "affected missing metadata",
        runGraphCliCommand("affected", { json }),
        1,
      );
    });
  },
);
