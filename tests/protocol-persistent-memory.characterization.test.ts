import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type MemoryApproval,
  type MemoryClassification,
  type PersistentMemoryItem,
  type RetentionState,
  type TrustClass,
  validatePersistentMemoryItem,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const memoryPath =
  "packages/protocol/src/persistent-memory/persistent-memory-item.ts";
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
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const memoryMetrics = { effectiveCodeLines: 177, physicalLines: 184 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const classificationDefinition = `export type MemoryClassification =
  | "canonical-intent"
  | "verified-evidence"
  | "accepted-decision"
  | "working-context"
  | "untrusted-observation";`;

const lifecycleStateDefinition = `export type MemoryLifecycleState =
  "proposed" | "accepted" | "superseded" | "deleted";`;

const approvalDefinition = `export interface MemoryApproval {
  readonly approvedBy: string;
  readonly evidence: string;
  readonly approvedAt: string;
}`;

const itemDefinition = `export interface PersistentMemoryItem {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly projectId: string;
  readonly classification: MemoryClassification;
  readonly lifecycleState: MemoryLifecycleState;
  readonly trustClass: TrustClass;
  readonly content: string;
  readonly provenance: string;
  readonly retentionState: RetentionState;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly approval?: MemoryApproval;
  readonly supersedesId?: string;
  readonly audit: readonly string[];
}`;

const validateItemSignature =
  "export function validatePersistentMemoryItem(\n  value: unknown,\n): PersistentMemoryItem {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const classifications = [
  "canonical-intent",
  "verified-evidence",
  "accepted-decision",
  "working-context",
  "untrusted-observation",
] as const satisfies readonly MemoryClassification[];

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

const validApproval = {
  approvedBy: "owner",
  evidence: "review",
  approvedAt: "2026-12-14T00:00:00.000Z",
} as const satisfies MemoryApproval;

const validItem = {
  schemaVersion: "1",
  id: "memory-1",
  projectId: "project-local",
  classification: "working-context",
  lifecycleState: "proposed",
  trustClass: "user-supplied",
  content: "lifecycle contract fixture",
  provenance: "test",
  retentionState: "active",
  createdAt: "2026-12-14T00:00:00.000Z",
  updatedAt: "2026-12-14T00:00:00.000Z",
  audit: [],
} as const satisfies PersistentMemoryItem;

const validItemSerializedBytes = Buffer.byteLength(JSON.stringify(validItem));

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

describe("protocol persistent memory item (P2.B11 Stage A)", () => {
  it("locks persistent memory extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const memorySource = readFileSync(memoryPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(memorySource, memoryPath)).toMatchObject(
      memoryMetrics,
    );
    expect(existsSync(memoryPath)).toBe(true);
    expect(memorySource).toContain(classificationDefinition);
    expect(memorySource).toContain(lifecycleStateDefinition);
    expect(memorySource).toContain(approvalDefinition);
    expect(memorySource).toContain(itemDefinition);
    expect(memorySource).toContain(validateItemSignature);
    expect(memorySource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(memorySource).toContain('from "../protocol-validation-error.js"');
    expect(memorySource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(memorySource).toMatch(/^export type MemoryClassification =/m);
    expect(memorySource).toMatch(/^export type MemoryLifecycleState =/m);
    expect(memorySource).toMatch(/^export interface MemoryApproval \{/m);
    expect(memorySource).toMatch(/^export interface PersistentMemoryItem \{/m);
    expect(memorySource).toMatch(
      /^export function validatePersistentMemoryItem\(/m,
    );
    expect(memorySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(classificationDefinition);
    expect(source).not.toContain(lifecycleStateDefinition);
    expect(source).not.toContain(approvalDefinition);
    expect(source).not.toContain(itemDefinition);
    expect(source).not.toContain(validateItemSignature);
    expect(source).toContain(
      'from "./persistent-memory/persistent-memory-item.js"',
    );
    expect(source).toContain(
      'export * from "./persistent-memory/persistent-memory-item.js"',
    );
    expect(source).toContain(
      'export * from "./persistent-memory/persistent-memory-item.js"',
    );
    expect(source).not.toMatch(/^export type MemoryClassification =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./persistent-memory");
    expect(packageJson.exports).not.toHaveProperty("./persistent-memory-item");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validatePersistentMemoryItem).toBe("function");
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
  }, 60_000);

  it("locks validatePersistentMemoryItem through the public API", () => {
    const accepted = validatePersistentMemoryItem(validItem);
    expect(accepted).toStrictEqual(validItem);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "projectId",
      "classification",
      "lifecycleState",
      "trustClass",
      "content",
      "provenance",
      "retentionState",
      "createdAt",
      "updatedAt",
      "audit",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validItemSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validItem));

    for (const classification of classifications) {
      expect(
        validatePersistentMemoryItem({ ...validItem, classification })
          .classification,
      ).toBe(classification);
    }
    for (const lifecycleState of [
      "proposed",
      "superseded",
      "deleted",
    ] as const) {
      expect(
        validatePersistentMemoryItem({ ...validItem, lifecycleState })
          .lifecycleState,
      ).toBe(lifecycleState);
    }
    for (const trustClass of trustClasses) {
      expect(
        validatePersistentMemoryItem({ ...validItem, trustClass }).trustClass,
      ).toBe(trustClass);
    }
    for (const retentionState of retentionStates) {
      expect(
        validatePersistentMemoryItem({ ...validItem, retentionState })
          .retentionState,
      ).toBe(retentionState);
    }

    const acceptedItem = validatePersistentMemoryItem({
      ...validItem,
      lifecycleState: "accepted",
      approval: validApproval,
    });
    expect(acceptedItem.approval).toStrictEqual(validApproval);
    expect(Object.keys(acceptedItem.approval!)).toEqual([
      "approvedBy",
      "evidence",
      "approvedAt",
    ]);
    expect(Object.keys(acceptedItem)).toEqual([
      "schemaVersion",
      "id",
      "projectId",
      "classification",
      "lifecycleState",
      "trustClass",
      "content",
      "provenance",
      "retentionState",
      "createdAt",
      "updatedAt",
      "approval",
      "audit",
    ]);

    const withOptionals = validatePersistentMemoryItem({
      ...validItem,
      approval: { ...validApproval, extra: 1 },
      supersedesId: "old",
      extra: "drop-me",
    });
    expect(withOptionals).toStrictEqual({
      ...validItem,
      approval: validApproval,
      supersedesId: "old",
    });
    expect(Object.keys(withOptionals)).toEqual([
      "schemaVersion",
      "id",
      "projectId",
      "classification",
      "lifecycleState",
      "trustClass",
      "content",
      "provenance",
      "retentionState",
      "createdAt",
      "updatedAt",
      "approval",
      "supersedesId",
      "audit",
    ]);

    expect(
      validatePersistentMemoryItem({ ...validItem, supersedesId: 1 }),
    ).toStrictEqual(validItem);
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
          approval: "yes",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "accepted memory requires approval evidence",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
          approval: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "accepted memory requires approval evidence",
    });
    expect(
      validatePersistentMemoryItem({ ...validItem, content: " " }).content,
    ).toBe(" ");

    expect(
      validatePersistentMemoryItem({
        ...validItem,
        trustClass: "not-a-trust-class",
      }).trustClass,
    ).toBe("not-a-trust-class");
    expect(
      validatePersistentMemoryItem({
        ...validItem,
        retentionState: "kept",
      }).retentionState,
    ).toBe("kept");
  });
});
