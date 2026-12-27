import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type RetentionState,
  type TrustClass,
  validatePersistentMemoryItem,
  validateTaskSummary,
} from "@intentloom/protocol";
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
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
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
    expect(source).toContain(
      'export * from "./lifecycle/lifecycle-contracts.js"',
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
