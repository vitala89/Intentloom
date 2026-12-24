import { describe, expect, it } from "vitest";
import {
  DAEMON_INFO_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  createDaemonInfoResponse,
  parseDaemonInfoResponse,
} from "../packages/protocol/src/index.js";

function thrownProtocolError(run: () => unknown): {
  code: ProtocolValidationError["code"];
  message: string;
} {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ProtocolValidationError);
  const failure = caught as ProtocolValidationError;
  return { code: failure.code, message: failure.message };
}

const validInfo = createDaemonInfoResponse("info-1", {
  daemonVersion: "0.6.0-dev",
  capabilities: [
    {
      method: DAEMON_INFO_METHOD,
      operation: "daemon.info",
      classification: "read-only",
    },
  ],
  limits: {
    maxMessageBytes: 1024,
    maxResponseBytes: 2048,
    maxConnections: 4,
    requestTimeoutMs: 5000,
  },
  compatibility: {
    status: "compatible",
    clientProtocolVersion: 1,
    daemonProtocolVersion: PROTOCOL_VERSION,
  },
});

describe("protocol daemon-read info combined-invalid precedence", () => {
  it("rejects a non-object limits value before compatibility errors", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: null,
            compatibility: [],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "limits must be an object" });
  });

  it("rejects compatibility shape, status, and versions before numeric limits", () => {
    const invalidLimits = {
      ...validInfo.result.limits,
      maxMessageBytes: 0,
      maxResponseBytes: 1.2,
      maxConnections: -1,
      requestTimeoutMs: "5",
    };
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: invalidLimits,
            compatibility: [],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "compatibility must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: invalidLimits,
            compatibility: { ...validInfo.result.compatibility, status: "" },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "compatibility status must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: invalidLimits,
            compatibility: {
              ...validInfo.result.compatibility,
              status: "unknown",
            },
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid compatibility status" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: invalidLimits,
            compatibility: {
              ...validInfo.result.compatibility,
              clientProtocolVersion: 0,
            },
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid compatibility versions" });
  });

  it("rejects numeric limits in original field order after compatibility", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: {
              ...validInfo.result.limits,
              maxMessageBytes: 0,
              maxResponseBytes: 1.2,
              maxConnections: -1,
              requestTimeoutMs: "5",
            },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "maxMessageBytes must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: {
              ...validInfo.result.limits,
              maxResponseBytes: 1.2,
              maxConnections: -1,
              requestTimeoutMs: "5",
            },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "maxResponseBytes must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: {
              ...validInfo.result.limits,
              maxConnections: -1,
              requestTimeoutMs: "5",
            },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "maxConnections must be a positive integer",
    });
  });
});
