import { describe, expect, it } from "vitest";
import {
  MEMORY_EVALUATIONS_LIST_METHOD,
  MEMORY_SEARCH_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  SECURITY_AUDIT_METHOD,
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

const evaluationOutcomes = [
  "passed",
  "failed",
  "improved",
  "regressed",
  "ambiguous",
  "unsupported",
  "unsafe",
] as const;

describe("protocol daemon-read memory and security audit errors", () => {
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
          method: SECURITY_AUDIT_METHOD,
          params: {
            protocolVersion: 1,
            root: "/p",
            projectId: "p1",
          },
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: null,
          method: SECURITY_AUDIT_METHOD,
          params: {
            protocolVersion: 1,
            root: "/p",
            projectId: "p1",
          },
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
          params: { protocolVersion: 1 },
        }),
      ),
    ).toEqual({ code: -32601, message: "unsupported protocol method" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: SECURITY_AUDIT_METHOD,
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SECURITY_AUDIT_METHOD, {
            protocolVersion: 2,
            root: "",
            projectId: "",
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks security audit dispatcher rejection codes and field order", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(SECURITY_AUDIT_METHOD, { projectId: "p1" })),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SECURITY_AUDIT_METHOD, { root: "", projectId: "p1" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SECURITY_AUDIT_METHOD, { root: "/p", projectId: "" }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(SECURITY_AUDIT_METHOD, { root: "/p" })),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(SECURITY_AUDIT_METHOD, { root: "", projectId: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
  });

  it("locks memory search dispatcher rejection codes and field order", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(MEMORY_SEARCH_METHOD, { query: "pattern" })),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_SEARCH_METHOD, { root: "/p", query: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "query must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(MEMORY_SEARCH_METHOD, { root: "/p" })),
      ),
    ).toEqual({ code: -32602, message: "query must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_SEARCH_METHOD, { root: "", query: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
  });

  it("locks memory evaluations list outcome, skill, and root rejection order", () => {
    for (const outcome of evaluationOutcomes) {
      expect(
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, { root: "/p", outcome }),
        ).params.outcome,
      ).toBe(outcome);
    }
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, {
            root: "/p",
            outcome: "nope",
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "invalid evaluation outcome" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, { root: "/p", outcome: 1 }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "outcome must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, {
            root: "",
            outcome: "nope",
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "invalid evaluation outcome" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, {
            protocolVersion: 2,
            root: "",
            outcome: "nope",
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(MEMORY_EVALUATIONS_LIST_METHOD, { root: "" }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      parseDaemonRequest(
        request(MEMORY_EVALUATIONS_LIST_METHOD, {
          root: "/p",
          skillId: "skill-1",
        }),
      ).params.skillId,
    ).toBe("skill-1");
  });
});
