import type { ApprovedApplyRequest } from "../approved-apply/approved-apply.js";
import type { DaemonInfoRequest } from "../daemon/daemon.js";
import type { ProjectDiffRequest } from "../diff/diff.js";
import {
  validateEngineeringConformanceReport,
  validateEngineeringWorkflowPolicy,
  validateGenericTimeline,
} from "../engineering-conformance/engineering-conformance-report.js";
import {
  createQualityCatalogRequest,
  createQualityCheckersRequest,
  createQualityGraphRequest,
  createQualityStandardsRequest,
} from "../engineering-quality/daemon-rpc.js";
import type {
  QualityCatalogRequest,
  QualityCheckersRequest,
  QualityGraphRequest,
  QualityStandardsRequest,
} from "../engineering-quality/daemon-rpc.js";
import {
  createSpecializedPacksCatalogRequest,
  createSpecializedPacksDetectRequest,
} from "../engineering-quality/specialized-daemon-rpc.js";
import type {
  SpecializedPacksCatalogRequest,
  SpecializedPacksDetectRequest,
} from "../engineering-quality/specialized-daemon-rpc.js";
import {
  APPROVED_APPLY_METHOD,
  CONFORMANCE_TREND_SUMMARY_METHOD,
  DAEMON_INFO_METHOD,
  DOCTOR_METHOD,
  ENGINEERING_CONFORMANCE_METHOD,
  INSPECT_METHOD,
  MEMORY_EVALUATIONS_LIST_METHOD,
  MEMORY_SEARCH_METHOD,
  PROJECT_DIFF_METHOD,
  PROJECT_TIMELINE_METHOD,
  QUALITY_CATALOG_METHOD,
  QUALITY_CHECKERS_METHOD,
  QUALITY_GRAPH_METHOD,
  QUALITY_STANDARDS_METHOD,
  SECURITY_AUDIT_METHOD,
  SESSION_GET_METHOD,
  SPECIALIZED_PACKS_CATALOG_METHOD,
  SPECIALIZED_PACKS_DETECT_METHOD,
  WORKFLOW_DURATION_SUMMARY_METHOD,
  WORKFLOW_REPETITION_SUMMARY_METHOD,
  WORKFLOW_TRANSITION_INTERVALS_METHOD,
  WORKFLOW_VARIANT_SUMMARY_METHOD,
} from "../jsonrpc.js";
import type { RequestId } from "../jsonrpc.js";
import { projectHealthParams } from "../project-health/project-health-params.js";
import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  positiveInteger,
  stringValue,
} from "../protocol-value/protocol-value.js";
import type { EvaluationOutcome } from "../skill/skill-evaluation.js";
import {
  createConformanceTrendSummaryRequest,
  createEngineeringConformanceRequest,
  createWorkflowDurationSummaryRequest,
  createWorkflowRepetitionSummaryRequest,
  createWorkflowTransitionIntervalsRequest,
  createWorkflowVariantSummaryRequest,
} from "./daemon-read-conformance.js";
import type {
  ConformanceTrendSummaryRequest,
  EngineeringConformanceRequest,
  WorkflowDurationSummaryRequest,
  WorkflowRepetitionSummaryRequest,
  WorkflowTransitionIntervalsRequest,
  WorkflowVariantSummaryRequest,
} from "./daemon-read-conformance.js";
import {
  createDaemonInfoRequest,
  createProjectDiffRequest,
} from "./daemon-read-info.js";
import {
  createMemoryEvaluationsListRequest,
  createMemorySearchRequest,
  createSecurityAuditRequest,
} from "./daemon-read-memory.js";
import type {
  MemoryEvaluationsListRequest,
  MemorySearchRequest,
  SecurityAuditRequest,
} from "./daemon-read-memory.js";
import {
  createDoctorRequest,
  createInspectRequest,
} from "./daemon-read-project.js";
import type { DoctorRequest, InspectRequest } from "./daemon-read-project.js";
import { createProjectTimelineRequest } from "./daemon-read-project-timeline.js";
import type { ProjectTimelineRequest } from "./daemon-read-project-timeline.js";
import {
  createApprovedApplyRpcRequest,
  createSessionGetRequest,
} from "./daemon-read-session.js";
import type {
  ApprovedApplyRpcRequest,
  SessionGetRequest,
} from "./daemon-read-session.js";

export type DaemonRequestEnvelope = Record<string, unknown> & {
  params: Record<string, unknown>;
};

export function parseProjectReadDaemonRequest(
  value: DaemonRequestEnvelope,
  id: RequestId,
):
  | DaemonInfoRequest
  | DoctorRequest
  | InspectRequest
  | ProjectDiffRequest
  | ProjectTimelineRequest
  | null {
  if (value.method === DAEMON_INFO_METHOD) {
    const clientProtocolVersion = value.params.clientProtocolVersion;
    if (
      typeof clientProtocolVersion !== "number" ||
      !Number.isInteger(clientProtocolVersion) ||
      clientProtocolVersion < 1
    )
      throw new ProtocolValidationError(
        -32602,
        "clientProtocolVersion must be a positive integer",
      );
    return createDaemonInfoRequest(id, clientProtocolVersion);
  }

  if (value.method === DOCTOR_METHOD) {
    return createDoctorRequest(id, projectHealthParams(value.params));
  }
  if (value.method === INSPECT_METHOD) {
    return createInspectRequest(id, {
      root: stringValue(value.params.root, "root"),
    });
  }
  if (value.method === PROJECT_DIFF_METHOD) {
    return createProjectDiffRequest(id, projectHealthParams(value.params));
  }
  if (value.method === PROJECT_TIMELINE_METHOD) {
    return createProjectTimelineRequest(id, {
      root: stringValue(value.params.root, "root"),
      caseId: stringValue(value.params.caseId, "caseId"),
      limit: positiveInteger(value.params.limit, "limit"),
      timeoutMs: positiveInteger(value.params.timeoutMs, "timeoutMs"),
      maxOutputBytes: positiveInteger(
        value.params.maxOutputBytes,
        "maxOutputBytes",
      ),
    });
  }
  return null;
}

export function parseMemoryDaemonRequest(
  value: DaemonRequestEnvelope,
  id: RequestId,
):
  | SecurityAuditRequest
  | MemorySearchRequest
  | MemoryEvaluationsListRequest
  | null {
  if (value.method === SECURITY_AUDIT_METHOD) {
    return createSecurityAuditRequest(id, {
      root: stringValue(value.params.root, "root"),
      projectId: stringValue(value.params.projectId, "projectId"),
    });
  }
  if (value.method === MEMORY_SEARCH_METHOD) {
    return createMemorySearchRequest(id, {
      root: stringValue(value.params.root, "root"),
      query: stringValue(value.params.query, "query"),
    });
  }
  if (value.method === MEMORY_EVALUATIONS_LIST_METHOD) {
    const outcome = value.params.outcome;
    if (
      outcome !== undefined &&
      ![
        "passed",
        "failed",
        "improved",
        "regressed",
        "ambiguous",
        "unsupported",
        "unsafe",
      ].includes(stringValue(outcome, "outcome"))
    ) {
      throw new ProtocolValidationError(-32602, "invalid evaluation outcome");
    }
    return createMemoryEvaluationsListRequest(id, {
      root: stringValue(value.params.root, "root"),
      ...(typeof value.params.skillId === "string" &&
      value.params.skillId.length > 0
        ? { skillId: value.params.skillId }
        : {}),
      ...(outcome !== undefined
        ? { outcome: outcome as EvaluationOutcome }
        : {}),
    });
  }
  return null;
}

export function parseConformanceDaemonRequest(
  value: DaemonRequestEnvelope,
  id: RequestId,
):
  | EngineeringConformanceRequest
  | WorkflowVariantSummaryRequest
  | WorkflowDurationSummaryRequest
  | ConformanceTrendSummaryRequest
  | WorkflowRepetitionSummaryRequest
  | WorkflowTransitionIntervalsRequest
  | null {
  if (value.method === ENGINEERING_CONFORMANCE_METHOD) {
    return createEngineeringConformanceRequest(id, {
      root: stringValue(value.params.root, "root"),
      timeline: validateGenericTimeline(value.params.timeline),
      policy: validateEngineeringWorkflowPolicy(value.params.policy),
    });
  }
  if (value.method === WORKFLOW_VARIANT_SUMMARY_METHOD) {
    if (!Array.isArray(value.params.timelines))
      throw new ProtocolValidationError(-32602, "timelines must be an array");
    return createWorkflowVariantSummaryRequest(id, {
      timelines: value.params.timelines.map(validateGenericTimeline),
    });
  }
  if (value.method === WORKFLOW_DURATION_SUMMARY_METHOD) {
    if (!Array.isArray(value.params.timelines))
      throw new ProtocolValidationError(-32602, "timelines must be an array");
    return createWorkflowDurationSummaryRequest(id, {
      timelines: value.params.timelines.map(validateGenericTimeline),
    });
  }
  if (value.method === CONFORMANCE_TREND_SUMMARY_METHOD) {
    if (!Array.isArray(value.params.reports))
      throw new ProtocolValidationError(-32602, "reports must be an array");
    return createConformanceTrendSummaryRequest(id, {
      reports: value.params.reports.map(validateEngineeringConformanceReport),
    });
  }
  if (value.method === WORKFLOW_REPETITION_SUMMARY_METHOD) {
    if (!Array.isArray(value.params.timelines))
      throw new ProtocolValidationError(-32602, "timelines must be an array");
    return createWorkflowRepetitionSummaryRequest(id, {
      timelines: value.params.timelines.map(validateGenericTimeline),
    });
  }
  if (value.method === WORKFLOW_TRANSITION_INTERVALS_METHOD) {
    if (!Array.isArray(value.params.timelines))
      throw new ProtocolValidationError(-32602, "timelines must be an array");
    return createWorkflowTransitionIntervalsRequest(id, {
      timelines: value.params.timelines.map(validateGenericTimeline),
    });
  }
  return null;
}

export function parseSessionDaemonRequest(
  value: DaemonRequestEnvelope,
  id: RequestId,
): SessionGetRequest | ApprovedApplyRpcRequest | null {
  if (value.method === SESSION_GET_METHOD) {
    return createSessionGetRequest(id, {
      root: stringValue(value.params.root, "root"),
      sessionId: stringValue(value.params.sessionId, "sessionId"),
    });
  }
  if (value.method === APPROVED_APPLY_METHOD) {
    if (!isObject(value.params.request)) {
      throw new ProtocolValidationError(-32602, "request must be an object");
    }
    return createApprovedApplyRpcRequest(
      id,
      value.params.request as unknown as ApprovedApplyRequest,
    );
  }
  return null;
}

export function parseQualityDaemonRequest(
  value: DaemonRequestEnvelope,
  id: RequestId,
):
  | QualityStandardsRequest
  | QualityCatalogRequest
  | QualityCheckersRequest
  | QualityGraphRequest
  | SpecializedPacksCatalogRequest
  | SpecializedPacksDetectRequest
  | null {
  if (value.method === QUALITY_STANDARDS_METHOD)
    return createQualityStandardsRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  if (value.method === QUALITY_CATALOG_METHOD)
    return createQualityCatalogRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  if (value.method === QUALITY_CHECKERS_METHOD)
    return createQualityCheckersRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  if (value.method === QUALITY_GRAPH_METHOD)
    return createQualityGraphRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  if (value.method === SPECIALIZED_PACKS_CATALOG_METHOD)
    return createSpecializedPacksCatalogRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  if (value.method === SPECIALIZED_PACKS_DETECT_METHOD)
    return createSpecializedPacksDetectRequest(
      id,
      stringValue(value.params.root, "root"),
    );
  return null;
}
