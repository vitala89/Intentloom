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

const requiredStringFields = [
  ["sessionId", "sessionId must be a non-empty string"],
  ["projectId", "projectId must be a non-empty string"],
  ["state", "state must be a non-empty string"],
  ["activeTask", "activeTask must be a non-empty string"],
  ["trustClass", "trustClass must be a non-empty string"],
  ["retentionPolicy", "retentionPolicy must be a non-empty string"],
  ["createdAt", "createdAt must be a non-empty string"],
  ["updatedAt", "updatedAt must be a non-empty string"],
] as const;

const requiredArrayFields = [
  ["unresolvedQuestions", "unresolvedQuestions must be an array of strings"],
  ["decisions", "decisions must be an array of strings"],
  ["outcomes", "outcomes must be an array of strings"],
] as const;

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

describe("protocol agent session item required-field errors (P2.B12 Stage A)", () => {
  it("locks exact rejections for required string fields", () => {
    for (const [field, message] of requiredStringFields) {
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: "" }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: undefined }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: 1 }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: null }),
        ),
      ).toEqual({ code: -32602, message });
    }
  });

  it("locks exact rejections for required string arrays", () => {
    for (const [field, message] of requiredArrayFields) {
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: undefined }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: null }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: "x" }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validateAgentSessionItem({ ...validItem, [field]: [1] }),
        ),
      ).toEqual({ code: -32602, message });
    }
  });

  it("locks rejection precedence for the required fields", () => {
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
          createdAt: "",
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
          trustClass: "",
          createdAt: "",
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
          updatedAt: "",
          unresolvedQuestions: null,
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
          outcomes: null,
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "outcomes must be an array of strings",
    });
  });
});
