import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type RetentionState,
  type TrustClass,
  validatePersistentMemoryItem,
  validateTaskSummary,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const lifecycleContractsPath =
  "packages/protocol/src/lifecycle/lifecycle-contracts.ts";
const protocolRoot = "packages/protocol/src";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 1510, physicalLines: 1576 };
const lifecycleMetrics = { effectiveCodeLines: 6, physicalLines: 7 };

const trustClassDefinition = `export type TrustClass =
  | "canonical-policy"
  | "verified-evidence"
  | "user-supplied"
  | "agent-generated";`;

const retentionStateDefinition =
  'export type RetentionState = "active" | "archived" | "superseded" | "deleted";';

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

const retentionStates = [
  "active",
  "archived",
  "superseded",
  "deleted",
] as const satisfies readonly RetentionState[];

const validTaskSummary = {
  schemaVersion: "1" as const,
  id: "task-1",
  root: "/project",
  intent: "characterize lifecycle contracts",
  affectedPaths: ["packages/protocol/src/index.ts"],
  validationOutcome: "passed" as const,
  evidenceReferences: ["evidence:1"],
  usedSkills: [],
  unresolvedWork: [],
  provenance: "test",
  trustClass: "verified-evidence" as const,
  retentionState: "active" as const,
  createdAt: "2026-12-14T00:00:00.000Z",
};

const validPersistentMemoryItem = {
  schemaVersion: "1" as const,
  id: "memory-1",
  projectId: "project-local",
  classification: "working-context" as const,
  lifecycleState: "proposed" as const,
  trustClass: "user-supplied" as const,
  content: "lifecycle contract fixture",
  provenance: "test",
  retentionState: "active" as const,
  createdAt: "2026-12-14T00:00:00.000Z",
  updatedAt: "2026-12-14T00:00:00.000Z",
  audit: [],
};

function thrownProtocolError(run: () => unknown): {
  code: ProtocolValidationError["code"];
  message: string;
} {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ProtocolValidationError);
  const failure = caught as ProtocolValidationError;
  return { code: failure.code, message: failure.message };
}

describe("protocol lifecycle contracts (P2.B1 Stage A)", () => {
  it("locks TrustClass and RetentionState unions, barrel metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    const lifecycleSource = readFileSync(lifecycleContractsPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(lifecycleSource, lifecycleContractsPath),
    ).toMatchObject(lifecycleMetrics);
    expect(lifecycleSource).toContain(trustClassDefinition);
    expect(lifecycleSource).toContain(retentionStateDefinition);
    expect(source).not.toContain(trustClassDefinition);
    expect(source).not.toContain(retentionStateDefinition);
    expect(source).toContain('from "./lifecycle/lifecycle-contracts.js"');
    expect(source).toContain("export type { RetentionState, TrustClass };");
    expect(source).toMatch(
      /import type \{\s*RetentionState,\s*TrustClass,\s*\} from "\.\/lifecycle\/lifecycle-contracts\.js";/s,
    );

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./lifecycle");
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  });

  it("locks public type imports and representative consumer compatibility", () => {
    for (const trustClass of trustClasses) {
      const validated = validateTaskSummary({
        ...validTaskSummary,
        trustClass,
      });
      expect(validated.trustClass).toBe(trustClass);
    }
    for (const retentionState of retentionStates) {
      const validated = validateTaskSummary({
        ...validTaskSummary,
        retentionState,
      });
      expect(validated.retentionState).toBe(retentionState);
    }

    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTaskSummary,
          trustClass: "not-a-trust-class",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid trustClass" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTaskSummary,
          retentionState: "not-a-retention-state",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid retentionState" });

    const memory = validatePersistentMemoryItem({
      ...validPersistentMemoryItem,
      trustClass: "canonical-policy",
      retentionState: "archived",
    });
    expect(memory.trustClass).toBe("canonical-policy");
    expect(memory.retentionState).toBe("archived");

    const applicationBarrel = readFileSync(
      "packages/application/src/index.ts",
      "utf8",
    );
    expect(applicationBarrel).toMatch(/\bTrustClass\b/);
    expect(applicationBarrel).toMatch(/\bRetentionState\b/);
    expect(applicationBarrel).toContain('from "@intentloom/protocol"');
  });
});
