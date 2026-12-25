import { describe, expect, it } from "vitest";
import {
  APPROVED_APPLY_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  SESSION_GET_METHOD,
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

describe("protocol daemon-read session get and approved apply errors", () => {
  it("locks shared dispatcher rejection precedence before method-specific checks", () => {
    expect(thrownProtocolError(() => parseDaemonRequest(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "1.0",
          id: 1,
          method: SESSION_GET_METHOD,
          params: {
            protocolVersion: 1,
            root: "/p",
            sessionId: "s1",
          },
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: null,
          method: APPROVED_APPLY_METHOD,
          params: { protocolVersion: 1, request: {} },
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
          method: SESSION_GET_METHOD,
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: APPROVED_APPLY_METHOD,
          params: { protocolVersion: 2 },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks session get dispatcher rejection codes and field order", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(SESSION_GET_METHOD, { sessionId: "s1" })),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SESSION_GET_METHOD, { root: "", sessionId: "s1" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(SESSION_GET_METHOD, { root: "/p" })),
      ),
    ).toEqual({
      code: -32602,
      message: "sessionId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SESSION_GET_METHOD, { root: "/p", sessionId: "" }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "sessionId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SESSION_GET_METHOD, { root: "", sessionId: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
  });

  it("locks approved apply object checks without validating the nested request", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(APPROVED_APPLY_METHOD, {})),
      ),
    ).toEqual({ code: -32602, message: "request must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(APPROVED_APPLY_METHOD, { request: "x" })),
      ),
    ).toEqual({ code: -32602, message: "request must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(APPROVED_APPLY_METHOD, { request: [] })),
      ),
    ).toEqual({ code: -32602, message: "request must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(APPROVED_APPLY_METHOD, { request: null })),
      ),
    ).toEqual({ code: -32602, message: "request must be an object" });
    expect(
      parseDaemonRequest(
        request(APPROVED_APPLY_METHOD, { request: { bogus: true } }),
      ).params.request,
    ).toEqual({ bogus: true });
  });
});
