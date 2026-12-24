import { describe, expect, it } from "vitest";
import {
  DAEMON_INFO_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  createDaemonInfoRequest,
  createDaemonInfoResponse,
  parseDaemonInfoResponse,
  parseDaemonRequest,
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

describe("protocol daemon-read info errors", () => {
  it("locks daemon info factory and dispatcher rejection codes", () => {
    expect(thrownProtocolError(() => createDaemonInfoRequest(1, 0))).toEqual({
      code: -32602,
      message: "clientProtocolVersion must be a positive integer",
    });
    expect(thrownProtocolError(() => createDaemonInfoRequest(1, 1.5))).toEqual({
      code: -32602,
      message: "clientProtocolVersion must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DAEMON_INFO_METHOD,
          params: { protocolVersion: 1, clientProtocolVersion: 0 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "clientProtocolVersion must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DAEMON_INFO_METHOD,
          params: { protocolVersion: 2, clientProtocolVersion: 0 },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks daemon info response errors and precedence", () => {
    expect(thrownProtocolError(() => parseDaemonInfoResponse(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({ ...validInfo, jsonrpc: "1.0" }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({ ...validInfo, id: null }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({ jsonrpc: "2.0", id: 1 }),
      ),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            protocolVersion: 2,
            capabilities: "x",
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: { ...validInfo.result, daemonVersion: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "daemonVersion must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: { ...validInfo.result, capabilities: {} },
        }),
      ),
    ).toEqual({ code: -32602, message: "capabilities must be an array" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: { ...validInfo.result, capabilities: [null] },
        }),
      ),
    ).toEqual({ code: -32602, message: "capability must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            capabilities: [
              {
                method: DAEMON_INFO_METHOD,
                operation: "daemon.info",
                classification: "",
              },
            ],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "capability classification must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            capabilities: [
              { method: "", operation: "daemon.info", classification: "write" },
            ],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid capability classification",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            capabilities: [
              {
                method: "",
                operation: "daemon.info",
                classification: "read-only",
              },
            ],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "capability method must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            capabilities: [
              {
                method: DAEMON_INFO_METHOD,
                operation: "",
                classification: "read-only",
              },
            ],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "capability operation must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: { ...validInfo.result, limits: null },
        }),
      ),
    ).toEqual({ code: -32602, message: "limits must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: { ...validInfo.result.limits, maxMessageBytes: 0 },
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
              maxMessageBytes: 1,
              maxResponseBytes: 1.2,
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
            limits: { ...validInfo.result.limits, maxConnections: -1 },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "maxConnections must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            limits: { ...validInfo.result.limits, requestTimeoutMs: "5" },
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "requestTimeoutMs must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: { ...validInfo.result, compatibility: [] },
        }),
      ),
    ).toEqual({ code: -32602, message: "compatibility must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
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
            compatibility: {
              ...validInfo.result.compatibility,
              clientProtocolVersion: 0,
            },
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid compatibility versions" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            compatibility: {
              ...validInfo.result.compatibility,
              daemonProtocolVersion: 2,
            },
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid compatibility versions" });
    expect(
      thrownProtocolError(() =>
        parseDaemonInfoResponse({
          ...validInfo,
          result: {
            ...validInfo.result,
            capabilities: "x",
            limits: null,
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "capabilities must be an array" });
  });
});
