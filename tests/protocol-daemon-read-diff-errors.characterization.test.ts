import { describe, expect, it } from "vitest";
import {
  PROJECT_DIFF_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  createProjectDiffResponse,
  parseDaemonRequest,
  parseProjectDiffResponse,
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

const validDiff = createProjectDiffResponse("diff-1", {
  operationVersion: 1,
  root: "/canonical/project",
  changes: [
    {
      path: ".aif/config.yaml",
      kind: "create",
      reason: "configuration is missing",
      content: "profile: generic\n",
    },
  ],
  diagnostics: [],
});

describe("protocol daemon-read project diff errors", () => {
  it("locks project diff dispatcher rejection codes", () => {
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: PROJECT_DIFF_METHOD,
          params: { protocolVersion: 1, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: PROJECT_DIFF_METHOD,
          params: { protocolVersion: 1, root: "/project", profile: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "profile must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: PROJECT_DIFF_METHOD,
          params: { protocolVersion: 1, root: "/project", adapters: "codex" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "adapters must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: 1,
          method: PROJECT_DIFF_METHOD,
          params: { protocolVersion: 2, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported protocol version" });
  });

  it("locks project diff response errors and precedence", () => {
    expect(thrownProtocolError(() => parseProjectDiffResponse(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({ ...validDiff, jsonrpc: "1.0" }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({ ...validDiff, id: false }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({ jsonrpc: "2.0", id: 1 }),
      ),
    ).toEqual({ code: -32600, message: "result must be an object" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            protocolVersion: 2,
            operationVersion: 2,
            changes: "x",
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported project diff version" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: { ...validDiff.result, operationVersion: 2 },
        }),
      ),
    ).toEqual({ code: -32602, message: "unsupported project diff version" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: { ...validDiff.result, changes: {} },
        }),
      ),
    ).toEqual({ code: -32602, message: "changes must be an array" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: { ...validDiff.result, changes: [null] },
        }),
      ),
    ).toEqual({ code: -32602, message: "change must be an object" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "a", kind: "", reason: "r" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "change kind must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "a", kind: "rename", reason: "r" }],
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid change kind" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "a", kind: "update", reason: "r", content: 1 }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "change content must be a string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "", kind: "update", reason: "r" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "change path must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "a", kind: "update", reason: "" }],
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "change reason must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: { ...validDiff.result, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: { ...validDiff.result, diagnostics: [1] },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "diagnostics must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            protocolVersion: 1,
            operationVersion: 1,
            changes: "x",
            root: "",
          },
        }),
      ),
    ).toEqual({ code: -32602, message: "changes must be an array" });
    for (const kind of [
      "create",
      "update",
      "conflict",
      "modified",
      "missing",
      "stale",
      "security-error",
    ] as const) {
      expect(
        parseProjectDiffResponse({
          ...validDiff,
          result: {
            ...validDiff.result,
            changes: [{ path: "a", kind, reason: "r" }],
          },
        }).result.changes[0]?.kind,
      ).toBe(kind);
    }
  });
});
