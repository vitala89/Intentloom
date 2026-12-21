import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type TaskCheckpoint,
  validateTaskCheckpoint,
  validateTaskRedirectRequest,
} from "../packages/protocol/src/index.js";

const validCheckpoint = {
  schemaVersion: "1",
  id: "chk-1",
  taskId: "task-101",
  state: "active",
  completedSteps: ["Step 1"],
  unresolvedWork: ["Step 2"],
  createdSnapshotChecksum: "abcdef",
  invalidatedPlans: [],
  createdAt: "2026-07-26T00:00:00.000Z",
  updatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies TaskCheckpoint;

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

describe("protocol task checkpoint errors (P2.B15 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateTaskCheckpoint", () => {
    expect(thrownProtocolError(() => validateTaskCheckpoint(null))).toEqual({
      code: -32602,
      message: "task checkpoint must be an object",
    });
    expect(thrownProtocolError(() => validateTaskCheckpoint([]))).toEqual({
      code: -32602,
      message: "task checkpoint must be an object",
    });
    expect(
      thrownProtocolError(() => validateTaskCheckpoint(undefined)),
    ).toEqual({
      code: -32602,
      message: "task checkpoint must be an object",
    });
    expect(thrownProtocolError(() => validateTaskCheckpoint("x"))).toEqual({
      code: -32602,
      message: "task checkpoint must be an object",
    });
    expect(thrownProtocolError(() => validateTaskCheckpoint({}))).toEqual({
      code: -32602,
      message: "unsupported task checkpoint schema version",
    });
    expect(
      thrownProtocolError(() => validateTaskCheckpoint({ schemaVersion: "2" })),
    ).toEqual({
      code: -32602,
      message: "unsupported task checkpoint schema version",
    });
    expect(
      thrownProtocolError(() => validateTaskCheckpoint({ schemaVersion: 1 })),
    ).toEqual({
      code: -32602,
      message: "unsupported task checkpoint schema version",
    });
    expect(
      thrownProtocolError(() => validateTaskCheckpoint({ schemaVersion: "1" })),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ schemaVersion: "1", state: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ schemaVersion: "1", state: "nope" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid state: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          schemaVersion: "1",
          state: "nope",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid state: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, id: "", taskId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, taskId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "taskId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          completedSteps: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "completedSteps must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          completedSteps: "a",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "completedSteps must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          completedSteps: ["a", 1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "completedSteps must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          unresolvedWork: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unresolvedWork must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          createdSnapshotChecksum: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdSnapshotChecksum must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          invalidatedPlans: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalidatedPlans must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({ ...validCheckpoint, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskCheckpoint({
          ...validCheckpoint,
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
  });

  it("locks exact errors and rejection precedence for validateTaskRedirectRequest", () => {
    expect(
      thrownProtocolError(() => validateTaskRedirectRequest(null)),
    ).toEqual({
      code: -32602,
      message: "task redirect request must be an object",
    });
    expect(thrownProtocolError(() => validateTaskRedirectRequest([]))).toEqual({
      code: -32602,
      message: "task redirect request must be an object",
    });
    expect(
      thrownProtocolError(() => validateTaskRedirectRequest(undefined)),
    ).toEqual({
      code: -32602,
      message: "task redirect request must be an object",
    });
    expect(thrownProtocolError(() => validateTaskRedirectRequest({}))).toEqual({
      code: -32602,
      message: "checkpointId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskRedirectRequest({ newIntent: "go" }),
      ),
    ).toEqual({
      code: -32602,
      message: "checkpointId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskRedirectRequest({ checkpointId: "", newIntent: "go" }),
      ),
    ).toEqual({
      code: -32602,
      message: "checkpointId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskRedirectRequest({ checkpointId: "c1" }),
      ),
    ).toEqual({
      code: -32602,
      message: "newIntent must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskRedirectRequest({ checkpointId: "c1", newIntent: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "newIntent must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateTaskRedirectRequest({
          checkpointId: "",
          newIntent: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "checkpointId must be a non-empty string",
    });
  });
});
