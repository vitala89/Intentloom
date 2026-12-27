import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type WorkflowElapsedMinutes,
  type WorkflowTransitionInterval,
  type WorkflowTransitionIntervalsReport,
  validateWorkflowTransitionIntervalsReport,
} from "@intentloom/protocol";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const workflowTransitionPath =
  "packages/protocol/src/workflow-summary/workflow-summary-transition.ts";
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
const workflowTransitionMetrics = {
  effectiveCodeLines: 173,
  physicalLines: 181,
};

const workflowTransitionIntervalDefinition = `export interface WorkflowTransitionInterval {
  readonly from: string;
  readonly to: string;
  readonly intervalCount: number;
  readonly observableCaseCount: number;
  readonly elapsedMinutes: WorkflowElapsedMinutes;
}`;

const workflowTransitionIntervalsReportDefinition = `export interface WorkflowTransitionIntervalsReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly observableIntervalCount: number;
  readonly transitions: readonly WorkflowTransitionInterval[];
}`;

const validateWorkflowTransitionIntervalsReportSignature =
  "export function validateWorkflowTransitionIntervalsReport(\n  value: unknown,\n): WorkflowTransitionIntervalsReport {";

const emptyTransitionsGuardMessage =
  "transitions must be empty when no intervals are observable";

const validElapsedMinutes = {
  minimum: 1,
  median: 2,
  maximum: 3,
} as const satisfies WorkflowElapsedMinutes;

const validTransition = {
  from: "a",
  to: "b",
  intervalCount: 1,
  observableCaseCount: 1,
  elapsedMinutes: validElapsedMinutes,
} as const satisfies WorkflowTransitionInterval;

const validReport = {
  operationVersion: 1,
  caseType: "pull-request",
  timelineCount: 2,
  timestampCoverage: "complete",
  observableIntervalCount: 1,
  transitions: [validTransition],
} as const satisfies WorkflowTransitionIntervalsReport;

const validSerializedBytes = Buffer.byteLength(JSON.stringify(validReport));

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

describe("protocol workflow transition report (P2.B3 Stage A)", () => {
  it("locks transition extraction structure, baseline metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    const transitionSource = readFileSync(workflowTransitionPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(transitionSource, workflowTransitionPath),
    ).toMatchObject(workflowTransitionMetrics);
    expect(existsSync(workflowTransitionPath)).toBe(true);
    expect(transitionSource).toContain(workflowTransitionIntervalDefinition);
    expect(transitionSource).toContain(
      workflowTransitionIntervalsReportDefinition,
    );
    expect(transitionSource).toContain(
      validateWorkflowTransitionIntervalsReportSignature,
    );
    expect(transitionSource).toContain(emptyTransitionsGuardMessage);
    expect(transitionSource).toContain(
      'from "./workflow-summary-contracts.js"',
    );
    expect(transitionSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(transitionSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(transitionSource).toMatch(
      /^export interface WorkflowTransitionInterval \{/m,
    );
    expect(transitionSource).toMatch(
      /^export interface WorkflowTransitionIntervalsReport \{/m,
    );
    expect(transitionSource).toMatch(
      /^export function validateWorkflowTransitionIntervalsReport\(/m,
    );
    expect(source).not.toContain(workflowTransitionIntervalDefinition);
    expect(source).not.toContain(workflowTransitionIntervalsReportDefinition);
    expect(source).not.toContain(
      validateWorkflowTransitionIntervalsReportSignature,
    );
    expect(source).not.toContain(emptyTransitionsGuardMessage);
    expect(source).toContain(
      'from "./workflow-summary/workflow-summary-transition.js"',
    );
    expect(source).toContain(
      'export * from "./workflow-summary/workflow-summary-transition.js"',
    );
    expect(source).toContain(
      'export * from "./workflow-summary/workflow-summary-transition.js"',
    );
    expect(transitionSource).not.toMatch(
      /^export (?:function|const|type|interface).*\breadTimestampCoverage\b/m,
    );
    expect(transitionSource).not.toMatch(
      /^export (?:function|const|type|interface).*\breadTransition\b/m,
    );

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./workflow-summary");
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

  it("locks validateWorkflowTransitionIntervalsReport through the public API", () => {
    const single = validateWorkflowTransitionIntervalsReport(validReport);
    expect(single).toStrictEqual(validReport);
    expect(Object.keys(single)).toEqual([
      "operationVersion",
      "caseType",
      "timelineCount",
      "timestampCoverage",
      "observableIntervalCount",
      "transitions",
    ]);
    expect(Object.keys(single.transitions[0]!)).toEqual([
      "from",
      "to",
      "intervalCount",
      "observableCaseCount",
      "elapsedMinutes",
    ]);
    expect(Object.keys(single.transitions[0]!.elapsedMinutes)).toEqual([
      "minimum",
      "median",
      "maximum",
    ]);
    expect(Buffer.byteLength(JSON.stringify(single))).toBe(
      validSerializedBytes,
    );
    expect(JSON.stringify(single)).toBe(JSON.stringify(validReport));

    const empty = validateWorkflowTransitionIntervalsReport({
      ...validReport,
      observableIntervalCount: 0,
      transitions: [],
    });
    expect(empty).toStrictEqual({
      operationVersion: 1,
      caseType: "pull-request",
      timelineCount: 2,
      timestampCoverage: "complete",
      observableIntervalCount: 0,
      transitions: [],
    });

    const multiple = validateWorkflowTransitionIntervalsReport({
      ...validReport,
      timelineCount: 3,
      timestampCoverage: "partial",
      observableIntervalCount: 3,
      transitions: [
        { ...validTransition, intervalCount: 2, observableCaseCount: 2 },
        {
          ...validTransition,
          from: "b",
          to: "c",
          intervalCount: 1,
          observableCaseCount: 1,
          elapsedMinutes: { minimum: 0, median: 0, maximum: 0 },
        },
      ],
    });
    expect(multiple.transitions).toHaveLength(2);
    expect(multiple.observableIntervalCount).toBe(3);
    expect(multiple.timestampCoverage).toBe("partial");
    expect(multiple.timelineCount).toBe(3);

    for (const timestampCoverage of [
      "complete",
      "partial",
      "unavailable",
    ] as const) {
      expect(
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timestampCoverage,
          observableIntervalCount: 0,
          transitions: [],
        }).timestampCoverage,
      ).toBe(timestampCoverage);
    }

    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport(null),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow transition intervals report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow transition intervals report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow transition intervals report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timestampCoverage: "not-a-coverage",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timestampCoverage: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timestampCoverage must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timelineCount: 1,
          observableIntervalCount: 0,
          transitions: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timelineCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          observableIntervalCount: 1.5,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "observableIntervalCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [null],
        }),
      ),
    ).toEqual({ code: -32602, message: "transitions[0] is invalid" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [{ ...validTransition, from: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0].from must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [{ ...validTransition, intervalCount: 0 }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0] counts are invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [{ ...validTransition, observableCaseCount: 3 }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0] counts are invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [{ ...validTransition, elapsedMinutes: null }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0].elapsedMinutes is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [
            {
              ...validTransition,
              elapsedMinutes: { minimum: -1, median: 2, maximum: 3 },
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0].elapsedMinutes.minimum is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          transitions: [
            {
              ...validTransition,
              elapsedMinutes: { minimum: 3, median: 2, maximum: 1 },
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "transitions[0].elapsedMinutes values are not ordered",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          observableIntervalCount: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message:
        "transition interval counts do not match observableIntervalCount",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          observableIntervalCount: 0,
        }),
      ),
    ).toEqual({
      code: -32602,
      message:
        "transition interval counts do not match observableIntervalCount",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          caseType: "not-a-case-type",
          observableIntervalCount: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message:
        "transition interval counts do not match observableIntervalCount",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowTransitionIntervalsReport({
          ...validReport,
          timestampCoverage: "not-a-coverage",
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });

    const withExtraFields = validateWorkflowTransitionIntervalsReport({
      ...validReport,
      extra: true,
      transitions: [{ ...validTransition, extra: true }],
    });
    expect(withExtraFields).toStrictEqual(validReport);
    expect("extra" in withExtraFields).toBe(false);
  });
});
