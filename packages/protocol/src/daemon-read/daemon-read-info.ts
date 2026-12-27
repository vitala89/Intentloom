import type {
  CapabilityClassification,
  DaemonCapability,
  DaemonCompatibility,
  DaemonInfoRequest,
  DaemonInfoResponse,
  DaemonInfoResult,
  DaemonLimits,
} from "../daemon/daemon.js";
import type {
  ProjectDiffChange,
  ProjectDiffRequest,
  ProjectDiffResponse,
  ProjectDiffResult,
} from "../diff/diff.js";
import type { RequestId } from "../jsonrpc.js";
import {
  DAEMON_INFO_METHOD,
  PROJECT_DIFF_METHOD,
  PROTOCOL_VERSION,
} from "../jsonrpc.js";
import { ProtocolValidationError } from "../protocol-validation-error.js";
import {
  isObject,
  requestId,
  stringArray,
  stringValue,
} from "../protocol-value/protocol-value.js";

export function createDaemonInfoRequest(
  id: RequestId,
  clientProtocolVersion: number = PROTOCOL_VERSION,
): DaemonInfoRequest {
  if (!Number.isInteger(clientProtocolVersion) || clientProtocolVersion < 1)
    throw new ProtocolValidationError(
      -32602,
      "clientProtocolVersion must be a positive integer",
    );
  return {
    jsonrpc: "2.0",
    id,
    method: DAEMON_INFO_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      clientProtocolVersion,
    },
  };
}

export function createProjectDiffRequest(
  id: RequestId,
  params: Omit<ProjectDiffRequest["params"], "protocolVersion">,
): ProjectDiffRequest {
  return {
    jsonrpc: "2.0",
    id,
    method: PROJECT_DIFF_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: params.root,
      ...(params.profile !== undefined ? { profile: params.profile } : {}),
      ...(params.adapters !== undefined
        ? { adapters: [...params.adapters] }
        : {}),
    },
  };
}

export function createDaemonInfoResponse(
  id: RequestId,
  result: Omit<DaemonInfoResult, "protocolVersion">,
): DaemonInfoResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      daemonVersion: result.daemonVersion,
      capabilities: result.capabilities.map((capability) => ({
        ...capability,
      })),
      limits: { ...result.limits },
      compatibility: { ...result.compatibility },
    },
  };
}

export function createProjectDiffResponse(
  id: RequestId,
  result: Omit<ProjectDiffResult, "protocolVersion">,
): ProjectDiffResponse {
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      operationVersion: 1,
      root: result.root,
      changes: result.changes.map((change) => ({ ...change })),
      diagnostics: [...result.diagnostics],
    },
  };
}

function parseDaemonInfoCapabilities(
  value: unknown,
): readonly DaemonCapability[] {
  if (!Array.isArray(value))
    throw new ProtocolValidationError(-32602, "capabilities must be an array");
  return value.map((capability) => {
    if (!isObject(capability))
      throw new ProtocolValidationError(-32602, "capability must be an object");
    const classification = stringValue(
      capability.classification,
      "capability classification",
    );
    if (classification !== "read-only" && classification !== "mutating")
      throw new ProtocolValidationError(
        -32602,
        "invalid capability classification",
      );
    return {
      method: stringValue(capability.method, "capability method"),
      operation: stringValue(capability.operation, "capability operation"),
      classification: classification as CapabilityClassification,
    };
  });
}

function parseDaemonInfoLimits(value: unknown): DaemonLimits {
  if (!isObject(value))
    throw new ProtocolValidationError(-32602, "limits must be an object");
  const limit = (field: keyof DaemonLimits): number => {
    const valueForField = value[field];
    if (
      typeof valueForField !== "number" ||
      !Number.isInteger(valueForField) ||
      valueForField < 1
    )
      throw new ProtocolValidationError(
        -32602,
        `${field} must be a positive integer`,
      );
    return valueForField;
  };
  return {
    maxMessageBytes: limit("maxMessageBytes"),
    maxResponseBytes: limit("maxResponseBytes"),
    maxConnections: limit("maxConnections"),
    requestTimeoutMs: limit("requestTimeoutMs"),
  };
}

function parseDaemonInfoCompatibility(value: unknown): DaemonCompatibility {
  if (!isObject(value))
    throw new ProtocolValidationError(
      -32602,
      "compatibility must be an object",
    );
  const status = stringValue(value.status, "compatibility status");
  if (status !== "compatible" && status !== "incompatible")
    throw new ProtocolValidationError(-32602, "invalid compatibility status");
  const clientProtocolVersion = value.clientProtocolVersion;
  const daemonProtocolVersion = value.daemonProtocolVersion;
  if (
    typeof clientProtocolVersion !== "number" ||
    !Number.isInteger(clientProtocolVersion) ||
    clientProtocolVersion < 1 ||
    daemonProtocolVersion !== PROTOCOL_VERSION
  )
    throw new ProtocolValidationError(-32602, "invalid compatibility versions");
  return {
    status,
    clientProtocolVersion,
    daemonProtocolVersion,
    ...(typeof value.reason === "string" ? { reason: value.reason } : {}),
  };
}

export function parseDaemonInfoResponse(value: unknown): DaemonInfoResponse {
  if (!isObject(value) || value.jsonrpc !== "2.0")
    throw new ProtocolValidationError(-32600, "jsonrpc must equal 2.0");
  const id = requestId(value.id);
  if (!isObject(value.result))
    throw new ProtocolValidationError(-32600, "result must be an object");
  if (value.result.protocolVersion !== PROTOCOL_VERSION)
    throw new ProtocolValidationError(-32602, "unsupported protocol version");
  const daemonVersion = stringValue(
    value.result.daemonVersion,
    "daemonVersion",
  );
  const capabilities = parseDaemonInfoCapabilities(value.result.capabilities);
  if (!isObject(value.result.limits))
    throw new ProtocolValidationError(-32602, "limits must be an object");
  const compatibility = parseDaemonInfoCompatibility(
    value.result.compatibility,
  );
  return createDaemonInfoResponse(id, {
    daemonVersion,
    capabilities,
    limits: parseDaemonInfoLimits(value.result.limits),
    compatibility,
  });
}

export function parseProjectDiffResponse(value: unknown): ProjectDiffResponse {
  if (!isObject(value) || value.jsonrpc !== "2.0")
    throw new ProtocolValidationError(-32600, "jsonrpc must equal 2.0");
  const id = requestId(value.id);
  if (!isObject(value.result))
    throw new ProtocolValidationError(-32600, "result must be an object");
  if (
    value.result.protocolVersion !== PROTOCOL_VERSION ||
    value.result.operationVersion !== 1
  )
    throw new ProtocolValidationError(
      -32602,
      "unsupported project diff version",
    );
  if (!Array.isArray(value.result.changes))
    throw new ProtocolValidationError(-32602, "changes must be an array");
  const changes = value.result.changes.map((change) => {
    if (!isObject(change))
      throw new ProtocolValidationError(-32602, "change must be an object");
    const kind = stringValue(change.kind, "change kind");
    if (
      ![
        "create",
        "update",
        "conflict",
        "modified",
        "missing",
        "stale",
        "security-error",
      ].includes(kind)
    )
      throw new ProtocolValidationError(-32602, "invalid change kind");
    if (change.content !== undefined && typeof change.content !== "string")
      throw new ProtocolValidationError(
        -32602,
        "change content must be a string",
      );
    return {
      path: stringValue(change.path, "change path"),
      kind: kind as ProjectDiffChange["kind"],
      reason: stringValue(change.reason, "change reason"),
      ...(typeof change.content === "string"
        ? { content: change.content }
        : {}),
    };
  });
  return createProjectDiffResponse(id, {
    operationVersion: 1,
    root: stringValue(value.result.root, "root"),
    changes,
    diagnostics: stringArray(value.result.diagnostics, "diagnostics"),
  });
}
