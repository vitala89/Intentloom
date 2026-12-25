import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type TaskCheckpoint,
  type TaskCheckpointState,
  type TaskRedirectRequest,
  validateTaskCheckpoint,
  validateTaskRedirectRequest,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const checkpointPath =
  "packages/protocol/src/task-checkpoint/task-checkpoint.ts";
const rankingPath =
  "packages/protocol/src/semantic-ranking/semantic-ranking.ts";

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
const checkpointMetrics = { effectiveCodeLines: 85, physicalLines: 94 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const stateDefinition = `export type TaskCheckpointState =
  "active" | "paused" | "cancelled" | "redirected" | "resumed";`;

const checkpointDefinition = `export interface TaskCheckpoint {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly taskId: string;
  readonly state: TaskCheckpointState;
  readonly completedSteps: readonly string[];
  readonly unresolvedWork: readonly string[];
  readonly createdSnapshotChecksum: string;
  readonly invalidatedPlans: readonly string[];
  readonly createdAt: string;
  readonly updatedAt: string;
}`;

const redirectDefinition = `export interface TaskRedirectRequest {
  readonly checkpointId: string;
  readonly newIntent: string;
  readonly reason?: string;
}`;

const resumeDefinition = `export interface TaskResumeResult {
  readonly checkpointId: string;
  readonly verifiedRoot: string;
  readonly valid: boolean;
  readonly invalidatedCount: number;
  readonly resumedAt: string;
}`;

const validateCheckpointSignature =
  "export function validateTaskCheckpoint(value: unknown): TaskCheckpoint {";
const validateRedirectSignature =
  "export function validateTaskRedirectRequest(\n  value: unknown,\n): TaskRedirectRequest {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const checkpointStates = [
  "active",
  "paused",
  "cancelled",
  "redirected",
  "resumed",
] as const satisfies readonly TaskCheckpointState[];

const validCheckpoint = {
  schemaVersion: "1",
  id: "chk-1",
  taskId: "task-101",
  state: "active",
  completedSteps: ["Step 1"],
  unresolvedWork: ["Step 2"],
  createdSnapshotChecksum: "abcdef",
  invalidatedPlans: [],
  createdAt: "2026-07-26T00:00:00.000Z",
  updatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies TaskCheckpoint;

const validCheckpointSerialized =
  '{"schemaVersion":"1","id":"chk-1","taskId":"task-101","state":"active","completedSteps":["Step 1"],"unresolvedWork":["Step 2"],"createdSnapshotChecksum":"abcdef","invalidatedPlans":[],"createdAt":"2026-07-26T00:00:00.000Z","updatedAt":"2026-07-26T00:00:00.000Z"}';

const validRedirect = {
  checkpointId: "c1",
  newIntent: "go",
} as const satisfies TaskRedirectRequest;

const validRedirectSerialized = '{"checkpointId":"c1","newIntent":"go"}';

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

describe("protocol task checkpoint (P2.B15 Stage A)", () => {
  it("locks task checkpoint extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const checkpointSource = readFileSync(checkpointPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(checkpointSource, checkpointPath),
    ).toMatchObject(checkpointMetrics);
    expect(existsSync(checkpointPath)).toBe(true);
    expect(existsSync(rankingPath)).toBe(true);
    expect(checkpointSource).toContain(stateDefinition);
    expect(checkpointSource).toContain(checkpointDefinition);
    expect(checkpointSource).toContain(redirectDefinition);
    expect(checkpointSource).toContain(resumeDefinition);
    expect(checkpointSource).toContain(validateCheckpointSignature);
    expect(checkpointSource).toContain(validateRedirectSignature);
    expect(checkpointSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(checkpointSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(checkpointSource).toMatch(/^export type TaskCheckpointState =/m);
    expect(checkpointSource).toMatch(/^export interface TaskCheckpoint \{/m);
    expect(checkpointSource).toMatch(
      /^export interface TaskRedirectRequest \{/m,
    );
    expect(checkpointSource).toMatch(/^export interface TaskResumeResult \{/m);
    expect(checkpointSource).toMatch(
      /^export function validateTaskCheckpoint\(/m,
    );
    expect(checkpointSource).toMatch(
      /^export function validateTaskRedirectRequest\(/m,
    );
    expect(checkpointSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(stateDefinition);
    expect(source).not.toContain(checkpointDefinition);
    expect(source).not.toContain(redirectDefinition);
    expect(source).not.toContain(resumeDefinition);
    expect(source).not.toContain(validateCheckpointSignature);
    expect(source).not.toContain(validateRedirectSignature);
    expect(source).toContain('from "./task-checkpoint/task-checkpoint.js"');
    expect(source).toContain(
      'export * from "./task-checkpoint/task-checkpoint.js"',
    );
    expect(source).toContain(
      'export * from "./task-checkpoint/task-checkpoint.js"',
    );
    expect(source).not.toMatch(/^export type TaskCheckpointState =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toContain('from "./context-retrieval/context-retrieval.js"');

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./task-checkpoint");
    expect(packageJson.exports).not.toHaveProperty("./task-checkpoint.ts");
    expect(packageJson.exports).not.toHaveProperty("./semantic-ranking");
    expect(packageJson.exports).not.toHaveProperty("./semantic-ranking.ts");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateTaskCheckpoint).toBe("function");
    expect(typeof protocol.validateTaskRedirectRequest).toBe("function");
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

  it("locks validateTaskCheckpoint through the public API", () => {
    const accepted = validateTaskCheckpoint(validCheckpoint);
    expect(accepted).toStrictEqual(validCheckpoint);
    expect(accepted).not.toBe(validCheckpoint);
    expect(accepted.completedSteps).toBe(validCheckpoint.completedSteps);
    expect(accepted.unresolvedWork).toBe(validCheckpoint.unresolvedWork);
    expect(accepted.invalidatedPlans).toBe(validCheckpoint.invalidatedPlans);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "taskId",
      "state",
      "completedSteps",
      "unresolvedWork",
      "createdSnapshotChecksum",
      "invalidatedPlans",
      "createdAt",
      "updatedAt",
    ]);
    expect(JSON.stringify(accepted)).toBe(validCheckpointSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validCheckpointSerialized),
    );

    expect(
      validateTaskCheckpoint({ ...validCheckpoint, extra: "drop-me" }),
    ).toStrictEqual(validCheckpoint);
    expect(
      validateTaskCheckpoint({
        ...validCheckpoint,
        completedSteps: [],
        unresolvedWork: [],
        invalidatedPlans: [],
      }),
    ).toMatchObject({
      completedSteps: [],
      unresolvedWork: [],
      invalidatedPlans: [],
    });
    expect(
      validateTaskCheckpoint({
        ...validCheckpoint,
        completedSteps: [""],
      }).completedSteps,
    ).toEqual([""]);
    expect(
      validateTaskCheckpoint({
        ...validCheckpoint,
        completedSteps: ["a", "a"],
      }).completedSteps,
    ).toEqual(["a", "a"]);

    for (const state of checkpointStates) {
      expect(validateTaskCheckpoint({ ...validCheckpoint, state }).state).toBe(
        state,
      );
    }

    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, state: "ACTIVE" }),
      ),
    ).toEqual({ code: -32602, message: "invalid state: ACTIVE" });
  });

  it("locks validateTaskRedirectRequest through the public API", () => {
    const accepted = validateTaskRedirectRequest(validRedirect);
    expect(accepted).toStrictEqual(validRedirect);
    expect(accepted).not.toBe(validRedirect);
    expect(Object.keys(accepted)).toEqual(["checkpointId", "newIntent"]);
    expect(JSON.stringify(accepted)).toBe(validRedirectSerialized);
    expect(accepted).not.toHaveProperty("reason");

    const withReason = validateTaskRedirectRequest({
      ...validRedirect,
      reason: "why",
    });
    expect(withReason).toStrictEqual({
      checkpointId: "c1",
      newIntent: "go",
      reason: "why",
    });
    expect(Object.keys(withReason)).toEqual([
      "checkpointId",
      "newIntent",
      "reason",
    ]);
    expect(JSON.stringify(withReason)).toBe(
      '{"checkpointId":"c1","newIntent":"go","reason":"why"}',
    );

    expect(
      validateTaskRedirectRequest({ ...validRedirect, reason: "" }),
    ).toStrictEqual(validRedirect);
    expect(
      validateTaskRedirectRequest({ ...validRedirect, reason: " " }).reason,
    ).toBe(" ");
    expect(
      validateTaskRedirectRequest({ ...validRedirect, reason: 1 }),
    ).toStrictEqual(validRedirect);
    expect(
      validateTaskRedirectRequest({ ...validRedirect, reason: null }),
    ).toStrictEqual(validRedirect);
    expect(
      validateTaskRedirectRequest({ ...validRedirect, extra: true }),
    ).toStrictEqual(validRedirect);
  });
});
