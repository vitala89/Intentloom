import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  nonNegativeIntegerField,
  stringArray,
  stringValue,
} from "../protocol-value/protocol-value.js";
import {
  engineeringCaseType,
  type EngineeringWorkflowCaseType,
  type WorkflowElapsedMinutes,
  type WorkflowTimestampCoverage,
} from "./workflow-summary-contracts.js";

export interface WorkflowVariant {
  readonly variantId: string;
  readonly activities: readonly string[];
  readonly occurrenceCount: number;
  readonly caseIds: readonly string[];
}

export interface WorkflowVariantSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly variants: readonly WorkflowVariant[];
}

export function validateWorkflowVariantSummaryReport(
  value: unknown,
): WorkflowVariantSummaryReport {
  if (
    !isObject(value) ||
    value.operationVersion !== 1 ||
    !Array.isArray(value.variants)
  )
    throw new ProtocolValidationError(
      -32602,
      "workflow variant summary report is invalid",
    );
  const timestampCoverage = stringValue(
    value.timestampCoverage,
    "timestampCoverage",
  ) as WorkflowTimestampCoverage;
  if (
    !(["complete", "partial", "unavailable"] as const).includes(
      timestampCoverage,
    )
  )
    throw new ProtocolValidationError(-32602, "invalid timestampCoverage");
  if (
    typeof value.timelineCount !== "number" ||
    !Number.isInteger(value.timelineCount) ||
    value.timelineCount < 2
  )
    throw new ProtocolValidationError(
      -32602,
      "timelineCount must be an integer of at least two",
    );
  return {
    operationVersion: 1,
    caseType: engineeringCaseType(value.caseType, "caseType"),
    timelineCount: value.timelineCount,
    timestampCoverage,
    variants: value.variants.map((variant, index): WorkflowVariant => {
      if (!isObject(variant))
        throw new ProtocolValidationError(
          -32602,
          `variants[${index}] must be an object`,
        );
      const occurrenceCount = variant.occurrenceCount;
      if (
        typeof occurrenceCount !== "number" ||
        !Number.isInteger(occurrenceCount) ||
        occurrenceCount < 1
      )
        throw new ProtocolValidationError(
          -32602,
          `variants[${index}].occurrenceCount must be a positive integer`,
        );
      const caseIds = stringArray(
        variant.caseIds,
        `variants[${index}].caseIds`,
      );
      if (caseIds.length !== occurrenceCount)
        throw new ProtocolValidationError(
          -32602,
          `variants[${index}] case count does not match occurrenceCount`,
        );
      return {
        variantId: stringValue(
          variant.variantId,
          `variants[${index}].variantId`,
        ),
        activities: stringArray(
          variant.activities,
          `variants[${index}].activities`,
        ),
        occurrenceCount,
        caseIds,
      };
    }),
  };
}

export interface WorkflowDurationSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly observableCaseCount: number;
  readonly elapsedMinutes?: WorkflowElapsedMinutes;
}

export function validateWorkflowDurationSummaryReport(
  value: unknown,
): WorkflowDurationSummaryReport {
  if (!isObject(value) || value.operationVersion !== 1)
    throw new ProtocolValidationError(
      -32602,
      "workflow duration summary report is invalid",
    );
  const timestampCoverage = stringValue(
    value.timestampCoverage,
    "timestampCoverage",
  ) as WorkflowTimestampCoverage;
  if (
    !(["complete", "partial", "unavailable"] as const).includes(
      timestampCoverage,
    )
  )
    throw new ProtocolValidationError(-32602, "invalid timestampCoverage");
  const integer = (field: "timelineCount" | "observableCaseCount") => {
    const result = value[field];
    if (typeof result !== "number" || !Number.isInteger(result) || result < 0)
      throw new ProtocolValidationError(
        -32602,
        `${field} must be a non-negative integer`,
      );
    return result;
  };
  const timelineCount = integer("timelineCount");
  const observableCaseCount = integer("observableCaseCount");
  if (timelineCount < 2 || observableCaseCount > timelineCount)
    throw new ProtocolValidationError(
      -32602,
      "invalid workflow duration case counts",
    );
  let elapsedMinutes: WorkflowElapsedMinutes | undefined;
  if (value.elapsedMinutes !== undefined) {
    if (!isObject(value.elapsedMinutes) || observableCaseCount === 0)
      throw new ProtocolValidationError(-32602, "elapsedMinutes is invalid");
    const rawElapsedMinutes = value.elapsedMinutes;
    const metric = (field: keyof WorkflowElapsedMinutes) => {
      const result = rawElapsedMinutes[field];
      if (typeof result !== "number" || !Number.isFinite(result) || result < 0)
        throw new ProtocolValidationError(
          -32602,
          `elapsedMinutes.${field} is invalid`,
        );
      return result;
    };
    elapsedMinutes = {
      minimum: metric("minimum"),
      median: metric("median"),
      maximum: metric("maximum"),
    };
    if (
      elapsedMinutes.minimum > elapsedMinutes.median ||
      elapsedMinutes.median > elapsedMinutes.maximum
    )
      throw new ProtocolValidationError(
        -32602,
        "elapsedMinutes values are not ordered",
      );
  } else if (observableCaseCount > 0) {
    throw new ProtocolValidationError(-32602, "elapsedMinutes is required");
  }
  return {
    operationVersion: 1,
    caseType: engineeringCaseType(value.caseType, "caseType"),
    timelineCount,
    timestampCoverage,
    observableCaseCount,
    ...(elapsedMinutes ? { elapsedMinutes } : {}),
  };
}

export interface ConformanceStatusCounts {
  readonly pass: number;
  readonly violation: number;
  readonly "missing-evidence": number;
  readonly "ambiguous-evidence": number;
  readonly unsupported: number;
}

export interface ConformanceSeverityCounts {
  readonly error: number;
  readonly warning: number;
  readonly info: number;
}

export interface ConformanceTrendSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly policyId: string;
  readonly reportCount: number;
  readonly findingCount: number;
  readonly statusCounts: ConformanceStatusCounts;
  readonly severityCounts: ConformanceSeverityCounts;
}

export function validateConformanceTrendSummaryReport(
  value: unknown,
): ConformanceTrendSummaryReport {
  if (
    !isObject(value) ||
    value.operationVersion !== 1 ||
    !isObject(value.statusCounts) ||
    !isObject(value.severityCounts)
  )
    throw new ProtocolValidationError(
      -32602,
      "conformance trend summary report is invalid",
    );
  const reportCount = nonNegativeIntegerField(value, "reportCount");
  const findingCount = nonNegativeIntegerField(value, "findingCount");
  if (reportCount < 2)
    throw new ProtocolValidationError(
      -32602,
      "reportCount must be at least two",
    );
  const statusCounts = {
    pass: nonNegativeIntegerField(value.statusCounts, "pass"),
    violation: nonNegativeIntegerField(value.statusCounts, "violation"),
    "missing-evidence": nonNegativeIntegerField(
      value.statusCounts,
      "missing-evidence",
    ),
    "ambiguous-evidence": nonNegativeIntegerField(
      value.statusCounts,
      "ambiguous-evidence",
    ),
    unsupported: nonNegativeIntegerField(value.statusCounts, "unsupported"),
  };
  const severityCounts = {
    error: nonNegativeIntegerField(value.severityCounts, "error"),
    warning: nonNegativeIntegerField(value.severityCounts, "warning"),
    info: nonNegativeIntegerField(value.severityCounts, "info"),
  };
  if (
    Object.values(statusCounts).reduce((sum, count) => sum + count, 0) !==
      findingCount ||
    Object.values(severityCounts).reduce((sum, count) => sum + count, 0) !==
      findingCount
  )
    throw new ProtocolValidationError(
      -32602,
      "trend counts must equal findingCount",
    );
  return {
    operationVersion: 1,
    caseType: engineeringCaseType(value.caseType, "caseType"),
    policyId: stringValue(value.policyId, "policyId"),
    reportCount,
    findingCount,
    statusCounts,
    severityCounts,
  };
}

export interface WorkflowRepetitionPattern {
  readonly activity: string;
  readonly caseCount: number;
  readonly occurrenceCount: number;
  readonly maxOccurrencesPerCase: number;
}

export interface WorkflowRepetitionSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly repeatedActivities: readonly WorkflowRepetitionPattern[];
}

export function validateWorkflowRepetitionSummaryReport(
  value: unknown,
): WorkflowRepetitionSummaryReport {
  if (!isObject(value) || value.operationVersion !== 1)
    throw new ProtocolValidationError(
      -32602,
      "workflow repetition summary report is invalid",
    );
  const timelineCount = nonNegativeIntegerField(value, "timelineCount");
  if (timelineCount < 2)
    throw new ProtocolValidationError(
      -32602,
      "timelineCount must be at least two",
    );
  if (!Array.isArray(value.repeatedActivities))
    throw new ProtocolValidationError(
      -32602,
      "repeatedActivities must be an array",
    );
  const repeatedActivities = value.repeatedActivities.map((item) => {
    if (!isObject(item))
      throw new ProtocolValidationError(
        -32602,
        "repetition pattern is invalid",
      );
    const activity = stringValue(item.activity, "activity");
    const caseCount = nonNegativeIntegerField(item, "caseCount");
    const occurrenceCount = nonNegativeIntegerField(item, "occurrenceCount");
    const maxOccurrencesPerCase = nonNegativeIntegerField(
      item,
      "maxOccurrencesPerCase",
    );
    if (
      caseCount < 1 ||
      occurrenceCount < caseCount ||
      maxOccurrencesPerCase < 2
    )
      throw new ProtocolValidationError(
        -32602,
        "repetition pattern counts are invalid",
      );
    return { activity, caseCount, occurrenceCount, maxOccurrencesPerCase };
  });
  return {
    operationVersion: 1,
    caseType: engineeringCaseType(value.caseType, "caseType"),
    timelineCount,
    repeatedActivities,
  };
}
