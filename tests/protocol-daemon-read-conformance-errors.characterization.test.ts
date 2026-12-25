import { describe, expect, it } from "vitest";
import {
  CONFORMANCE_TREND_SUMMARY_METHOD,
  ENGINEERING_CONFORMANCE_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  WORKFLOW_DURATION_SUMMARY_METHOD,
  WORKFLOW_REPETITION_SUMMARY_METHOD,
  WORKFLOW_TRANSITION_INTERVALS_METHOD,
  WORKFLOW_VARIANT_SUMMARY_METHOD,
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

const timeline = {
  caseType: "release" as const,
  caseId: "release:1",
  events: [] as const,
};
const policy = {
  schemaVersion: "1" as const,
  policyId: "policy:release",
  rules: [] as const,
};

describe("protocol daemon-read conformance and workflow-summary errors", () => {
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
          method: ENGINEERING_CONFORMANCE_METHOD,
          params: {
            protocolVersion: 1,
            root: "/p",
            timeline,
            policy,
          },
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: null,
          method: ENGINEERING_CONFORMANCE_METHOD,
          params: {
            protocolVersion: 1,
            root: "/p",
            timeline,
            policy,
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
          method: ENGINEERING_CONFORMANCE_METHOD,
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: ENGINEERING_CONFORMANCE_METHOD,
          params: {
            protocolVersion: 2,
            root: "",
            timeline: {},
            policy: {},
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks engineering conformance dispatcher rejection codes and field order", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, { timeline, policy }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "",
            timeline,
            policy,
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, { root: "/p", policy }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "/p",
            timeline: {},
            policy,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "/p",
            timeline,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported engineering workflow policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "/p",
            timeline,
            policy: { schemaVersion: "2", policyId: "p", rules: [] },
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported engineering workflow policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "",
            timeline: {},
            policy: {},
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(ENGINEERING_CONFORMANCE_METHOD, {
            root: "/p",
            timeline: {},
            policy: {},
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "timeline events must be an array",
    });
  });

  it("locks workflow-summary and trend dispatcher rejection codes", () => {
    for (const method of [
      WORKFLOW_VARIANT_SUMMARY_METHOD,
      WORKFLOW_DURATION_SUMMARY_METHOD,
      WORKFLOW_REPETITION_SUMMARY_METHOD,
      WORKFLOW_TRANSITION_INTERVALS_METHOD,
    ]) {
      expect(
        thrownProtocolError(() => parseDaemonRequest(request(method, {}))),
      ).toEqual({ code: -32602, message: "timelines must be an array" });
      expect(
        thrownProtocolError(() =>
          parseDaemonRequest(request(method, { timelines: {} })),
        ),
      ).toEqual({ code: -32602, message: "timelines must be an array" });
      expect(
        thrownProtocolError(() =>
          parseDaemonRequest(request(method, { timelines: [{}] })),
        ),
      ).toEqual({
        code: -32602,
        message: "timeline events must be an array",
      });
    }
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(request(CONFORMANCE_TREND_SUMMARY_METHOD, {})),
      ),
    ).toEqual({ code: -32602, message: "reports must be an array" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(CONFORMANCE_TREND_SUMMARY_METHOD, { reports: {} }),
        ),
      ),
    ).toEqual({ code: -32602, message: "reports must be an array" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          request(CONFORMANCE_TREND_SUMMARY_METHOD, { reports: [{}] }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
  });
});
