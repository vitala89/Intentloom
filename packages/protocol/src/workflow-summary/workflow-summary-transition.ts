import { ProtocolValidationError } from "../protocol-validation-error.js";
import { isObject, stringValue } from "../protocol-value/protocol-value.js";
import {
  engineeringCaseType,
  type EngineeringWorkflowCaseType,
  type WorkflowElapsedMinutes,
  type WorkflowTimestampCoverage,
} from "./workflow-summary-contracts.js";

export interface WorkflowTransitionInterval {
  readonly from: string;
  readonly to: string;
  readonly intervalCount: number;
  readonly observableCaseCount: number;
  readonly elapsedMinutes: WorkflowElapsedMinutes;
}

export interface WorkflowTransitionIntervalsReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly observableIntervalCount: number;
  readonly transitions: readonly WorkflowTransitionInterval[];
}

function readTimestampCoverage(value: unknown): WorkflowTimestampCoverage {
  const timestampCoverage = stringValue(
    value,
    "timestampCoverage",
  ) as WorkflowTimestampCoverage;
  if (
    !(["complete", "partial", "unavailable"] as const).includes(
      timestampCoverage,
    )
  )
    throw new ProtocolValidationError(-32602, "invalid timestampCoverage");
  return timestampCoverage;
}

function readNonNegativeInteger(
  value: unknown,
  field: "timelineCount" | "observableIntervalCount",
): number {
  const result = value;
  if (typeof result !== "number" || !Number.isInteger(result) || result < 0)
    throw new ProtocolValidationError(
      -32602,
      `${field} must be a non-negative integer`,
    );
  return result;
}

function readElapsedMinutes(
  elapsedObject: Record<string, unknown>,
  index: number,
): WorkflowElapsedMinutes {
  const metric = (field: keyof WorkflowElapsedMinutes) => {
    const result = elapsedObject[field];
    if (typeof result !== "number" || !Number.isFinite(result) || result < 0)
      throw new ProtocolValidationError(
        -32602,
        `transitions[${index}].elapsedMinutes.${field} is invalid`,
      );
    return result;
  };
  const elapsedMinutes = {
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
      `transitions[${index}].elapsedMinutes values are not ordered`,
    );
  return elapsedMinutes;
}

function readTransition(
  transition: unknown,
  index: number,
  timelineCount: number,
): WorkflowTransitionInterval {
  if (!isObject(transition))
    throw new ProtocolValidationError(
      -32602,
      `transitions[${index}] is invalid`,
    );
  const from = stringValue(transition.from, `transitions[${index}].from`);
  const to = stringValue(transition.to, `transitions[${index}].to`);
  const intervalCount = transition.intervalCount;
  const observableCaseCount = transition.observableCaseCount;
  if (
    typeof intervalCount !== "number" ||
    !Number.isInteger(intervalCount) ||
    intervalCount < 1 ||
    typeof observableCaseCount !== "number" ||
    !Number.isInteger(observableCaseCount) ||
    observableCaseCount < 1 ||
    observableCaseCount > timelineCount
  )
    throw new ProtocolValidationError(
      -32602,
      `transitions[${index}] counts are invalid`,
    );
  if (!isObject(transition.elapsedMinutes))
    throw new ProtocolValidationError(
      -32602,
      `transitions[${index}].elapsedMinutes is invalid`,
    );
  const elapsedMinutes = readElapsedMinutes(transition.elapsedMinutes, index);
  return { from, to, intervalCount, observableCaseCount, elapsedMinutes };
}

function assertAggregateIntervalCounts(
  countedIntervals: number,
  observableIntervalCount: number,
  transitionCount: number,
): void {
  if (countedIntervals !== observableIntervalCount)
    throw new ProtocolValidationError(
      -32602,
      "transition interval counts do not match observableIntervalCount",
    );
  if (observableIntervalCount === 0 && transitionCount > 0)
    throw new ProtocolValidationError(
      -32602,
      "transitions must be empty when no intervals are observable",
    );
}

export function validateWorkflowTransitionIntervalsReport(
  value: unknown,
): WorkflowTransitionIntervalsReport {
  if (
    !isObject(value) ||
    value.operationVersion !== 1 ||
    !Array.isArray(value.transitions)
  )
    throw new ProtocolValidationError(
      -32602,
      "workflow transition intervals report is invalid",
    );
  const timestampCoverage = readTimestampCoverage(value.timestampCoverage);
  const timelineCount = readNonNegativeInteger(
    value.timelineCount,
    "timelineCount",
  );
  const observableIntervalCount = readNonNegativeInteger(
    value.observableIntervalCount,
    "observableIntervalCount",
  );
  if (timelineCount < 2)
    throw new ProtocolValidationError(
      -32602,
      "timelineCount must be at least two",
    );
  let countedIntervals = 0;
  const transitions = value.transitions.map((transition, index) => {
    const validated = readTransition(transition, index, timelineCount);
    countedIntervals += validated.intervalCount;
    return validated;
  });
  assertAggregateIntervalCounts(
    countedIntervals,
    observableIntervalCount,
    transitions.length,
  );
  return {
    operationVersion: 1,
    caseType: engineeringCaseType(value.caseType, "caseType"),
    timelineCount,
    timestampCoverage,
    observableIntervalCount,
    transitions,
  };
}
