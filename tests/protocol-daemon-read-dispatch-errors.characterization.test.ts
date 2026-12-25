import { describe, expect, it } from "vitest";
import {
  DAEMON_INFO_METHOD,
  DOCTOR_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  QUALITY_STANDARDS_METHOD,
  SPECIALIZED_PACKS_CHECKS_METHOD,
  parseDaemonRequest,
  parseSerializedRequest,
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

function request(
  method: string,
  params: Record<string, unknown>,
  extras: Record<string, unknown> = {},
) {
  return {
    jsonrpc: "2.0",
    id: 1,
    method,
    params: { protocolVersion: PROTOCOL_VERSION, ...params },
    ...extras,
  };
}

describe("protocol daemon-read dispatcher errors", () => {
  it("locks envelope rejection codes and precedence before method arms", () => {
    expect(thrownProtocolError(() => parseDaemonRequest(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(thrownProtocolError(() => parseDaemonRequest("x"))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "1.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: { protocolVersion: 1 },
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: null,
          method: "intentloom.unknown.v1",
          params: { protocolVersion: 1 },
        }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: "intentloom.unknown.v1",
        }),
      ),
    ).toEqual({ code: -32601, message: "unsupported protocol method" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: 12,
          params: { protocolVersion: 1 },
        }),
      ),
    ).toEqual({ code: -32601, message: "unsupported protocol method" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DOCTOR_METHOD,
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: { protocolVersion: 2, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks serialized JSON rejection before dispatcher parsing", () => {
    expect(thrownProtocolError(() => parseSerializedRequest("{"))).toEqual({
      code: -32600,
      message: "request is not valid JSON",
    });
    expect(thrownProtocolError(() => parseSerializedRequest("null"))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
  });

  it("locks daemon-info, quality, and workspace fallback dispatcher errors", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(DAEMON_INFO_METHOD, { clientProtocolVersion: 0 }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "clientProtocolVersion must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(DAEMON_INFO_METHOD, { clientProtocolVersion: 1.5 }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "clientProtocolVersion must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(QUALITY_STANDARDS_METHOD, {})),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SPECIALIZED_PACKS_CHECKS_METHOD, { root: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: SPECIALIZED_PACKS_CHECKS_METHOD,
          params: { protocolVersion: 2, root: "/project" },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });
});
