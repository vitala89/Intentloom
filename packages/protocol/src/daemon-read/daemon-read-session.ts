import type {
  ApprovedApplyExecutionResult,
  ApprovedApplyRequest,
} from "../approved-apply/approved-apply.js";
import type { AgentSessionItem } from "../agent-session/agent-session-item.js";
import type { JsonRpcRequest, JsonRpcSuccess, RequestId } from "../jsonrpc.js";
import {
  APPROVED_APPLY_METHOD,
  PROTOCOL_VERSION,
  SESSION_GET_METHOD,
} from "../jsonrpc.js";

export interface SessionGetParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly sessionId: string;
}
export interface SessionGetResultPayload {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly session: AgentSessionItem | null;
}
export type SessionGetRequest = JsonRpcRequest<
  typeof SESSION_GET_METHOD,
  SessionGetParams
>;
export type SessionGetResponse = JsonRpcSuccess<SessionGetResultPayload>;

export interface ApprovedApplyParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly request: ApprovedApplyRequest;
}
export type ApprovedApplyRpcRequest = JsonRpcRequest<
  typeof APPROVED_APPLY_METHOD,
  ApprovedApplyParams
>;
export type ApprovedApplyRpcResponse =
  JsonRpcSuccess<ApprovedApplyExecutionResult>;

export function createSessionGetRequest(
  id: RequestId,
  params: Omit<SessionGetParams, "protocolVersion">,
): SessionGetRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: SESSION_GET_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      sessionId: params.sessionId,
    },
  };
}

export function createApprovedApplyRpcRequest(
  id: RequestId,
  request: ApprovedApplyRequest,
): ApprovedApplyRpcRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: APPROVED_APPLY_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      request,
    },
  };
}

export function createSessionGetResponse(
  id: RequestId,
  result: Omit<SessionGetResultPayload, "protocolVersion">,
): SessionGetResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      session: result.session,
    },
  };
}
