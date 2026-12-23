import { describe, expect, it } from "vitest";
import {
  DOCTOR_METHOD,
  INSPECT_METHOD,
  PROJECT_TIMELINE_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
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

function timelineDispatch(params: Record<string, unknown>): unknown {
  return {
    jsonrpc: "2.0",
    id: "timeline-1",
    method: PROJECT_TIMELINE_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
      caseId: "release:project",
      limit: 50,
      timeoutMs: 5_000,
      maxOutputBytes: 524_288,
      ...params,
    },
  };
}

describe("protocol daemon-read project dispatcher errors", () => {
  it("locks dispatcher errors for doctor, inspect, and timeline methods", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "1.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: {},
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: "bad",
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: DOCTOR_METHOD,
          params: { protocolVersion: 2, root: "/project" },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: INSPECT_METHOD,
          params: { protocolVersion: PROTOCOL_VERSION, root: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: INSPECT_METHOD,
          params: { protocolVersion: PROTOCOL_VERSION },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(parseDaemonRequest(timelineDispatch({}))).toMatchObject({
      method: PROJECT_TIMELINE_METHOD,
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            limit: undefined,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "limit must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ limit: 0 })),
      ),
    ).toEqual({
      code: -32602,
      message: "limit must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ limit: 501 })),
      ),
    ).toEqual({
      code: -32602,
      message: "limit must be between 1 and 500",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ timeoutMs: 0 })),
      ),
    ).toEqual({
      code: -32602,
      message: "timeoutMs must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ timeoutMs: 1.5 })),
      ),
    ).toEqual({
      code: -32602,
      message: "timeoutMs must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            timeoutMs: undefined,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "timeoutMs must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ timeoutMs: 99 })),
      ),
    ).toEqual({
      code: -32602,
      message: "timeoutMs must be between 100 and 30000",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ maxOutputBytes: 0 })),
      ),
    ).toEqual({
      code: -32602,
      message: "maxOutputBytes must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ maxOutputBytes: 1.5 })),
      ),
    ).toEqual({
      code: -32602,
      message: "maxOutputBytes must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            maxOutputBytes: undefined,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "maxOutputBytes must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineDispatch({ maxOutputBytes: 4095 })),
      ),
    ).toEqual({
      code: -32602,
      message: "maxOutputBytes must be between 4096 and 4194304",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            timeoutMs: 0,
            maxOutputBytes: 0,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "timeoutMs must be a positive integer",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            root: "",
            caseId: "",
            limit: 0,
            timeoutMs: 0,
            maxOutputBytes: 0,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineDispatch({
            caseId: "",
            limit: 0,
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "caseId must be a non-empty string",
    });
    expect(thrownProtocolError(() => parseSerializedRequest("{"))).toEqual({
      code: -32600,
      message: "request is not valid JSON",
    });
  });
});
