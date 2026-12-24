import type {
  QualityCatalogResponse,
  QualityCheckersResponse,
  QualityGraphResponse,
  QualityStandardsResponse,
  QualityViewmodelPayload,
} from "../engineering-quality/daemon-rpc.js";
import type { JsonRpcSuccess } from "../jsonrpc.js";
import { PROTOCOL_VERSION } from "../jsonrpc.js";
import { ProtocolValidationError } from "../protocol-validation-error.js";
import { isObject, requestId } from "../protocol-value/protocol-value.js";

function parseQualityResponse(value: unknown): JsonRpcSuccess<{
  readonly protocolVersion: typeof PROTOCOL_VERSION;
  readonly viewmodel: QualityViewmodelPayload;
}> {
  if (!isObject(value) || value.jsonrpc !== "2.0")
    throw new ProtocolValidationError(-32600, "jsonrpc must equal 2.0");
  const id = requestId(value.id);
  if (!isObject(value.result))
    throw new ProtocolValidationError(-32600, "result must be an object");
  if (value.result.protocolVersion !== PROTOCOL_VERSION)
    throw new ProtocolValidationError(-32602, "unsupported protocol version");
  if (!isObject(value.result.viewmodel))
    throw new ProtocolValidationError(-32602, "viewmodel must be an object");
  return {
    jsonrpc: "2.0",
    id,
    result: {
      protocolVersion: PROTOCOL_VERSION,
      viewmodel: value.result.viewmodel,
    },
  };
}

export function parseQualityStandardsResponse(
  value: unknown,
): QualityStandardsResponse {
  return parseQualityResponse(value) as QualityStandardsResponse;
}

export function parseQualityCatalogResponse(
  value: unknown,
): QualityCatalogResponse {
  return parseQualityResponse(value) as QualityCatalogResponse;
}

export function parseQualityCheckersResponse(
  value: unknown,
): QualityCheckersResponse {
  return parseQualityResponse(value) as QualityCheckersResponse;
}

export function parseQualityGraphResponse(
  value: unknown,
): QualityGraphResponse {
  return parseQualityResponse(value) as QualityGraphResponse;
}
