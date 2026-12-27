import type {
  DaemonInfoRequest,
  DaemonInfoResponse,
} from "../daemon/daemon.js";
import type { ProjectDiffRequest, ProjectDiffResponse } from "../diff/diff.js";
import type {
  QualityCatalogRequest,
  QualityCatalogResponse,
  QualityCheckersRequest,
  QualityCheckersResponse,
  QualityGraphRequest,
  QualityGraphResponse,
  QualityStandardsRequest,
  QualityStandardsResponse,
} from "../engineering-quality/daemon-rpc.js";
import type {
  SpecializedPacksCatalogRequest,
  SpecializedPacksCatalogResponse,
  SpecializedPacksDetectRequest,
  SpecializedPacksDetectResponse,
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
  PROTOCOL_VERSION,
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
import { isObject, requestId } from "../protocol-value/protocol-value.js";
import {
  ProtocolValidationError,
  WORKSPACE_DAEMON_REQUEST_METHODS,
  parseWorkspaceDaemonRequest,
} from "../workspace-daemon-request.js";
import type {
  WorkspaceDaemonRequest,
  WorkspaceDaemonResponse,
} from "../workspace-daemon-request.js";
import type {
  ConformanceTrendSummaryRequest,
  ConformanceTrendSummaryResponse,
  EngineeringConformanceRequest,
  EngineeringConformanceResponse,
  WorkflowDurationSummaryRequest,
  WorkflowDurationSummaryResponse,
  WorkflowRepetitionSummaryRequest,
  WorkflowRepetitionSummaryResponse,
  WorkflowTransitionIntervalsRequest,
  WorkflowTransitionIntervalsResponse,
  WorkflowVariantSummaryRequest,
  WorkflowVariantSummaryResponse,
} from "./daemon-read-conformance.js";
import {
  parseConformanceDaemonRequest,
  parseMemoryDaemonRequest,
  parseProjectReadDaemonRequest,
  parseQualityDaemonRequest,
  parseSessionDaemonRequest,
  type DaemonRequestEnvelope,
} from "./daemon-read-dispatch-parse.js";
import type {
  MemoryEvaluationsListRequest,
  MemoryEvaluationsListResponse,
  MemorySearchRequest,
  MemorySearchResponse,
  SecurityAuditRequest,
  SecurityAuditResponse,
} from "./daemon-read-memory.js";
import type {
  DoctorRequest,
  DoctorResponse,
  InspectRequest,
  InspectResponse,
} from "./daemon-read-project.js";
import type {
  ProjectTimelineRequest,
  ProjectTimelineResponse,
} from "./daemon-read-project-timeline.js";
import type {
  ApprovedApplyRpcRequest,
  ApprovedApplyRpcResponse,
  SessionGetRequest,
  SessionGetResponse,
} from "./daemon-read-session.js";

export type DaemonRequest =
  | DaemonInfoRequest
  | DoctorRequest
  | InspectRequest
  | ProjectDiffRequest
  | ProjectTimelineRequest
  | SecurityAuditRequest
  | MemorySearchRequest
  | MemoryEvaluationsListRequest
  | EngineeringConformanceRequest
  | WorkflowVariantSummaryRequest
  | WorkflowDurationSummaryRequest
  | ConformanceTrendSummaryRequest
  | WorkflowRepetitionSummaryRequest
  | WorkflowTransitionIntervalsRequest
  | SessionGetRequest
  | ApprovedApplyRpcRequest
  | QualityStandardsRequest
  | QualityCatalogRequest
  | QualityCheckersRequest
  | QualityGraphRequest
  | SpecializedPacksCatalogRequest
  | SpecializedPacksDetectRequest
  | WorkspaceDaemonRequest;

export type DaemonResponse =
  | DaemonInfoResponse
  | DoctorResponse
  | InspectResponse
  | ProjectDiffResponse
  | ProjectTimelineResponse
  | SecurityAuditResponse
  | MemorySearchResponse
  | MemoryEvaluationsListResponse
  | EngineeringConformanceResponse
  | WorkflowVariantSummaryResponse
  | WorkflowDurationSummaryResponse
  | ConformanceTrendSummaryResponse
  | WorkflowRepetitionSummaryResponse
  | WorkflowTransitionIntervalsResponse
  | SessionGetResponse
  | ApprovedApplyRpcResponse
  | QualityStandardsResponse
  | QualityCatalogResponse
  | QualityCheckersResponse
  | QualityGraphResponse
  | SpecializedPacksCatalogResponse
  | SpecializedPacksDetectResponse
  | WorkspaceDaemonResponse;

export function parseDaemonRequest(value: unknown): DaemonRequest {
  if (!isObject(value) || value.jsonrpc !== "2.0")
    throw new ProtocolValidationError(-32600, "jsonrpc must equal 2.0");
  const id = requestId(value.id);
  const validMethods: readonly string[] = [
    DAEMON_INFO_METHOD,
    DOCTOR_METHOD,
    INSPECT_METHOD,
    PROJECT_DIFF_METHOD,
    PROJECT_TIMELINE_METHOD,
    SECURITY_AUDIT_METHOD,
    MEMORY_SEARCH_METHOD,
    MEMORY_EVALUATIONS_LIST_METHOD,
    ENGINEERING_CONFORMANCE_METHOD,
    WORKFLOW_VARIANT_SUMMARY_METHOD,
    WORKFLOW_DURATION_SUMMARY_METHOD,
    CONFORMANCE_TREND_SUMMARY_METHOD,
    WORKFLOW_REPETITION_SUMMARY_METHOD,
    WORKFLOW_TRANSITION_INTERVALS_METHOD,
    SESSION_GET_METHOD,
    APPROVED_APPLY_METHOD,
    QUALITY_STANDARDS_METHOD,
    QUALITY_CATALOG_METHOD,
    QUALITY_CHECKERS_METHOD,
    QUALITY_GRAPH_METHOD,
    SPECIALIZED_PACKS_CATALOG_METHOD,
    SPECIALIZED_PACKS_DETECT_METHOD,
    ...WORKSPACE_DAEMON_REQUEST_METHODS,
  ];
  if (typeof value.method !== "string" || !validMethods.includes(value.method))
    throw new ProtocolValidationError(-32601, "unsupported protocol method");
  if (!isObject(value.params))
    throw new ProtocolValidationError(-32602, "params must be an object");
  if (value.params.protocolVersion !== PROTOCOL_VERSION)
    throw new ProtocolValidationError(-32602, "unsupported protocol version");

  const envelope = value as DaemonRequestEnvelope;
  const parsed =
    parseProjectReadDaemonRequest(envelope, id) ??
    parseMemoryDaemonRequest(envelope, id) ??
    parseConformanceDaemonRequest(envelope, id) ??
    parseSessionDaemonRequest(envelope, id) ??
    parseQualityDaemonRequest(envelope, id);
  if (parsed) return parsed;
  const workspaceRequest = parseWorkspaceDaemonRequest(value, id);
  if (workspaceRequest) return workspaceRequest;
  throw new ProtocolValidationError(-32601, "unsupported protocol method");
}

export function serializeRequest(request: DaemonRequest): string {
  return JSON.stringify(request);
}

export function parseSerializedRequest(serialized: string): DaemonRequest {
  let parsed: unknown;
  try {
    parsed = JSON.parse(serialized);
  } catch {
    throw new ProtocolValidationError(-32600, "request is not valid JSON");
  }
  return parseDaemonRequest(parsed);
}
