import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SessionSummary,
  type TaskSummary,
  validateSessionSummary,
  validateTaskSummary,
} from "../packages/protocol/src/index.js";

const validTask = {
  schemaVersion: "1",
  id: "task-001",
  root: "/project",
  intent: "Implement feature X",
  affectedPaths: ["src/index.ts"],
  validationOutcome: "passed",
  evidenceReferences: ["git:commit:123456"],
  usedSkills: ["skills/refactoring.md"],
  unresolvedWork: [],
  provenance: "agent-session-42",
  trustClass: "verified-evidence",
  retentionState: "active",
  createdAt: "2026-07-25T00:00:00.000Z",
} as const satisfies TaskSummary;

const validSession = {
  schemaVersion: "1",
  id: "session-001",
  root: "/project",
  profile: "typescript",
  activeAdapters: ["cursor", "codex"],
  completedTaskIds: ["task-001"],
  createdAt: "2026-07-25T00:00:00.000Z",
} as const satisfies SessionSummary;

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

describe("protocol task and session summary errors", () => {
  it("locks exact errors and rejection precedence for validateTaskSummary", () => {
    expect(thrownProtocolError(() => validateTaskSummary(null))).toEqual({
      code: -32602,
      message: "task summary must be an object",
    });
    expect(thrownProtocolError(() => validateTaskSummary([]))).toEqual({
      code: -32602,
      message: "task summary must be an object",
    });
    expect(thrownProtocolError(() => validateTaskSummary(undefined))).toEqual({
      code: -32602,
      message: "task summary must be an object",
    });
    expect(thrownProtocolError(() => validateTaskSummary("x"))).toEqual({
      code: -32602,
      message: "task summary must be an object",
    });
    expect(thrownProtocolError(() => validateTaskSummary({}))).toEqual({
      code: -32602,
      message: "unsupported task summary schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ schemaVersion: "2", trustClass: "nope" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported task summary schema version",
    });
    expect(
      thrownProtocolError(() => validateTaskSummary({ schemaVersion: 1 })),
    ).toEqual({
      code: -32602,
      message: "unsupported task summary schema version",
    });
    expect(
      thrownProtocolError(() => validateTaskSummary({ schemaVersion: "1" })),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ schemaVersion: "1", trustClass: "nope" }),
      ),
    ).toEqual({ code: -32602, message: "invalid trustClass" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTask,
          trustClass: "nope",
          retentionState: "nope",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid trustClass" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTask,
          trustClass: undefined,
          retentionState: "nope",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, retentionState: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "retentionState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTask,
          retentionState: "nope",
          validationOutcome: "nope",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid retentionState" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, validationOutcome: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "validationOutcome must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTask,
          validationOutcome: "nope",
          id: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid validationOutcome" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          schemaVersion: "1",
          trustClass: "verified-evidence",
          retentionState: "active",
          validationOutcome: "passed",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() => validateTaskSummary({ ...validTask, id: "" })),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, id: "", root: "" }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, root: "" }),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, intent: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "intent must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, affectedPaths: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "affectedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, affectedPaths: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "affectedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({
          ...validTask,
          evidenceReferences: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidenceReferences must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, usedSkills: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "usedSkills must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, unresolvedWork: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedWork must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, provenance: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskSummary({ ...validTask, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
  });

  it("locks exact errors and rejection precedence for validateSessionSummary", () => {
    expect(thrownProtocolError(() => validateSessionSummary(null))).toEqual({
      code: -32602,
      message: "session summary must be an object",
    });
    expect(thrownProtocolError(() => validateSessionSummary([]))).toEqual({
      code: -32602,
      message: "session summary must be an object",
    });
    expect(
      thrownProtocolError(() => validateSessionSummary(undefined)),
    ).toEqual({
      code: -32602,
      message: "session summary must be an object",
    });
    expect(thrownProtocolError(() => validateSessionSummary("x"))).toEqual({
      code: -32602,
      message: "session summary must be an object",
    });
    expect(thrownProtocolError(() => validateSessionSummary({}))).toEqual({
      code: -32602,
      message: "unsupported session summary schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ schemaVersion: "2", id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported session summary schema version",
    });
    expect(
      thrownProtocolError(() => validateSessionSummary({ schemaVersion: "1" })),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ schemaVersion: "1", id: "", root: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ ...validSession, root: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ ...validSession, profile: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "profile must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({
          ...validSession,
          activeAdapters: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeAdapters must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({
          ...validSession,
          completedTaskIds: [1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "completedTaskIds must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ ...validSession, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
  });
});
