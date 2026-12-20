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

const requiredStringFields = [
  ["projectId", "projectId must be a non-empty string"],
  ["provenance", "provenance must be a non-empty string"],
  ["createdAt", "createdAt must be a non-empty string"],
  ["updatedAt", "updatedAt must be a non-empty string"],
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

describe("protocol persistent memory item required-field errors (P2.B11 Stage A)", () => {
  it("locks exact rejections for projectId, provenance, createdAt, and updatedAt", () => {
    for (const [field, message] of requiredStringFields) {
      expect(
        thrownProtocolError(() =>
          validatePersistentMemoryItem({ ...validItem, [field]: "" }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validatePersistentMemoryItem({ ...validItem, [field]: undefined }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validatePersistentMemoryItem({ ...validItem, [field]: 1 }),
        ),
      ).toEqual({ code: -32602, message });
      expect(
        thrownProtocolError(() =>
          validatePersistentMemoryItem({ ...validItem, [field]: null }),
        ),
      ).toEqual({ code: -32602, message });
    }
  });

  it("locks rejection precedence for the required string fields", () => {
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          classification: "nope",
          projectId: "",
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
          projectId: "",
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
          approval: validApproval,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          id: "",
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          projectId: "",
          content: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          projectId: "",
          provenance: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          content: "",
          provenance: "",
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
          provenance: "",
          retentionState: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          provenance: "",
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          retentionState: "",
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "retentionState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          updatedAt: "",
          supersedesId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validatePersistentMemoryItem({
          ...validItem,
          updatedAt: "",
          audit: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
  });
});
