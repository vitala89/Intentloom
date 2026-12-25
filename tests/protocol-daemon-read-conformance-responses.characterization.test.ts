import { describe, expect, it } from "vitest";
import {
  PROTOCOL_VERSION,
  ProtocolValidationError,
  createConformanceTrendSummaryResponse,
  createEngineeringConformanceResponse,
  createWorkflowDurationSummaryResponse,
  createWorkflowRepetitionSummaryResponse,
  createWorkflowTransitionIntervalsResponse,
  createWorkflowVariantSummaryResponse,
} from "../packages/protocol/src/index.js";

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

describe("protocol daemon-read conformance and workflow-summary responses", () => {
  it("locks response factories and report validation", () => {
    const conformance = createEngineeringConformanceResponse("c1", { report });
    expect(conformance).toEqual({
      jsonrpc: "2.0",
      id: "c1",
      result: { protocolVersion: PROTOCOL_VERSION, report },
    });
    expect(conformance.result.report).not.toBe(report);
    expect(JSON.stringify(conformance)).toBe(
      '{"jsonrpc":"2.0","id":"c1","result":{"protocolVersion":1,"report":{"operationVersion":1,"policyId":"policy:release-v1","evaluatedAt":"2026-07-26T00:00:00.000Z","caseType":"release","caseId":"release:1","summary":{"totalRules":0,"passed":0,"violations":0,"missingEvidence":0,"ambiguousEvidence":0,"unsupported":0},"findings":[]}}}',
    );
    expect(
      thrownProtocolError(() =>
        createEngineeringConformanceResponse("x", { report: {} as never }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });

    const variants = createWorkflowVariantSummaryResponse("v1", {
      report: {
        operationVersion: 1,
        caseType: "release",
        timelineCount: 2,
        timestampCoverage: "unavailable",
        variants: [],
      },
    });
    expect(JSON.stringify(variants)).toBe(
      '{"jsonrpc":"2.0","id":"v1","result":{"protocolVersion":1,"report":{"operationVersion":1,"caseType":"release","timelineCount":2,"timestampCoverage":"unavailable","variants":[]}}}',
    );
    expect(
      thrownProtocolError(() =>
        createWorkflowVariantSummaryResponse("x", { report: {} as never }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow variant summary report is invalid",
    });

    const duration = createWorkflowDurationSummaryResponse("d1", {
      report: {
        operationVersion: 1,
        caseType: "release",
        timelineCount: 2,
        timestampCoverage: "unavailable",
        observableCaseCount: 0,
      },
    });
    expect(JSON.stringify(duration)).toBe(
      '{"jsonrpc":"2.0","id":"d1","result":{"protocolVersion":1,"report":{"operationVersion":1,"caseType":"release","timelineCount":2,"timestampCoverage":"unavailable","observableCaseCount":0}}}',
    );
    expect(
      thrownProtocolError(() =>
        createWorkflowDurationSummaryResponse("x", { report: {} as never }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow duration summary report is invalid",
    });

    const trend = createConformanceTrendSummaryResponse("t1", {
      report: {
        operationVersion: 1,
        caseType: "release",
        policyId: "p",
        reportCount: 2,
        findingCount: 0,
        statusCounts: {
          pass: 0,
          violation: 0,
          "missing-evidence": 0,
          "ambiguous-evidence": 0,
          unsupported: 0,
        },
        severityCounts: { error: 0, warning: 0, info: 0 },
      },
    });
    expect(JSON.stringify(trend)).toBe(
      '{"jsonrpc":"2.0","id":"t1","result":{"protocolVersion":1,"report":{"operationVersion":1,"caseType":"release","policyId":"p","reportCount":2,"findingCount":0,"statusCounts":{"pass":0,"violation":0,"missing-evidence":0,"ambiguous-evidence":0,"unsupported":0},"severityCounts":{"error":0,"warning":0,"info":0}}}}',
    );
    expect(
      thrownProtocolError(() =>
        createConformanceTrendSummaryResponse("x", { report: {} as never }),
      ),
    ).toEqual({
      code: -32602,
      message: "conformance trend summary report is invalid",
    });

    const repetition = createWorkflowRepetitionSummaryResponse("r1", {
      report: {
        operationVersion: 1,
        caseType: "release",
        timelineCount: 2,
        repeatedActivities: [],
      },
    });
    expect(JSON.stringify(repetition)).toBe(
      '{"jsonrpc":"2.0","id":"r1","result":{"protocolVersion":1,"report":{"operationVersion":1,"caseType":"release","timelineCount":2,"repeatedActivities":[]}}}',
    );
    expect(
      thrownProtocolError(() =>
        createWorkflowRepetitionSummaryResponse("x", {
          report: {
            operationVersion: 1,
            caseType: "release",
            timelineCount: 1,
            repeatedActivities: [],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be at least two",
    });

    const transitions = createWorkflowTransitionIntervalsResponse("tr1", {
      report: {
        operationVersion: 1,
        caseType: "release",
        timelineCount: 2,
        timestampCoverage: "unavailable",
        observableIntervalCount: 0,
        transitions: [],
      },
    });
    expect(JSON.stringify(transitions)).toBe(
      '{"jsonrpc":"2.0","id":"tr1","result":{"protocolVersion":1,"report":{"operationVersion":1,"caseType":"release","timelineCount":2,"timestampCoverage":"unavailable","observableIntervalCount":0,"transitions":[]}}}',
    );
    expect(
      thrownProtocolError(() =>
        createWorkflowTransitionIntervalsResponse("x", {
          report: {
            operationVersion: 1,
            caseType: "release",
            timelineCount: 1,
            timestampCoverage: "unavailable",
            observableIntervalCount: 0,
            transitions: [],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be at least two",
    });
  });
});
