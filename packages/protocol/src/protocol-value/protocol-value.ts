import type { RequestId } from "../jsonrpc.js";
import { ProtocolValidationError } from "../protocol-validation-error.js";

export function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function requestId(value: unknown): RequestId {
  if (typeof value === "string" || typeof value === "number") return value;
  throw new ProtocolValidationError(
    -32600,
    "request id must be a string or number",
  );
}

export function stringValue(value: unknown, field: string): string {
  if (typeof value === "string" && value.length > 0) return value;
  throw new ProtocolValidationError(
    -32602,
    `${field} must be a non-empty string`,
  );
}

export function stringArray(value: unknown, field: string): readonly string[] {
  if (Array.isArray(value) && value.every((entry) => typeof entry === "string"))
    return value;
  throw new ProtocolValidationError(
    -32602,
    `${field} must be an array of strings`,
  );
}

export function positiveInteger(value: unknown, field: string): number {
  if (typeof value === "number" && Number.isInteger(value) && value > 0)
    return value;
  throw new ProtocolValidationError(
    -32602,
    `${field} must be a positive integer`,
  );
}

export function nonNegativeIntegerField(
  source: Record<string, unknown>,
  field: string,
): number {
  const result = source[field];
  if (typeof result !== "number" || !Number.isInteger(result) || result < 0)
    throw new ProtocolValidationError(
      -32602,
      `${field} must be a non-negative integer`,
    );
  return result;
}
