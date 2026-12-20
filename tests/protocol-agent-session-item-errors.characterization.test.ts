import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentSessionItem,
  validateAgentSessionItem,
} from "../packages/protocol/src/index.js";

const validItem = {
  schemaVersion: "1",
  sessionId: "sess-1",
  projectId: "project-local",
  state: "active",
  activeTask: "characterize",
  unresolvedQuestions: ["q1"],
  decisions: ["d1"],
  outcomes: ["o1"],
  trustClass: "user-supplied",
  retentionPolicy: "active",
  createdAt: "2026-12-20T00:00:00.000Z",
  updatedAt: "2026-12-20T00:00:00.000Z",
} as const satisfies AgentSessionItem;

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

describe("protocol agent session item errors (P2.B12 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateAgentSessionItem", () => {
    expect(thrownProtocolError(() => validateAgentSessionItem(null))).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(thrownProtocolError(() => validateAgentSessionItem([]))).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(
      thrownProtocolError(() => validateAgentSessionItem(undefined)),
    ).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(thrownProtocolError(() => validateAgentSessionItem("x"))).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session item schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, schemaVersion: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session item schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, state: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, state: "unknown" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid agent session state",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, sessionId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "sessionId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, activeTask: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeTask must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          unresolvedQuestions: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedQuestions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, unresolvedQuestions: "q" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedQuestions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, unresolvedQuestions: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedQuestions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, decisions: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "decisions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, outcomes: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "outcomes must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, trustClass: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, retentionPolicy: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "retentionPolicy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({ ...validItem, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          schemaVersion: "2",
          state: "unknown",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session item schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          state: "unknown",
          sessionId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid agent session state",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          state: "",
          sessionId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          sessionId: "",
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "sessionId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          projectId: "",
          activeTask: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          activeTask: "",
          unresolvedQuestions: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeTask must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          unresolvedQuestions: null,
          decisions: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedQuestions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          decisions: null,
          outcomes: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "decisions must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          outcomes: null,
          trustClass: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "outcomes must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          trustClass: "",
          retentionPolicy: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          retentionPolicy: "",
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "retentionPolicy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionItem({
          ...validItem,
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
  });
});
