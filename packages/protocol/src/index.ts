import { ProtocolValidationError } from "./workspace-daemon-request.js";
import { isObject, stringValue } from "./protocol-value/protocol-value.js";
import type {
  RetentionState,
  TrustClass,
} from "./lifecycle/lifecycle-contracts.js";
import {
  type EngineeringWorkflowCaseType,
  type WorkflowElapsedMinutes,
  type WorkflowTimestampCoverage,
} from "./workflow-summary/workflow-summary-contracts.js";
import {
  validateConformanceTrendSummaryReport,
  validateWorkflowDurationSummaryReport,
  validateWorkflowRepetitionSummaryReport,
  validateWorkflowVariantSummaryReport,
  type ConformanceSeverityCounts,
  type ConformanceStatusCounts,
  type ConformanceTrendSummaryReport,
  type WorkflowDurationSummaryReport,
  type WorkflowRepetitionPattern,
  type WorkflowRepetitionSummaryReport,
  type WorkflowVariant,
  type WorkflowVariantSummaryReport,
} from "./workflow-summary/workflow-summary-reports.js";
import {
  validateWorkflowTransitionIntervalsReport,
  type WorkflowTransitionInterval,
  type WorkflowTransitionIntervalsReport,
} from "./workflow-summary/workflow-summary-transition.js";
import {
  validateEngineeringConformanceReport,
  validateEngineeringWorkflowPolicy,
  validateGenericTimeline,
  type EngineeringConformanceFinding,
  type EngineeringConformanceReport,
  type EngineeringConformanceStatus,
  type EngineeringConformanceSummary,
  type EngineeringEvidenceRef,
  type EngineeringRule,
  type EngineeringRuleCondition,
  type EngineeringRuleConditionType,
  type EngineeringRuleRemediation,
  type EngineeringRuleSeverity,
  type EngineeringWorkflowPolicy,
  type GenericTimeline,
  type TimelineEventRef,
} from "./engineering-conformance/engineering-conformance-report.js";
import {
  validateWorkspaceConversationRecord,
  type AgentWorkspaceMode,
  type WorkspaceConversationRecord,
  type WorkspaceMessage,
} from "./workspace-conversation/workspace-conversation-record.js";
import {
  validateSecurityFinding,
  validateSecurityCoverageReport,
  validateSarifImportResult,
  type SecurityFindingSeverity,
  type SecurityFindingState,
  type SecurityEvidence,
  type AcceptedSecurityRisk,
  type SecurityFinding,
  type SecurityCoverageReport,
  type SarifImportResult,
} from "./security/security-finding.js";
import {
  validateSecurityAdapterMetadata,
  validateSecurityAdapterResult,
  type SecurityAdapterCategory,
  type SecurityAdapterMetadata,
  type SecurityAdapterResult,
} from "./security/security-adapter.js";
import {
  validateSecurityBaseline,
  validateSecurityBaselineCheckResult,
  validateSecurityPolicy,
  type SecurityBaseline,
  type SecurityBaselineCheckResult,
  type SecurityPolicy,
  type SecurityPolicyEnforcementLevel,
  type SecurityPolicyRule,
} from "./security/security-policy.js";
import {
  validateSandboxCapabilityPolicy,
  validateSandboxEvaluationResult,
  type SandboxCapabilityMode,
  type SandboxCapabilityPolicy,
  type SandboxCommandRule,
  type SandboxEvaluationResult,
  type SandboxPathRule,
} from "./security/security-sandbox.js";
import {
  validateContinuousSecurityAuditReport,
  type ContinuousSecurityAuditReport,
  type SecurityInvariantCheck,
  type SecurityInvariantStatus,
} from "./security/security-continuous-audit.js";
import {
  validatePersistentMemoryExport,
  validatePersistentMemoryItem,
  validatePersistentMemorySearchResult,
  type MemoryApproval,
  type MemoryClassification,
  type MemoryLifecycleState,
  type MemoryRenderTarget,
  type PersistentMemoryExport,
  type PersistentMemoryItem,
  type PersistentMemorySearchResult,
} from "./persistent-memory/persistent-memory-item.js";
import {
  validateAgentSessionExportResult,
  validateAgentSessionItem,
  type AgentSessionExportResult,
  type AgentSessionItem,
  type AgentSessionState,
} from "./agent-session/agent-session-item.js";
import {
  validateDelegationRequest,
  validateDelegationResult,
  validateProfileDefinition,
  type AgentRoleCapabilities,
  type DelegatedAgentRole,
  type DelegationRequest,
  type DelegationResult,
  type ProfileDefinition,
} from "./delegation/delegation-profile.js";
import {
  validateContextRetrievalRequest,
  validateContextRetrievalResult,
  type ContextRetrievalRequest,
  type ContextRetrievalResult,
  type ContextSource,
  type ContextSourceType,
} from "./context-retrieval/context-retrieval.js";
import {
  validateTaskCheckpoint,
  validateTaskRedirectRequest,
  type TaskCheckpoint,
  type TaskCheckpointState,
  type TaskRedirectRequest,
  type TaskResumeResult,
} from "./task-checkpoint/task-checkpoint.js";
import {
  validateSemanticRankResult,
  validateSemanticRankingConfig,
  type SemanticRankItem,
  type SemanticRankResult,
  type SemanticRankingConfig,
  type SemanticRankingProvider,
} from "./semantic-ranking/semantic-ranking.js";
import {
  validateSkillMutationPlan,
  validateSkillProposal,
  type SkillMutationPlan,
  type SkillProposal,
  type SkillProposalState,
} from "./skill/skill-proposal.js";
import {
  validateSkillEvaluationResult,
  type EvaluationCase,
  type EvaluationOutcome,
  type ProceduralMemoryInspection,
  type ProceduralMemorySummary,
  type SkillEvaluationResult,
} from "./skill/skill-evaluation.js";
import {
  validateSkillCatalogMetadata,
  validateSkillDiscoveryResult,
  type SkillCatalogMetadata,
  type SkillContextCost,
  type SkillDiscoveryDecision,
  type SkillDiscoveryResult,
  type SkillExecutionContract,
  type SkillLoadingLevel,
  type SkillProcedure,
} from "./skill/skill-catalog.js";
import {
  validateSessionSummary,
  validateTaskSummary,
  type SessionSummary,
  type TaskSummary,
} from "./task-summary/task-summary.js";

export type { RetentionState, TrustClass };
export type {
  EngineeringWorkflowCaseType,
  WorkflowElapsedMinutes,
  WorkflowTimestampCoverage,
};
export type {
  ConformanceSeverityCounts,
  ConformanceStatusCounts,
  ConformanceTrendSummaryReport,
  WorkflowDurationSummaryReport,
  WorkflowRepetitionPattern,
  WorkflowRepetitionSummaryReport,
  WorkflowVariant,
  WorkflowVariantSummaryReport,
};
export {
  validateConformanceTrendSummaryReport,
  validateWorkflowDurationSummaryReport,
  validateWorkflowRepetitionSummaryReport,
  validateWorkflowVariantSummaryReport,
};
export type { WorkflowTransitionInterval, WorkflowTransitionIntervalsReport };
export { validateWorkflowTransitionIntervalsReport };
export type {
  EngineeringConformanceFinding,
  EngineeringConformanceReport,
  EngineeringConformanceStatus,
  EngineeringConformanceSummary,
  EngineeringEvidenceRef,
  EngineeringRule,
  EngineeringRuleCondition,
  EngineeringRuleConditionType,
  EngineeringRuleRemediation,
  EngineeringRuleSeverity,
  EngineeringWorkflowPolicy,
  GenericTimeline,
  TimelineEventRef,
};
export {
  validateEngineeringConformanceReport,
  validateEngineeringWorkflowPolicy,
  validateGenericTimeline,
};
export type {
  AgentWorkspaceMode,
  WorkspaceConversationRecord,
  WorkspaceMessage,
};
export { validateWorkspaceConversationRecord };
export type {
  AcceptedSecurityRisk,
  SarifImportResult,
  SecurityCoverageReport,
  SecurityEvidence,
  SecurityFinding,
  SecurityFindingSeverity,
  SecurityFindingState,
};
export {
  validateSarifImportResult,
  validateSecurityCoverageReport,
  validateSecurityFinding,
};
export type {
  SecurityAdapterCategory,
  SecurityAdapterMetadata,
  SecurityAdapterResult,
};
export { validateSecurityAdapterMetadata, validateSecurityAdapterResult };
export type {
  SecurityBaseline,
  SecurityBaselineCheckResult,
  SecurityPolicy,
  SecurityPolicyEnforcementLevel,
  SecurityPolicyRule,
};
export {
  validateSecurityBaseline,
  validateSecurityBaselineCheckResult,
  validateSecurityPolicy,
};
export type {
  SandboxCapabilityMode,
  SandboxCapabilityPolicy,
  SandboxCommandRule,
  SandboxEvaluationResult,
  SandboxPathRule,
};
export { validateSandboxCapabilityPolicy, validateSandboxEvaluationResult };
export type {
  ContinuousSecurityAuditReport,
  SecurityInvariantCheck,
  SecurityInvariantStatus,
};
export { validateContinuousSecurityAuditReport };
export type {
  MemoryApproval,
  MemoryClassification,
  MemoryLifecycleState,
  MemoryRenderTarget,
  PersistentMemoryExport,
  PersistentMemoryItem,
  PersistentMemorySearchResult,
};
export {
  validatePersistentMemoryExport,
  validatePersistentMemoryItem,
  validatePersistentMemorySearchResult,
};
export type { AgentSessionExportResult, AgentSessionItem, AgentSessionState };
export { validateAgentSessionExportResult, validateAgentSessionItem };
export type {
  AgentRoleCapabilities,
  DelegatedAgentRole,
  DelegationRequest,
  DelegationResult,
  ProfileDefinition,
};
export {
  validateDelegationRequest,
  validateDelegationResult,
  validateProfileDefinition,
};
export type {
  ContextRetrievalRequest,
  ContextRetrievalResult,
  ContextSource,
  ContextSourceType,
};
export { validateContextRetrievalRequest, validateContextRetrievalResult };
export type {
  TaskCheckpoint,
  TaskCheckpointState,
  TaskRedirectRequest,
  TaskResumeResult,
};
export { validateTaskCheckpoint, validateTaskRedirectRequest };
export type {
  SemanticRankItem,
  SemanticRankResult,
  SemanticRankingConfig,
  SemanticRankingProvider,
};
export { validateSemanticRankResult, validateSemanticRankingConfig };
export type { SkillProposal, SkillProposalState };
export { validateSkillProposal };
export type { SkillMutationPlan };
export { validateSkillMutationPlan };
export type { EvaluationCase, EvaluationOutcome, SkillEvaluationResult };
export { validateSkillEvaluationResult };
export type { ProceduralMemoryInspection, ProceduralMemorySummary };
export type { SessionSummary, TaskSummary };
export { validateSessionSummary, validateTaskSummary };
export type {
  SkillCatalogMetadata,
  SkillContextCost,
  SkillDiscoveryDecision,
  SkillDiscoveryResult,
  SkillExecutionContract,
  SkillLoadingLevel,
  SkillProcedure,
};
export { validateSkillCatalogMetadata, validateSkillDiscoveryResult };

export type {
  DoctorFinding,
  DoctorParams,
  DoctorRequest,
  DoctorResponse,
  DoctorResult,
  InspectParams,
  InspectRequest,
  InspectResponse,
  InspectResult,
} from "./daemon-read/daemon-read-project.js";
export {
  createDoctorRequest,
  createDoctorResponse,
  createInspectRequest,
  createInspectResponse,
  parseDoctorRequest,
  parseDoctorResponse,
  parseInspectResponse,
} from "./daemon-read/daemon-read-project.js";
export type {
  ProjectTimelineEvent,
  ProjectTimelineParams,
  ProjectTimelineRequest,
  ProjectTimelineResponse,
  ProjectTimelineResult,
} from "./daemon-read/daemon-read-project-timeline.js";
export {
  TIMELINE_DEFAULT_LIMIT,
  TIMELINE_DEFAULT_MAX_OUTPUT_BYTES,
  TIMELINE_DEFAULT_TIMEOUT_MS,
  TIMELINE_MAX_LIMIT,
  TIMELINE_MAX_OUTPUT_BYTES,
  TIMELINE_MAX_TIMEOUT_MS,
  createProjectTimelineRequest,
  createProjectTimelineResponse,
  parseProjectTimelineResponse,
} from "./daemon-read/daemon-read-project-timeline.js";
export {
  createDaemonInfoRequest,
  createDaemonInfoResponse,
  createProjectDiffRequest,
  createProjectDiffResponse,
  parseDaemonInfoResponse,
  parseProjectDiffResponse,
} from "./daemon-read/daemon-read-info.js";
export {
  parseQualityCatalogResponse,
  parseQualityCheckersResponse,
  parseQualityGraphResponse,
  parseQualityStandardsResponse,
} from "./daemon-read/daemon-read-quality.js";
export type {
  MemoryEvaluationsListParams,
  MemoryEvaluationsListRequest,
  MemoryEvaluationsListResponse,
  MemoryEvaluationsListResultPayload,
  MemorySearchParams,
  MemorySearchRequest,
  MemorySearchResponse,
  MemorySearchResultPayload,
  SecurityAuditParams,
  SecurityAuditRequest,
  SecurityAuditResponse,
  SecurityAuditResult,
} from "./daemon-read/daemon-read-memory.js";
export {
  createMemoryEvaluationsListRequest,
  createMemoryEvaluationsListResponse,
  createMemorySearchRequest,
  createMemorySearchResponse,
  createSecurityAuditRequest,
  createSecurityAuditResponse,
} from "./daemon-read/daemon-read-memory.js";
export type {
  ConformanceTrendSummaryParams,
  ConformanceTrendSummaryRequest,
  ConformanceTrendSummaryResponse,
  ConformanceTrendSummaryResultPayload,
  EngineeringConformanceParams,
  EngineeringConformanceRequest,
  EngineeringConformanceResponse,
  EngineeringConformanceResultPayload,
  WorkflowDurationSummaryParams,
  WorkflowDurationSummaryRequest,
  WorkflowDurationSummaryResponse,
  WorkflowDurationSummaryResultPayload,
  WorkflowRepetitionSummaryParams,
  WorkflowRepetitionSummaryRequest,
  WorkflowRepetitionSummaryResponse,
  WorkflowRepetitionSummaryResultPayload,
  WorkflowTransitionIntervalsParams,
  WorkflowTransitionIntervalsRequest,
  WorkflowTransitionIntervalsResponse,
  WorkflowTransitionIntervalsResultPayload,
  WorkflowVariantSummaryParams,
  WorkflowVariantSummaryRequest,
  WorkflowVariantSummaryResponse,
  WorkflowVariantSummaryResultPayload,
} from "./daemon-read/daemon-read-conformance.js";
export {
  createConformanceTrendSummaryRequest,
  createConformanceTrendSummaryResponse,
  createEngineeringConformanceRequest,
  createEngineeringConformanceResponse,
  createWorkflowDurationSummaryRequest,
  createWorkflowDurationSummaryResponse,
  createWorkflowRepetitionSummaryRequest,
  createWorkflowRepetitionSummaryResponse,
  createWorkflowTransitionIntervalsRequest,
  createWorkflowTransitionIntervalsResponse,
  createWorkflowVariantSummaryRequest,
  createWorkflowVariantSummaryResponse,
} from "./daemon-read/daemon-read-conformance.js";
export type {
  ApprovedApplyParams,
  ApprovedApplyRpcRequest,
  ApprovedApplyRpcResponse,
  SessionGetParams,
  SessionGetRequest,
  SessionGetResponse,
  SessionGetResultPayload,
} from "./daemon-read/daemon-read-session.js";
export {
  createApprovedApplyRpcRequest,
  createSessionGetRequest,
  createSessionGetResponse,
} from "./daemon-read/daemon-read-session.js";
// prettier-ignore
export { QUALITY_REMEDIATION_PLAN_SCHEMA_URN, QUALITY_ORGANIZATION_CATALOG_SCHEMA_URN, QUALITY_EXECUTABLE_MARKETPLACE_SCHEMA_URN, QUALITY_DISCIPLINE_SCHEMA_URN, QUALITY_ROLE_COMPOSITION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_TRUST_STATE_SCHEMA_URN, QUALITY_DISCIPLINE_ALIAS_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RULE_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RESULT_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_DETECTION_RESOLUTION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_DEFINITION_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_RESULT_SCHEMA_URN, QUALITY_SPECIALIZED_PACK_CHECK_REPORT_SCHEMA_URN, type QualityDetectionConfidence, type QualityDetectionSecurityImpact, type QualityDetectionPathMatchKind } from "./engineering-quality/common.js";

export * from "./jsonrpc.js";
export * from "./daemon.js";
export * from "./desktop-extension.js";
export * from "./diff.js";
export * from "./inception.js";
export * from "./workspace-daemon-request.js";
export * from "./harness.js";
export * from "./task-routing.js";
export * from "./external-skill-import.js";
export * from "./harness-adoption-gate.js";
export * from "./extension-lifecycle.js";
export * from "./knowledge-provider.js";
export * from "./approved-apply.js";
export * from "./model-adapter.js";
export * from "./engineering-assessment.js";
export * from "./engineering-quality-entry.js";

export type {
  DaemonRequest,
  DaemonResponse,
} from "./daemon-read/daemon-read-dispatch.js";
export {
  parseDaemonRequest,
  parseSerializedRequest,
  serializeRequest,
} from "./daemon-read/daemon-read-dispatch.js";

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
