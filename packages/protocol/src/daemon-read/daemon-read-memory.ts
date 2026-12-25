import type { JsonRpcRequest, JsonRpcSuccess, RequestId } from "../jsonrpc.js";
import {
  MEMORY_EVALUATIONS_LIST_METHOD,
  MEMORY_SEARCH_METHOD,
  PROTOCOL_VERSION,
  SECURITY_AUDIT_METHOD,
} from "../jsonrpc.js";
import type { PersistentMemoryItem } from "../persistent-memory/persistent-memory-item.js";
import type { ContinuousSecurityAuditReport } from "../security/security-continuous-audit.js";
import type {
  EvaluationOutcome,
  SkillEvaluationResult,
} from "../skill/skill-evaluation.js";

export interface SecurityAuditParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly projectId: string;
}
export interface SecurityAuditResult {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly report: ContinuousSecurityAuditReport;
}
export type SecurityAuditRequest = JsonRpcRequest<
  typeof SECURITY_AUDIT_METHOD,
  SecurityAuditParams
>;
export type SecurityAuditResponse = JsonRpcSuccess<SecurityAuditResult>;

export interface MemorySearchParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly query: string;
}
export interface MemorySearchResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly query: string;
  readonly items: readonly PersistentMemoryItem[];
}
export type MemorySearchRequest = JsonRpcRequest<
  typeof MEMORY_SEARCH_METHOD,
  MemorySearchParams
>;
export type MemorySearchResponse = JsonRpcSuccess<MemorySearchResultPayload>;

export interface MemoryEvaluationsListParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly skillId?: string;
  readonly outcome?: EvaluationOutcome;
}
export interface MemoryEvaluationsListResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly evaluations: readonly SkillEvaluationResult[];
}
export type MemoryEvaluationsListRequest = JsonRpcRequest<
  typeof MEMORY_EVALUATIONS_LIST_METHOD,
  MemoryEvaluationsListParams
>;
export type MemoryEvaluationsListResponse =
  JsonRpcSuccess<MemoryEvaluationsListResultPayload>;

export function createSecurityAuditRequest(
  id: RequestId,
  params: Omit<SecurityAuditParams, "protocolVersion">,
): SecurityAuditRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: SECURITY_AUDIT_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      projectId: params.projectId,
    },
  };
}

export function createMemorySearchRequest(
  id: RequestId,
  params: Omit<MemorySearchParams, "protocolVersion">,
): MemorySearchRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: MEMORY_SEARCH_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      query: params.query,
    },
  };
}

export function createMemoryEvaluationsListRequest(
  id: RequestId,
  params: Omit<MemoryEvaluationsListParams, "protocolVersion">,
): MemoryEvaluationsListRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: MEMORY_EVALUATIONS_LIST_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      ...(params.skillId !== undefined ? { skillId: params.skillId } : {}),
      ...(params.outcome !== undefined ? { outcome: params.outcome } : {}),
    },
  };
}

export function createSecurityAuditResponse(
  id: RequestId,
  result: Omit<SecurityAuditResult, "protocolVersion">,
): SecurityAuditResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      report: result.report,
    },
  };
}

export function createMemorySearchResponse(
  id: RequestId,
  result: Omit<MemorySearchResultPayload, "protocolVersion">,
): MemorySearchResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      query: result.query,
      items: [...result.items],
    },
  };
}

export function createMemoryEvaluationsListResponse(
  id: RequestId,
  result: Omit<MemoryEvaluationsListResultPayload, "protocolVersion">,
): MemoryEvaluationsListResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      evaluations: [...result.evaluations],
    },
  };
}
