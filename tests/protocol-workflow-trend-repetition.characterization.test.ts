import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type ConformanceTrendSummaryReport,
  type WorkflowRepetitionSummaryReport,
  validateConformanceTrendSummaryReport,
  validateWorkflowRepetitionSummaryReport,
} from "../packages/protocol/src/index.js";

const validTrendReport = {
  operationVersion: 1,
  caseType: "release",
  policyId: "policy:release-v1",
  reportCount: 2,
  findingCount: 4,
  statusCounts: {
    pass: 2,
    violation: 1,
    "missing-evidence": 1,
    "ambiguous-evidence": 0,
    unsupported: 0,
  },
  severityCounts: { error: 1, warning: 1, info: 2 },
} as const satisfies ConformanceTrendSummaryReport;

const validRepetitionReport = {
  operationVersion: 1,
  caseType: "incident",
  timelineCount: 2,
  repeatedActivities: [
    {
      activity: "reopen",
      caseCount: 1,
      occurrenceCount: 2,
      maxOccurrencesPerCase: 2,
    },
  ],
} as const satisfies WorkflowRepetitionSummaryReport;

const validTrendSerializedBytes = Buffer.byteLength(
  JSON.stringify(validTrendReport),
);
const validRepetitionSerializedBytes = Buffer.byteLength(
  JSON.stringify(validRepetitionReport),
);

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

describe("protocol workflow trend and repetition reports (P2.B4 Stage A)", () => {
  it("locks validateConformanceTrendSummaryReport through the public API", () => {
    const single = validateConformanceTrendSummaryReport(validTrendReport);
    expect(single).toStrictEqual(validTrendReport);
    expect(Object.keys(single)).toEqual([
      "operationVersion",
      "caseType",
      "policyId",
      "reportCount",
      "findingCount",
      "statusCounts",
      "severityCounts",
    ]);
    expect(Buffer.byteLength(JSON.stringify(single))).toBe(
      validTrendSerializedBytes,
    );
    expect(JSON.stringify(single)).toBe(JSON.stringify(validTrendReport));

    expect(
      thrownProtocolError(() => validateConformanceTrendSummaryReport(null)),
    ).toEqual({
      code: -32602,
      message: "conformance trend summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "conformance trend summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          statusCounts: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "conformance trend summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: 1,
          findingCount: 0,
          statusCounts: {
            pass: 0,
            violation: 0,
            "missing-evidence": 0,
            "ambiguous-evidence": 0,
            unsupported: 0,
          },
          severityCounts: { error: 0, warning: 0, info: 0 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportCount must be at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          findingCount: 5,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trend counts must equal findingCount",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          policyId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "policyId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: 1,
          caseType: "not-a-case-type",
          findingCount: 0,
          statusCounts: {
            pass: 0,
            violation: 0,
            "missing-evidence": 0,
            "ambiguous-evidence": 0,
            unsupported: 0,
          },
          severityCounts: { error: 0, warning: 0, info: 0 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportCount must be at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          findingCount: 5,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trend counts must equal findingCount",
    });

    const withExtraFields = validateConformanceTrendSummaryReport({
      ...validTrendReport,
      extra: true,
    });
    expect(withExtraFields).toStrictEqual(validTrendReport);
    expect("extra" in withExtraFields).toBe(false);
  });

  it("locks validateWorkflowRepetitionSummaryReport through the public API", () => {
    const single = validateWorkflowRepetitionSummaryReport(
      validRepetitionReport,
    );
    expect(single).toStrictEqual(validRepetitionReport);
    expect(Object.keys(single)).toEqual([
      "operationVersion",
      "caseType",
      "timelineCount",
      "repeatedActivities",
    ]);
    expect(Object.keys(single.repeatedActivities[0]!)).toEqual([
      "activity",
      "caseCount",
      "occurrenceCount",
      "maxOccurrencesPerCase",
    ]);
    expect(Buffer.byteLength(JSON.stringify(single))).toBe(
      validRepetitionSerializedBytes,
    );
    expect(JSON.stringify(single)).toBe(JSON.stringify(validRepetitionReport));

    const empty = validateWorkflowRepetitionSummaryReport({
      ...validRepetitionReport,
      repeatedActivities: [],
    });
    expect(empty.repeatedActivities).toEqual([]);

    expect(
      thrownProtocolError(() => validateWorkflowRepetitionSummaryReport(null)),
    ).toEqual({
      code: -32602,
      message: "workflow repetition summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow repetition summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          timelineCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          timelineCount: 1,
          repeatedActivities: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "repeatedActivities must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: [null],
        }),
      ),
    ).toEqual({ code: -32602, message: "repetition pattern is invalid" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: [
            {
              activity: "",
              caseCount: 1,
              occurrenceCount: 2,
              maxOccurrencesPerCase: 2,
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "activity must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: [
            {
              activity: "reopen",
              caseCount: 0,
              occurrenceCount: 2,
              maxOccurrencesPerCase: 2,
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "repetition pattern counts are invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: [
            {
              activity: "reopen",
              caseCount: 2,
              occurrenceCount: 1,
              maxOccurrencesPerCase: 2,
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "repetition pattern counts are invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: [
            {
              activity: "reopen",
              caseCount: 1,
              occurrenceCount: 2,
              maxOccurrencesPerCase: 1,
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "repetition pattern counts are invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          caseType: "not-a-case-type",
          repeatedActivities: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          timelineCount: 1,
          caseType: "not-a-case-type",
          repeatedActivities: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowRepetitionSummaryReport({
          ...validRepetitionReport,
          repeatedActivities: {},
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "repeatedActivities must be an array",
    });

    const withExtraFields = validateWorkflowRepetitionSummaryReport({
      ...validRepetitionReport,
      extra: true,
      repeatedActivities: [
        { ...validRepetitionReport.repeatedActivities[0]!, extra: true },
      ],
    });
    expect(withExtraFields).toStrictEqual(validRepetitionReport);
    expect("extra" in withExtraFields).toBe(false);
  });
});
