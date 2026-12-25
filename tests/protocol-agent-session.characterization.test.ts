import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentSessionItem,
  type AgentSessionState,
  type RetentionState,
  type TrustClass,
  validateAgentSessionItem,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const sessionPath = "packages/protocol/src/agent-session/agent-session-item.ts";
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
const sessionMetrics = { effectiveCodeLines: 100, physicalLines: 107 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const stateDefinition = `export type AgentSessionState = "active" | "closed" | "compacted" | "archived";`;

const itemDefinition = `export interface AgentSessionItem {
  readonly schemaVersion: "1";
  readonly sessionId: string;
  readonly projectId: string;
  readonly state: AgentSessionState;
  readonly activeTask: string;
  readonly unresolvedQuestions: readonly string[];
  readonly decisions: readonly string[];
  readonly outcomes: readonly string[];
  readonly trustClass: TrustClass;
  readonly retentionPolicy: RetentionState;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly closedAt?: string;
  readonly metadata?: Record<string, unknown>;
}`;

const validateItemSignature =
  "export function validateAgentSessionItem(value: unknown): AgentSessionItem {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const sessionStates = [
  "active",
  "closed",
  "compacted",
  "archived",
] as const satisfies readonly AgentSessionState[];

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

const retentionPolicies = [
  "active",
  "archived",
  "superseded",
  "deleted",
] as const satisfies readonly RetentionState[];

const validItem = {
  schemaVersion: "1",
  sessionId: "sess-1",
  projectId: "project-local",
  state: "active",
  activeTask: "characterize",
  unresolvedQuestions: ["q1"],
  decisions: ["d1"],
  outcomes: ["o1"],
  trustClass: "user-supplied",
  retentionPolicy: "active",
  createdAt: "2026-12-20T00:00:00.000Z",
  updatedAt: "2026-12-20T00:00:00.000Z",
} as const satisfies AgentSessionItem;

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

describe("protocol agent session item (P2.B12 Stage A)", () => {
  it("locks agent session extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const sessionSource = readFileSync(sessionPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(sessionSource, sessionPath)).toMatchObject(
      sessionMetrics,
    );
    expect(existsSync(sessionPath)).toBe(true);
    expect(sessionSource).toContain(stateDefinition);
    expect(sessionSource).toContain(itemDefinition);
    expect(sessionSource).toContain(validateItemSignature);
    expect(sessionSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(sessionSource).toContain('from "../protocol-validation-error.js"');
    expect(sessionSource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(sessionSource).toMatch(/^export type AgentSessionState =/m);
    expect(sessionSource).toMatch(/^export interface AgentSessionItem \{/m);
    expect(sessionSource).toMatch(
      /^export function validateAgentSessionItem\(/m,
    );
    expect(sessionSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(stateDefinition);
    expect(source).not.toContain(itemDefinition);
    expect(source).not.toContain(validateItemSignature);
    expect(source).toContain('from "./agent-session/agent-session-item.js"');
    expect(source).toContain(
      'export * from "./agent-session/agent-session-item.js"',
    );
    expect(source).toContain(
      'export * from "./agent-session/agent-session-item.js"',
    );
    expect(source).not.toMatch(/^export type AgentSessionState =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./agent-session");
    expect(packageJson.exports).not.toHaveProperty("./agent-session-item");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateAgentSessionItem).toBe("function");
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

  it("locks validateAgentSessionItem through the public API", () => {
    const accepted = validateAgentSessionItem(validItem);
    expect(accepted).toStrictEqual(validItem);
    expect(accepted).not.toBe(validItem);
    expect(accepted.unresolvedQuestions).toBe(validItem.unresolvedQuestions);
    expect(accepted.decisions).toBe(validItem.decisions);
    expect(accepted.outcomes).toBe(validItem.outcomes);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "sessionId",
      "projectId",
      "state",
      "activeTask",
      "unresolvedQuestions",
      "decisions",
      "outcomes",
      "trustClass",
      "retentionPolicy",
      "createdAt",
      "updatedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validItemSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validItem));

    for (const state of sessionStates) {
      expect(validateAgentSessionItem({ ...validItem, state }).state).toBe(
        state,
      );
    }
    for (const trustClass of trustClasses) {
      expect(
        validateAgentSessionItem({ ...validItem, trustClass }).trustClass,
      ).toBe(trustClass);
    }
    for (const retentionPolicy of retentionPolicies) {
      expect(
        validateAgentSessionItem({ ...validItem, retentionPolicy })
          .retentionPolicy,
      ).toBe(retentionPolicy);
    }

    const closedAt = "2026-12-20T01:00:00.000Z";
    const metadata = { source: "fixture", nested: { n: 1 } };
    const withOptionals = validateAgentSessionItem({
      ...validItem,
      closedAt,
      metadata,
      extra: "drop-me",
    });
    expect(withOptionals).toStrictEqual({
      ...validItem,
      closedAt,
      metadata,
    });
    expect(withOptionals.metadata).toBe(metadata);
    expect(Object.keys(withOptionals)).toEqual([
      "schemaVersion",
      "sessionId",
      "projectId",
      "state",
      "activeTask",
      "unresolvedQuestions",
      "decisions",
      "outcomes",
      "trustClass",
      "retentionPolicy",
      "createdAt",
      "updatedAt",
      "closedAt",
      "metadata",
    ]);

    expect(
      validateAgentSessionItem({ ...validItem, closedAt: "" }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, closedAt: 1 }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, closedAt: null }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, metadata: [] }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, metadata: "x" }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, metadata: null }),
    ).toStrictEqual(validItem);
    expect(
      validateAgentSessionItem({ ...validItem, closedAt: " " }).closedAt,
    ).toBe(" ");
    expect(
      validateAgentSessionItem({
        ...validItem,
        unresolvedQuestions: [""],
      }).unresolvedQuestions,
    ).toEqual([""]);
    expect(
      validateAgentSessionItem({ ...validItem, activeTask: " " }).activeTask,
    ).toBe(" ");

    expect(
      validateAgentSessionItem({
        ...validItem,
        trustClass: "not-a-trust-class",
      }).trustClass,
    ).toBe("not-a-trust-class");
    expect(
      validateAgentSessionItem({
        ...validItem,
        retentionPolicy: "kept",
      }).retentionPolicy,
    ).toBe("kept");
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, state: "unknown" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid agent session state",
    });
  });
});
