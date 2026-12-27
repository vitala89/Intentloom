import { ProtocolValidationError } from "./workspace-daemon-request.js";
import { isObject, stringValue } from "./protocol-value/protocol-value.js";

export * from "./lifecycle/lifecycle-contracts.js";
export type {
  EngineeringWorkflowCaseType,
  WorkflowElapsedMinutes,
  WorkflowTimestampCoverage,
} from "./workflow-summary/workflow-summary-contracts.js";
export * from "./workflow-summary/workflow-summary-reports.js";
export * from "./workflow-summary/workflow-summary-transition.js";
export * from "./engineering-conformance/engineering-conformance-report.js";
export * from "./workspace-conversation/workspace-conversation-record.js";
export * from "./security/security-finding.js";
export * from "./security/security-adapter.js";
export * from "./security/security-policy.js";
export * from "./security/security-sandbox.js";
export * from "./security/security-continuous-audit.js";
export * from "./persistent-memory/persistent-memory-item.js";
export * from "./agent-session/agent-session-item.js";
export * from "./delegation/delegation-profile.js";
export * from "./context-retrieval/context-retrieval.js";
export * from "./task-checkpoint/task-checkpoint.js";
export * from "./semantic-ranking/semantic-ranking.js";
export * from "./skill/skill-proposal.js";
export * from "./skill/skill-evaluation.js";
export * from "./skill/skill-catalog.js";
export * from "./task-summary/task-summary.js";
export * from "./daemon-read/daemon-read-project.js";
export * from "./daemon-read/daemon-read-project-timeline.js";
export * from "./daemon-read/daemon-read-info.js";
export * from "./daemon-read/daemon-read-quality.js";
export * from "./daemon-read/daemon-read-memory.js";
export * from "./daemon-read/daemon-read-conformance.js";
export * from "./daemon-read/daemon-read-session.js";
export * from "./daemon-read/daemon-read-dispatch.js";
// prettier-ignore
export { QUALITY_REMEDIATION_PLAN_SCHEMA_URN, QUALITY_ORGANIZATION_CATALOG_SCHEMA_URN, QUALITY_EXECUTABLE_MARKETPLACE_SCHEMA_URN, QUALITY_DISCIPLINE_SCHEMA_URN, QUALITY_ROLE_COMPOSITION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_TRUST_STATE_SCHEMA_URN, QUALITY_DISCIPLINE_ALIAS_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RULE_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RESULT_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RESOLUTION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_DEFINITION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_RESULT_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_REPORT_SCHEMA_URN, type QualityDetectionConfidence, type QualityDetectionSecurityImpact, type QualityDetectionPathMatchKind } from "./engineering-quality/common.js";

export * from "./jsonrpc.js";
export * from "./daemon/daemon.js";
export * from "./extension/desktop-extension.js";
export * from "./diff/diff.js";
export * from "./inception/inception.js";
export * from "./workspace-daemon-request.js";
export * from "./harness/harness.js";
export * from "./task-routing/task-routing.js";
export * from "./extension/external-skill-import.js";
export * from "./harness/harness-adoption-gate.js";
export * from "./extension-lifecycle/extension-lifecycle.js";
export * from "./knowledge-provider/knowledge-provider.js";
export * from "./approved-apply/approved-apply.js";
export * from "./model-adapter.js";
export * from "./engineering-assessment.js";
export * from "./engineering-quality/engineering-quality-entry.js";

export type NeutronSubagentRole =
  | "research"
  | "arch-checker"
  | "test-runner"
  | "conformance-auditor"
  | "custom";

export type NeutronSubagentStatus =
  "pending" | "running" | "completed" | "failed";

export interface NeutronSubagentTaskRecord {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly projectId: string;
  readonly conversationId: string | null;
  readonly role: NeutronSubagentRole;
  readonly status: NeutronSubagentStatus;
  readonly taskInput: string;
  readonly resultOutput: string | null;
  readonly createdAt: string;
  readonly completedAt: string | null;
}

export function validateNeutronSubagentTaskRecord(
  value: unknown,
): NeutronSubagentTaskRecord {
  if (!isObject(value))
    throw new ProtocolValidationError(
      -32602,
      "neutron subagent task record must be an object",
    );
  if (value.schemaVersion !== "1")
    throw new ProtocolValidationError(
      -32602,
      "unsupported neutron subagent task record schema version",
    );

  const roles: readonly NeutronSubagentRole[] = [
    "research",
    "arch-checker",
    "test-runner",
    "conformance-auditor",
    "custom",
  ];
  const role = stringValue(value.role, "role") as NeutronSubagentRole;
  if (!roles.includes(role))
    throw new ProtocolValidationError(
      -32602,
      `invalid neutron subagent role '${role}'`,
    );

  const statuses: readonly NeutronSubagentStatus[] = [
    "pending",
    "running",
    "completed",
    "failed",
  ];
  const status = stringValue(value.status, "status") as NeutronSubagentStatus;
  if (!statuses.includes(status))
    throw new ProtocolValidationError(
      -32602,
      `invalid neutron subagent status '${status}'`,
    );

  return {
    schemaVersion: "1",
    id: stringValue(value.id, "id"),
    projectId: stringValue(value.projectId, "projectId"),
    conversationId:
      typeof value.conversationId === "string" ? value.conversationId : null,
    role,
    status,
    taskInput: stringValue(value.taskInput, "taskInput"),
    resultOutput:
      typeof value.resultOutput === "string" ? value.resultOutput : null,
    createdAt: stringValue(value.createdAt, "createdAt"),
    completedAt:
      typeof value.completedAt === "string" ? value.completedAt : null,
  };
}
