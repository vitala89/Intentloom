import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type MemoryApproval,
  type PersistentMemoryItem,
  validatePersistentMemoryItem,
} from "../packages/protocol/src/index.js";

const validApproval = {
  approvedBy: "owner",
  evidence: "review",
  approvedAt: "2026-12-14T00:00:00.000Z",
} as const satisfies MemoryApproval;

const validItem = {
  schemaVersion: "1",
  id: "memory-1",
  projectId: "project-local",
  classification: "working-context",
  lifecycleState: "proposed",
  trustClass: "user-supplied",
  content: "lifecycle contract fixture",
  provenance: "test",
  retentionState: "active",
  createdAt: "2026-12-14T00:00:00.000Z",
  updatedAt: "2026-12-14T00:00:00.000Z",
  audit: [],
} as const satisfies PersistentMemoryItem;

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

describe("protocol persistent memory item errors (P2.B11 Stage A)", () => {
  it("locks exact errors and rejection precedence for validatePersistentMemoryItem", () => {
    expect(
      thrownProtocolError(() => validatePersistentMemoryItem(null)),
    ).toEqual({
      code: -32602,
      message: "persistent memory item must be an object",
    });
    expect(thrownProtocolError(() => validatePersistentMemoryItem([]))).toEqual(
      {
        code: -32602,
        message: "persistent memory item must be an object",
      },
    );
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported persistent memory item schema version",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, classification: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "classification must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, classification: "nope" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid memory classification",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, lifecycleState: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "lifecycleState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, lifecycleState: "open" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid memory lifecycle state",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "accepted memory requires approval evidence",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          approval: { approvedBy: "owner" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "approval.evidence must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          approval: { ...validApproval, approvedBy: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "approval.approvedBy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          approval: { ...validApproval, approvedAt: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "approval.approvedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, trustClass: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, retentionState: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "retentionState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, content: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "content must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, audit: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "audit must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, audit: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "audit must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({ ...validItem, supersedesId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "supersedesId must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          schemaVersion: "2",
          classification: "nope",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported persistent memory item schema version",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "nope",
          lifecycleState: "open",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid memory classification",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "nope",
          lifecycleState: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "lifecycleState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "nope",
          approval: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid memory classification",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "nope",
          lifecycleState: "accepted",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid memory classification",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
          approval: { approvedBy: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "approval.approvedBy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "accepted memory requires approval evidence",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          lifecycleState: "accepted",
          trustClass: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "accepted memory requires approval evidence",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "classification must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          content: "",
          audit: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "content must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          supersedesId: "",
          audit: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "supersedesId must be a non-empty string",
    });
  });
});
