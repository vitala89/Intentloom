import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type WorkflowDurationSummaryReport,
  type WorkflowElapsedMinutes,
  type WorkflowVariant,
  type WorkflowVariantSummaryReport,
  validateWorkflowDurationSummaryReport,
  validateWorkflowVariantSummaryReport,
} from "../packages/protocol/src/index.js";

const validElapsedMinutes = {
  minimum: 1,
  median: 2,
  maximum: 3,
} as const satisfies WorkflowElapsedMinutes;

const validVariant = {
  variantId: "v1",
  activities: ["review", "merge"],
  occurrenceCount: 2,
  caseIds: ["pr:1", "pr:2"],
} as const satisfies WorkflowVariant;

const validVariantReport = {
  operationVersion: 1,
  caseType: "pull-request",
  timelineCount: 2,
  timestampCoverage: "complete",
  variants: [validVariant],
} as const satisfies WorkflowVariantSummaryReport;

const validDurationWithElapsed = {
  operationVersion: 1,
  caseType: "release",
  timelineCount: 2,
  timestampCoverage: "complete",
  observableCaseCount: 1,
  elapsedMinutes: validElapsedMinutes,
} as const satisfies WorkflowDurationSummaryReport;

const validDurationWithoutElapsed = {
  operationVersion: 1,
  caseType: "release",
  timelineCount: 2,
  timestampCoverage: "unavailable",
  observableCaseCount: 0,
} as const satisfies WorkflowDurationSummaryReport;

const validVariantSerializedBytes = Buffer.byteLength(
  JSON.stringify(validVariantReport),
);
const validDurationSerializedBytes = Buffer.byteLength(
  JSON.stringify(validDurationWithElapsed),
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

describe("protocol workflow variant and duration reports (P2.B4 Stage A)", () => {
  it("locks validateWorkflowVariantSummaryReport through the public API", () => {
    const single = validateWorkflowVariantSummaryReport(validVariantReport);
    expect(single).toStrictEqual(validVariantReport);
    expect(Object.keys(single)).toEqual([
      "operationVersion",
      "caseType",
      "timelineCount",
      "timestampCoverage",
      "variants",
    ]);
    expect(Object.keys(single.variants[0]!)).toEqual([
      "variantId",
      "activities",
      "occurrenceCount",
      "caseIds",
    ]);
    expect(Buffer.byteLength(JSON.stringify(single))).toBe(
      validVariantSerializedBytes,
    );
    expect(JSON.stringify(single)).toBe(JSON.stringify(validVariantReport));

    const empty = validateWorkflowVariantSummaryReport({
      ...validVariantReport,
      variants: [],
    });
    expect(empty.variants).toEqual([]);

    for (const timestampCoverage of [
      "complete",
      "partial",
      "unavailable",
    ] as const) {
      expect(
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timestampCoverage,
          variants: [],
        }).timestampCoverage,
      ).toBe(timestampCoverage);
    }

    expect(
      thrownProtocolError(() => validateWorkflowVariantSummaryReport(null)),
    ).toEqual({
      code: -32602,
      message: "workflow variant summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow variant summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          variants: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow variant summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timestampCoverage: "not-a-coverage",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timestampCoverage: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timestampCoverage must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timelineCount: 1,
          variants: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be an integer of at least two",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          caseType: "not-a-case-type",
          variants: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          variants: [null],
        }),
      ),
    ).toEqual({ code: -32602, message: "variants[0] must be an object" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          variants: [{ ...validVariant, occurrenceCount: 0 }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "variants[0].occurrenceCount must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          variants: [{ ...validVariant, caseIds: ["pr:1"] }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "variants[0] case count does not match occurrenceCount",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          variants: [{ ...validVariant, variantId: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "variants[0].variantId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timestampCoverage: "not-a-coverage",
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          ...validVariantReport,
          timelineCount: 1,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be an integer of at least two",
    });

    const withExtraFields = validateWorkflowVariantSummaryReport({
      ...validVariantReport,
      extra: true,
      variants: [{ ...validVariant, extra: true }],
    });
    expect(withExtraFields).toStrictEqual(validVariantReport);
    expect("extra" in withExtraFields).toBe(false);
  });

  it("locks validateWorkflowDurationSummaryReport through the public API", () => {
    const withElapsed = validateWorkflowDurationSummaryReport(
      validDurationWithElapsed,
    );
    expect(withElapsed).toStrictEqual(validDurationWithElapsed);
    expect(Object.keys(withElapsed)).toEqual([
      "operationVersion",
      "caseType",
      "timelineCount",
      "timestampCoverage",
      "observableCaseCount",
      "elapsedMinutes",
    ]);
    expect(Object.keys(withElapsed.elapsedMinutes!)).toEqual([
      "minimum",
      "median",
      "maximum",
    ]);
    expect(Buffer.byteLength(JSON.stringify(withElapsed))).toBe(
      validDurationSerializedBytes,
    );
    expect(JSON.stringify(withElapsed)).toBe(
      JSON.stringify(validDurationWithElapsed),
    );

    const withoutElapsed = validateWorkflowDurationSummaryReport(
      validDurationWithoutElapsed,
    );
    expect(withoutElapsed).toStrictEqual(validDurationWithoutElapsed);
    expect("elapsedMinutes" in withoutElapsed).toBe(false);

    expect(
      thrownProtocolError(() => validateWorkflowDurationSummaryReport(null)),
    ).toEqual({
      code: -32602,
      message: "workflow duration summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "workflow duration summary report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          timestampCoverage: "not-a-coverage",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          timelineCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timelineCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          timelineCount: 1,
          observableCaseCount: 0,
          elapsedMinutes: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid workflow duration case counts",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          observableCaseCount: 3,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid workflow duration case counts",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          observableCaseCount: 0,
        }),
      ),
    ).toEqual({ code: -32602, message: "elapsedMinutes is invalid" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithoutElapsed,
          observableCaseCount: 1,
        }),
      ),
    ).toEqual({ code: -32602, message: "elapsedMinutes is required" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          elapsedMinutes: { minimum: 3, median: 2, maximum: 1 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "elapsedMinutes values are not ordered",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          elapsedMinutes: { minimum: -1, median: 2, maximum: 3 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "elapsedMinutes.minimum is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          timestampCoverage: "not-a-coverage",
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          ...validDurationWithElapsed,
          timelineCount: 1,
          caseType: "not-a-case-type",
          observableCaseCount: 0,
          elapsedMinutes: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid workflow duration case counts",
    });

    const withExtraFields = validateWorkflowDurationSummaryReport({
      ...validDurationWithElapsed,
      extra: true,
    });
    expect(withExtraFields).toStrictEqual(validDurationWithElapsed);
    expect("extra" in withExtraFields).toBe(false);
  });
});
