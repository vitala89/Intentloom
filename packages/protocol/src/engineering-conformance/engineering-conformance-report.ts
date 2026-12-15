import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  stringArray,
  stringValue,
} from "../protocol-value/protocol-value.js";
import {
  engineeringCaseType,
  type EngineeringWorkflowCaseType,
} from "../workflow-summary/workflow-summary-contracts.js";

export type EngineeringRuleSeverity = "error" | "warning" | "info";
export type EngineeringRuleConditionType =
  | "required-activity"
  | "forbidden-activity"
  | "ordered-sequence"
  | "evidence-presence"
  | "time-delta-threshold";
export interface EngineeringRuleCondition {
  readonly type: EngineeringRuleConditionType;
  readonly activity?: string;
  readonly sequence?: readonly string[];
  readonly evidenceType?: string;
  readonly maxMinutes?: number;
}
export interface EngineeringRuleRemediation {
  readonly summary: string;
  readonly actionableSteps: readonly string[];
}
export interface EngineeringRule {
  readonly ruleId: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly severity: EngineeringRuleSeverity;
  readonly title: string;
  readonly description?: string;
  readonly condition: EngineeringRuleCondition;
  readonly remediation?: EngineeringRuleRemediation;
}
export interface EngineeringWorkflowPolicy {
  readonly schemaVersion: "1";
  readonly policyId: string;
  readonly description?: string;
  readonly rules: readonly EngineeringRule[];
}
export type EngineeringConformanceStatus =
  | "pass"
  | "violation"
  | "missing-evidence"
  | "ambiguous-evidence"
  | "unsupported";
export interface EngineeringEvidenceRef {
  readonly source: string;
  readonly sourceId: string;
  readonly timestamp?: string;
}
export interface EngineeringConformanceFinding {
  readonly ruleId: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly severity: EngineeringRuleSeverity;
  readonly status: EngineeringConformanceStatus;
  readonly title: string;
  readonly evidence: readonly EngineeringEvidenceRef[];
  readonly remediation?: EngineeringRuleRemediation;
}
export interface EngineeringConformanceSummary {
  readonly totalRules: number;
  readonly passed: number;
  readonly violations: number;
  readonly missingEvidence: number;
  readonly ambiguousEvidence: number;
  readonly unsupported: number;
}
export interface EngineeringConformanceReport {
  readonly operationVersion: 1;
  readonly policyId: string;
  readonly evaluatedAt: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly caseId: string;
  readonly summary: EngineeringConformanceSummary;
  readonly findings: readonly EngineeringConformanceFinding[];
}
export interface TimelineEventRef {
  readonly activity: string;
  readonly source: string;
  readonly sourceId: string;
  readonly timestamp?: string;
  readonly commitIds?: readonly string[];
  readonly evidenceType?: string;
}
export interface GenericTimeline {
  readonly caseType: EngineeringWorkflowCaseType;
  readonly caseId: string;
  readonly events: readonly TimelineEventRef[];
}

const engineeringConditionTypes: readonly EngineeringRuleConditionType[] = [
  "required-activity",
  "forbidden-activity",
  "ordered-sequence",
  "evidence-presence",
  "time-delta-threshold",
];
const engineeringSeverities: readonly EngineeringRuleSeverity[] = [
  "error",
  "warning",
  "info",
];
const engineeringStatuses: readonly EngineeringConformanceStatus[] = [
  "pass",
  "violation",
  "missing-evidence",
  "ambiguous-evidence",
  "unsupported",
];

function engineeringRemediation(
  value: unknown,
): EngineeringRuleRemediation | undefined {
  if (value === undefined) return undefined;
  if (!isObject(value))
    throw new ProtocolValidationError(-32602, "remediation must be an object");
  return {
    summary: stringValue(value.summary, "remediation.summary"),
    actionableSteps: stringArray(
      value.actionableSteps,
      "remediation.actionableSteps",
    ),
  };
}

function readEngineeringRuleConditionType(
  condition: Record<string, unknown>,
  index: number,
): EngineeringRuleConditionType {
  const conditionType = stringValue(
    condition.type,
    `rules[${index}].condition.type`,
  ) as EngineeringRuleConditionType;
  if (!engineeringConditionTypes.includes(conditionType))
    throw new ProtocolValidationError(
      -32602,
      `invalid rules[${index}].condition.type`,
    );
  return conditionType;
}

function readEngineeringRuleConditionFields(
  condition: Record<string, unknown>,
  index: number,
  conditionType: EngineeringRuleConditionType,
): EngineeringRuleCondition {
  return {
    type: conditionType,
    ...(typeof condition.activity === "string" && condition.activity.length > 0
      ? { activity: condition.activity }
      : {}),
    ...(Array.isArray(condition.sequence)
      ? {
          sequence: stringArray(
            condition.sequence,
            `rules[${index}].condition.sequence`,
          ),
        }
      : {}),
    ...(typeof condition.evidenceType === "string" &&
    condition.evidenceType.length > 0
      ? { evidenceType: condition.evidenceType }
      : {}),
    ...(typeof condition.maxMinutes === "number" &&
    Number.isFinite(condition.maxMinutes)
      ? { maxMinutes: condition.maxMinutes }
      : {}),
  };
}

function readEngineeringRule(rule: unknown, index: number): EngineeringRule {
  if (!isObject(rule) || !isObject(rule.condition))
    throw new ProtocolValidationError(
      -32602,
      `rule ${index} must include a condition`,
    );
  const conditionType = readEngineeringRuleConditionType(rule.condition, index);
  const severity = stringValue(
    rule.severity,
    `rules[${index}].severity`,
  ) as EngineeringRuleSeverity;
  if (!engineeringSeverities.includes(severity))
    throw new ProtocolValidationError(
      -32602,
      `invalid rules[${index}].severity`,
    );
  const remediation = engineeringRemediation(rule.remediation);
  return {
    ruleId: stringValue(rule.ruleId, `rules[${index}].ruleId`),
    caseType: engineeringCaseType(rule.caseType, `rules[${index}].caseType`),
    severity,
    title: stringValue(rule.title, `rules[${index}].title`),
    ...(typeof rule.description === "string" && rule.description.length > 0
      ? { description: rule.description }
      : {}),
    condition: readEngineeringRuleConditionFields(
      rule.condition,
      index,
      conditionType,
    ),
    ...(remediation ? { remediation } : {}),
  };
}

export function validateEngineeringWorkflowPolicy(
  value: unknown,
): EngineeringWorkflowPolicy {
  if (!isObject(value) || value.schemaVersion !== "1")
    throw new ProtocolValidationError(
      -32602,
      "unsupported engineering workflow policy schema version",
    );
  if (!Array.isArray(value.rules))
    throw new ProtocolValidationError(-32602, "policy rules must be an array");
  const rules = value.rules.map((rule, index): EngineeringRule =>
    readEngineeringRule(rule, index),
  );
  if (new Set(rules.map((rule) => rule.ruleId)).size !== rules.length)
    throw new ProtocolValidationError(
      -32602,
      "engineering workflow policy rule IDs must be unique",
    );
  return {
    schemaVersion: "1",
    policyId: stringValue(value.policyId, "policyId"),
    ...(typeof value.description === "string" && value.description.length > 0
      ? { description: value.description }
      : {}),
    rules,
  };
}

export function validateGenericTimeline(value: unknown): GenericTimeline {
  if (!isObject(value) || !Array.isArray(value.events))
    throw new ProtocolValidationError(
      -32602,
      "timeline events must be an array",
    );
  return {
    caseType: engineeringCaseType(value.caseType, "caseType"),
    caseId: stringValue(value.caseId, "caseId"),
    events: value.events.map((event, index): TimelineEventRef => {
      if (!isObject(event))
        throw new ProtocolValidationError(
          -32602,
          `events[${index}] must be an object`,
        );
      return {
        activity: stringValue(event.activity, `events[${index}].activity`),
        source: stringValue(event.source, `events[${index}].source`),
        sourceId: stringValue(event.sourceId, `events[${index}].sourceId`),
        ...(typeof event.timestamp === "string" && event.timestamp.length > 0
          ? { timestamp: event.timestamp }
          : {}),
        ...(Array.isArray(event.commitIds)
          ? {
              commitIds: stringArray(
                event.commitIds,
                `events[${index}].commitIds`,
              ),
            }
          : {}),
        ...(typeof event.evidenceType === "string" &&
        event.evidenceType.length > 0
          ? { evidenceType: event.evidenceType }
          : {}),
      };
    }),
  };
}

function readConformanceSummary(
  summary: Record<string, unknown>,
): EngineeringConformanceSummary {
  const numberValue = (field: keyof EngineeringConformanceSummary) => {
    const number = summary[field];
    if (typeof number !== "number" || !Number.isFinite(number))
      throw new ProtocolValidationError(
        -32602,
        `summary.${field} must be a number`,
      );
    return number;
  };
  return {
    totalRules: numberValue("totalRules"),
    passed: numberValue("passed"),
    violations: numberValue("violations"),
    missingEvidence: numberValue("missingEvidence"),
    ambiguousEvidence: numberValue("ambiguousEvidence"),
    unsupported: numberValue("unsupported"),
  };
}

function readEvidenceRef(
  evidence: unknown,
  findingIndex: number,
  evidenceIndex: number,
): EngineeringEvidenceRef {
  if (!isObject(evidence))
    throw new ProtocolValidationError(
      -32602,
      `findings[${findingIndex}].evidence[${evidenceIndex}] is invalid`,
    );
  return {
    source: stringValue(evidence.source, "evidence.source"),
    sourceId: stringValue(evidence.sourceId, "evidence.sourceId"),
    ...(typeof evidence.timestamp === "string" && evidence.timestamp.length > 0
      ? { timestamp: evidence.timestamp }
      : {}),
  };
}

function readConformanceFinding(
  finding: unknown,
  index: number,
): EngineeringConformanceFinding {
  if (!isObject(finding) || !Array.isArray(finding.evidence))
    throw new ProtocolValidationError(-32602, `findings[${index}] is invalid`);
  const severity = stringValue(
    finding.severity,
    `findings[${index}].severity`,
  ) as EngineeringRuleSeverity;
  const status = stringValue(
    finding.status,
    `findings[${index}].status`,
  ) as EngineeringConformanceStatus;
  if (
    !engineeringSeverities.includes(severity) ||
    !engineeringStatuses.includes(status)
  )
    throw new ProtocolValidationError(
      -32602,
      `findings[${index}] has an invalid status or severity`,
    );
  const remediation = engineeringRemediation(finding.remediation);
  return {
    ruleId: stringValue(finding.ruleId, `findings[${index}].ruleId`),
    caseType: engineeringCaseType(
      finding.caseType,
      `findings[${index}].caseType`,
    ),
    severity,
    status,
    title: stringValue(finding.title, `findings[${index}].title`),
    evidence: finding.evidence.map((evidence, evidenceIndex) =>
      readEvidenceRef(evidence, index, evidenceIndex),
    ),
    ...(remediation ? { remediation } : {}),
  };
}

export function validateEngineeringConformanceReport(
  value: unknown,
): EngineeringConformanceReport {
  if (
    !isObject(value) ||
    value.operationVersion !== 1 ||
    !isObject(value.summary) ||
    !Array.isArray(value.findings)
  )
    throw new ProtocolValidationError(
      -32602,
      "engineering conformance report is invalid",
    );
  return {
    operationVersion: 1,
    policyId: stringValue(value.policyId, "policyId"),
    evaluatedAt: stringValue(value.evaluatedAt, "evaluatedAt"),
    caseType: engineeringCaseType(value.caseType, "caseType"),
    caseId: stringValue(value.caseId, "caseId"),
    summary: readConformanceSummary(value.summary),
    findings: value.findings.map((finding, index) =>
      readConformanceFinding(finding, index),
    ),
  };
}
