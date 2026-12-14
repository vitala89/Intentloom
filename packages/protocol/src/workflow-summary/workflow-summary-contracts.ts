import { ProtocolValidationError } from "../protocol-validation-error.js";
import { stringValue } from "../protocol-value/protocol-value.js";

export type EngineeringWorkflowCaseType =
  "pull-request" | "release" | "incident" | "migration" | "agent-task";

export type WorkflowTimestampCoverage = "complete" | "partial" | "unavailable";

export interface WorkflowElapsedMinutes {
  readonly minimum: number;
  readonly median: number;
  readonly maximum: number;
}

const engineeringCaseTypes: readonly EngineeringWorkflowCaseType[] = [
  "pull-request",
  "release",
  "incident",
  "migration",
  "agent-task",
];

export function engineeringCaseType(
  value: unknown,
  field: string,
): EngineeringWorkflowCaseType {
  const candidate = stringValue(value, field) as EngineeringWorkflowCaseType;
  if (!engineeringCaseTypes.includes(candidate))
    throw new ProtocolValidationError(-32602, `invalid ${field}`);
  return candidate;
}
