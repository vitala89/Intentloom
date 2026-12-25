import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  CONFORMANCE_TREND_SUMMARY_METHOD,
  ENGINEERING_CONFORMANCE_METHOD,
  PROTOCOL_VERSION,
  WORKFLOW_DURATION_SUMMARY_METHOD,
  WORKFLOW_REPETITION_SUMMARY_METHOD,
  WORKFLOW_TRANSITION_INTERVALS_METHOD,
  WORKFLOW_VARIANT_SUMMARY_METHOD,
  createConformanceTrendSummaryRequest,
  createEngineeringConformanceRequest,
  createWorkflowDurationSummaryRequest,
  createWorkflowRepetitionSummaryRequest,
  createWorkflowTransitionIntervalsRequest,
  createWorkflowVariantSummaryRequest,
  parseDaemonRequest,
  parseSerializedRequest,
  serializeRequest,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const conformancePath =
  "packages/protocol/src/daemon-read/daemon-read-conformance.ts";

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
const conformanceMetrics = { effectiveCodeLines: 268, physicalLines: 286 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const timeline = {
  caseType: "release" as const,
  caseId: "release:1",
  events: [] as const,
};
const policy = {
  schemaVersion: "1" as const,
  policyId: "policy:release",
  rules: [] as const,
};
const report = {
  operationVersion: 1 as const,
  policyId: "policy:release-v1",
  evaluatedAt: "2026-07-26T00:00:00.000Z",
  caseType: "release" as const,
  caseId: "release:1",
  summary: {
    totalRules: 0,
    passed: 0,
    violations: 0,
    missingEvidence: 0,
    ambiguousEvidence: 0,
    unsupported: 0,
  },
  findings: [] as const,
};

describe("protocol daemon-read conformance and workflow-summary contracts", () => {
  it("locks method strings, barrel metrics, and public names", async () => {
    expect(ENGINEERING_CONFORMANCE_METHOD).toBe(
      "intentloom.engineering.conformance.v1",
    );
    expect(WORKFLOW_VARIANT_SUMMARY_METHOD).toBe(
      "intentloom.workflow.variants.summary.v1",
    );
    expect(WORKFLOW_DURATION_SUMMARY_METHOD).toBe(
      "intentloom.workflow.durations.summary.v1",
    );
    expect(CONFORMANCE_TREND_SUMMARY_METHOD).toBe(
      "intentloom.conformance.trend.summary.v1",
    );
    expect(WORKFLOW_REPETITION_SUMMARY_METHOD).toBe(
      "intentloom.workflow.repetitions.summary.v1",
    );
    expect(WORKFLOW_TRANSITION_INTERVALS_METHOD).toBe(
      "intentloom.workflow.transitions.intervals.v1",
    );
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    const conformanceSource = readFileSync(conformancePath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(conformanceSource, conformancePath),
    ).toMatchObject(conformanceMetrics);
    expect(existsSync(conformancePath)).toBe(true);
    expect(conformanceSource).toContain(
      "export interface EngineeringConformanceParams {",
    );
    expect(conformanceSource).toContain(
      "export interface EngineeringConformanceResultPayload {",
    );
    expect(conformanceSource).toContain(
      "export type EngineeringConformanceRequest =",
    );
    expect(conformanceSource).toContain(
      "export type EngineeringConformanceResponse =",
    );
    expect(conformanceSource).toContain(
      "export interface WorkflowVariantSummaryParams {",
    );
    expect(conformanceSource).toContain(
      "export interface WorkflowDurationSummaryParams {",
    );
    expect(conformanceSource).toContain(
      "export interface ConformanceTrendSummaryParams {",
    );
    expect(conformanceSource).toContain(
      "export interface WorkflowRepetitionSummaryParams {",
    );
    expect(conformanceSource).toContain(
      "export interface WorkflowTransitionIntervalsParams {",
    );
    expect(conformanceSource).toContain(
      "export function createEngineeringConformanceRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowVariantSummaryRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowDurationSummaryRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createConformanceTrendSummaryRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowRepetitionSummaryRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowTransitionIntervalsRequest(",
    );
    expect(conformanceSource).toContain(
      "export function createEngineeringConformanceResponse(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowVariantSummaryResponse(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowDurationSummaryResponse(",
    );
    expect(conformanceSource).toContain(
      "export function createConformanceTrendSummaryResponse(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowRepetitionSummaryResponse(",
    );
    expect(conformanceSource).toContain(
      "export function createWorkflowTransitionIntervalsResponse(",
    );
    expect(conformanceSource).toContain(
      'from "../engineering-conformance/engineering-conformance-report.js"',
    );
    expect(conformanceSource).toContain(
      'from "../workflow-summary/workflow-summary-reports.js"',
    );
    expect(conformanceSource).toContain(
      'from "../workflow-summary/workflow-summary-transition.js"',
    );
    expect(conformanceSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(
      "export interface EngineeringConformanceParams {",
    );
    expect(source).not.toContain(
      "export function createEngineeringConformanceRequest(",
    );
    expect(source).not.toContain(
      "export function createWorkflowVariantSummaryRequest(",
    );
    expect(source).not.toContain(
      "export function createWorkflowDurationSummaryRequest(",
    );
    expect(source).not.toContain(
      "export function createConformanceTrendSummaryRequest(",
    );
    expect(source).not.toContain(
      "export function createWorkflowRepetitionSummaryRequest(",
    );
    expect(source).not.toContain(
      "export function createWorkflowTransitionIntervalsRequest(",
    );
    expect(source).not.toContain(
      "export function createEngineeringConformanceResponse(",
    );
    expect(source).not.toContain(
      "export function createWorkflowVariantSummaryResponse(",
    );
    expect(source).not.toContain(
      "export function createConformanceTrendSummaryResponse(",
    );
    expect(source).not.toContain(
      "export function createWorkflowTransitionIntervalsResponse(",
    );
    expect(source).toContain('from "./daemon-read/daemon-read-conformance.js"');
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    const parseSource = readFileSync(
      "packages/protocol/src/daemon-read/daemon-read-dispatch-parse.ts",
      "utf8",
    );
    expect(parseSource).toContain(
      "if (value.method === ENGINEERING_CONFORMANCE_METHOD)",
    );
    expect(parseSource).toContain(
      "if (value.method === WORKFLOW_VARIANT_SUMMARY_METHOD)",
    );
    expect(parseSource).toContain(
      "if (value.method === WORKFLOW_DURATION_SUMMARY_METHOD)",
    );
    expect(parseSource).toContain(
      "if (value.method === CONFORMANCE_TREND_SUMMARY_METHOD)",
    );
    expect(parseSource).toContain(
      "if (value.method === WORKFLOW_REPETITION_SUMMARY_METHOD)",
    );
    expect(parseSource).toContain(
      "if (value.method === WORKFLOW_TRANSITION_INTERVALS_METHOD)",
    );
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-conformance");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.createEngineeringConformanceRequest).toBe(
      "function",
    );
    expect(typeof protocol.createEngineeringConformanceResponse).toBe(
      "function",
    );
    expect(typeof protocol.createWorkflowVariantSummaryRequest).toBe(
      "function",
    );
    expect(typeof protocol.createConformanceTrendSummaryRequest).toBe(
      "function",
    );
    expect(typeof protocol.createWorkflowTransitionIntervalsResponse).toBe(
      "function",
    );
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const dependencyReport = collectDependencyReport(sources);
    expect(
      dependencyReport.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      dependencyReport.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks conformance and workflow request factories, serialization, and dispatcher parsing", () => {
    const conformance = createEngineeringConformanceRequest("c1", {
      root: "/project",
      timeline,
      policy,
    });
    expect(conformance).toEqual({
      jsonrpc: "2.0",
      id: "c1",
      method: ENGINEERING_CONFORMANCE_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        timeline,
        policy,
      },
    });
    expect(conformance.params.timeline).toBe(timeline);
    expect(conformance.params.policy).toBe(policy);
    expect(
      createEngineeringConformanceRequest(1, {
        root: "",
        timeline: { bogus: true } as never,
        policy: { bogus: true } as never,
      }).params,
    ).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "",
      timeline: { bogus: true },
      policy: { bogus: true },
    });
    expect(serializeRequest(conformance)).toBe(
      '{"jsonrpc":"2.0","id":"c1","method":"intentloom.engineering.conformance.v1","params":{"protocolVersion":1,"root":"/project","timeline":{"caseType":"release","caseId":"release:1","events":[]},"policy":{"schemaVersion":"1","policyId":"policy:release","rules":[]}}}',
    );
    expect(Buffer.byteLength(serializeRequest(conformance))).toBe(262);
    expect(parseSerializedRequest(serializeRequest(conformance))).toEqual(
      conformance,
    );
    expect(parseDaemonRequest(conformance)).toEqual(conformance);
    expect(parseDaemonRequest(conformance).params.timeline).not.toBe(timeline);
    expect(
      parseDaemonRequest({
        ...conformance,
        extra: true,
        params: { ...conformance.params, extra: true },
      }),
    ).toEqual(conformance);

    const timelines = [timeline, { ...timeline, caseId: "release:2" }];
    const variants = createWorkflowVariantSummaryRequest("v1", { timelines });
    expect(variants.params.timelines).toBe(timelines);
    expect(serializeRequest(variants)).toBe(
      '{"jsonrpc":"2.0","id":"v1","method":"intentloom.workflow.variants.summary.v1","params":{"protocolVersion":1,"timelines":[{"caseType":"release","caseId":"release:1","events":[]},{"caseType":"release","caseId":"release:2","events":[]}]}}',
    );
    expect(Buffer.byteLength(serializeRequest(variants))).toBe(235);
    expect(parseDaemonRequest(variants)).toEqual(variants);
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: WORKFLOW_VARIANT_SUMMARY_METHOD,
        params: { protocolVersion: PROTOCOL_VERSION, timelines: [] },
      }).params.timelines,
    ).toEqual([]);

    const duration = createWorkflowDurationSummaryRequest("d1", {
      timelines: [timeline],
    });
    expect(serializeRequest(duration)).toBe(
      '{"jsonrpc":"2.0","id":"d1","method":"intentloom.workflow.durations.summary.v1","params":{"protocolVersion":1,"timelines":[{"caseType":"release","caseId":"release:1","events":[]}]}}',
    );
    expect(parseDaemonRequest(duration)).toEqual(duration);

    const trend = createConformanceTrendSummaryRequest("t1", {
      reports: [report, { ...report, caseId: "release:2" }],
    });
    expect(serializeRequest(trend)).toBe(
      '{"jsonrpc":"2.0","id":"t1","method":"intentloom.conformance.trend.summary.v1","params":{"protocolVersion":1,"reports":[{"operationVersion":1,"policyId":"policy:release-v1","evaluatedAt":"2026-07-26T00:00:00.000Z","caseType":"release","caseId":"release:1","summary":{"totalRules":0,"passed":0,"violations":0,"missingEvidence":0,"ambiguousEvidence":0,"unsupported":0},"findings":[]},{"operationVersion":1,"policyId":"policy:release-v1","evaluatedAt":"2026-07-26T00:00:00.000Z","caseType":"release","caseId":"release:2","summary":{"totalRules":0,"passed":0,"violations":0,"missingEvidence":0,"ambiguousEvidence":0,"unsupported":0},"findings":[]}]}}',
    );
    expect(Buffer.byteLength(serializeRequest(trend))).toBe(645);
    expect(parseDaemonRequest(trend)).toEqual(trend);
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: CONFORMANCE_TREND_SUMMARY_METHOD,
        params: { protocolVersion: PROTOCOL_VERSION, reports: [] },
      }).params.reports,
    ).toEqual([]);

    const repetition = createWorkflowRepetitionSummaryRequest("r1", {
      timelines: [timeline],
    });
    expect(serializeRequest(repetition)).toBe(
      '{"jsonrpc":"2.0","id":"r1","method":"intentloom.workflow.repetitions.summary.v1","params":{"protocolVersion":1,"timelines":[{"caseType":"release","caseId":"release:1","events":[]}]}}',
    );
    expect(parseDaemonRequest(repetition)).toEqual(repetition);

    const transitions = createWorkflowTransitionIntervalsRequest("tr1", {
      timelines: [timeline],
    });
    expect(serializeRequest(transitions)).toBe(
      '{"jsonrpc":"2.0","id":"tr1","method":"intentloom.workflow.transitions.intervals.v1","params":{"protocolVersion":1,"timelines":[{"caseType":"release","caseId":"release:1","events":[]}]}}',
    );
    expect(parseDaemonRequest(transitions)).toEqual(transitions);
  });
});
