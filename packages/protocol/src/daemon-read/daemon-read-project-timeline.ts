import type { JsonRpcRequest, JsonRpcSuccess, RequestId } from "../jsonrpc.js";
import { PROJECT_TIMELINE_METHOD, PROTOCOL_VERSION } from "../jsonrpc.js";
import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  requestId,
  stringArray,
  stringValue,
} from "../protocol-value/protocol-value.js";

export const TIMELINE_DEFAULT_LIMIT = 50;
export const TIMELINE_MAX_LIMIT = 500;
export const TIMELINE_DEFAULT_TIMEOUT_MS = 5_000;
export const TIMELINE_MAX_TIMEOUT_MS = 30_000;
export const TIMELINE_DEFAULT_MAX_OUTPUT_BYTES = 512 * 1024;
export const TIMELINE_MAX_OUTPUT_BYTES = 4 * 1024 * 1024;

export interface ProjectTimelineParams {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly root: string;
  readonly caseId: string;
  readonly limit: number;
  readonly timeoutMs: number;
  readonly maxOutputBytes: number;
}
export interface ProjectTimelineEvent {
  readonly id: string;
  readonly eventType: "commit";
  readonly timestamp: number;
  readonly commitId: string;
  readonly parents: readonly string[];
  readonly changedPaths: readonly string[];
  readonly source: "local-git";
  readonly trust: "local-observed-unverified";
}
export interface ProjectTimelineResult {
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly operationVersion: 1;
  readonly root: string;
  readonly caseType: "release";
  readonly caseId: string;
  readonly quality: "complete" | "bounded" | "unavailable";
  readonly events: readonly ProjectTimelineEvent[];
  readonly findings: readonly ("evidence-bounded" | "evidence-unavailable")[];
  readonly diagnostics: readonly string[];
}
export type ProjectTimelineRequest = JsonRpcRequest<
  typeof PROJECT_TIMELINE_METHOD,
  ProjectTimelineParams
>;
export type ProjectTimelineResponse = JsonRpcSuccess<ProjectTimelineResult>;

function validateTimelineBounds(
  limit: number,
  timeoutMs: number,
  maxOutputBytes: number,
): void {
  if (!Number.isInteger(limit) || limit < 1 || limit > TIMELINE_MAX_LIMIT)
    throw new ProtocolValidationError(
      -32602,
      `limit must be between 1 and ${TIMELINE_MAX_LIMIT}`,
    );
  if (
    !Number.isInteger(timeoutMs) ||
    timeoutMs < 100 ||
    timeoutMs > TIMELINE_MAX_TIMEOUT_MS
  )
    throw new ProtocolValidationError(
      -32602,
      `timeoutMs must be between 100 and ${TIMELINE_MAX_TIMEOUT_MS}`,
    );
  if (
    !Number.isInteger(maxOutputBytes) ||
    maxOutputBytes < 4096 ||
    maxOutputBytes > TIMELINE_MAX_OUTPUT_BYTES
  )
    throw new ProtocolValidationError(
      -32602,
      `maxOutputBytes must be between 4096 and ${TIMELINE_MAX_OUTPUT_BYTES}`,
    );
}

export function createProjectTimelineRequest(
  id: RequestId,
  params: Omit<
    ProjectTimelineParams,
    "protocolVersion" | "limit" | "timeoutMs" | "maxOutputBytes"
  > &
    Partial<
      Pick<ProjectTimelineParams, "limit" | "timeoutMs" | "maxOutputBytes">
    >,
): ProjectTimelineRequest {
  const limit = params.limit ?? TIMELINE_DEFAULT_LIMIT;
  const timeoutMs = params.timeoutMs ?? TIMELINE_DEFAULT_TIMEOUT_MS;
  const maxOutputBytes =
    params.maxOutputBytes ?? TIMELINE_DEFAULT_MAX_OUTPUT_BYTES;
  validateTimelineBounds(limit, timeoutMs, maxOutputBytes);
  return {
    jsonrpc: "2.0",
    id,
    method: PROJECT_TIMELINE_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      caseId: params.caseId,
      limit,
      timeoutMs,
      maxOutputBytes,
    },
  };
}

export function createProjectTimelineResponse(
  id: RequestId,
  result: Omit<ProjectTimelineResult, "protocolVersion">,
): ProjectTimelineResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      operationVersion: 1,
      root: result.root,
      caseType: "release",
      caseId: result.caseId,
      quality: result.quality,
      events: result.events.map((event) => ({
        ...event,
        parents: [...event.parents],
        changedPaths: [...event.changedPaths],
      })),
      findings: [...result.findings],
      diagnostics: [...result.diagnostics],
    },
  };
}

export function parseProjectTimelineResponse(
  value: unknown,
): ProjectTimelineResponse {
  if (!isObject(value) || value.jsonrpc !== "2.0")
    throw new ProtocolValidationError(-32600, "jsonrpc must equal 2.0");
  const id = requestId(value.id);
  if (!isObject(value.result))
    throw new ProtocolValidationError(-32600, "result must be an object");
  if (
    value.result.protocolVersion !== PROTOCOL_VERSION ||
    value.result.operationVersion !== 1 ||
    value.result.caseType !== "release"
  )
    throw new ProtocolValidationError(
      -32602,
      "unsupported project timeline version",
    );
  const quality = stringValue(value.result.quality, "timeline quality");
  if (!["complete", "bounded", "unavailable"].includes(quality))
    throw new ProtocolValidationError(-32602, "invalid timeline quality");
  if (!Array.isArray(value.result.events))
    throw new ProtocolValidationError(-32602, "events must be an array");
  const events = value.result.events.map((event) => {
    if (!isObject(event))
      throw new ProtocolValidationError(
        -32602,
        "timeline event must be an object",
      );
    if (
      event.eventType !== "commit" ||
      event.source !== "local-git" ||
      event.trust !== "local-observed-unverified"
    )
      throw new ProtocolValidationError(-32602, "invalid timeline event");
    if (
      typeof event.timestamp !== "number" ||
      !Number.isFinite(event.timestamp)
    )
      throw new ProtocolValidationError(-32602, "invalid timeline timestamp");
    return {
      id: stringValue(event.id, "timeline event id"),
      eventType: "commit" as const,
      timestamp: event.timestamp,
      commitId: stringValue(event.commitId, "timeline commit id"),
      parents: stringArray(event.parents, "timeline parents"),
      changedPaths: stringArray(event.changedPaths, "timeline changedPaths"),
      source: "local-git" as const,
      trust: "local-observed-unverified" as const,
    };
  });
  if (!Array.isArray(value.result.findings))
    throw new ProtocolValidationError(
      -32602,
      "timeline findings must be an array",
    );
  const findings = value.result.findings.map((finding) => {
    if (finding !== "evidence-bounded" && finding !== "evidence-unavailable")
      throw new ProtocolValidationError(-32602, "invalid timeline finding");
    return finding;
  });
  return createProjectTimelineResponse(id, {
    operationVersion: 1,
    root: stringValue(value.result.root, "root"),
    caseType: "release",
    caseId: stringValue(value.result.caseId, "caseId"),
    quality: quality as ProjectTimelineResult["quality"],
    events,
    findings,
    diagnostics: stringArray(value.result.diagnostics, "diagnostics"),
  });
}
