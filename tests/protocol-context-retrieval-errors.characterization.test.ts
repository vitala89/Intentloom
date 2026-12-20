import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type ContextRetrievalResult,
  type ContextSource,
  validateContextRetrievalRequest,
  validateContextRetrievalResult,
} from "../packages/protocol/src/index.js";

const validItem = {
  id: "ctx-1",
  type: "intent",
  path: "docs/specs/spec.md",
  summary: "Core spec",
  trustClass: "canonical-policy",
  tokenCount: 12,
} as const satisfies ContextSource;

const validResult = {
  schemaVersion: "1",
  root: "/workspace/project",
  totalTokens: 12,
  items: [validItem],
  excludedPathsCount: 3,
  retrievedAt: "2026-12-21T00:00:00.000Z",
} as const satisfies ContextRetrievalResult;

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

describe("protocol context retrieval errors (P2.B14 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateContextRetrievalRequest", () => {
    expect(
      thrownProtocolError(() => validateContextRetrievalRequest(null)),
    ).toEqual({
      code: -32602,
      message: "context retrieval request must be an object",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalRequest([])),
    ).toEqual({
      code: -32602,
      message: "context retrieval request must be an object",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalRequest(undefined)),
    ).toEqual({
      code: -32602,
      message: "context retrieval request must be an object",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalRequest("x")),
    ).toEqual({
      code: -32602,
      message: "context retrieval request must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({ schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval request schema version",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalRequest({})),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({ schemaVersion: 1 }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({
          schemaVersion: "2",
          sourceTypes: [1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({
          schemaVersion: "1",
          sourceTypes: ["intent", 1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTypes must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({
          schemaVersion: "1",
          sourceTypes: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTypes must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalRequest({
          schemaVersion: "1",
          sourceTypes: [1],
          query: "",
          maxTokens: 0,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "sourceTypes must be an array of strings",
    });
  });

  it("locks exact errors and rejection precedence for validateContextRetrievalResult", () => {
    expect(
      thrownProtocolError(() => validateContextRetrievalResult(null)),
    ).toEqual({
      code: -32602,
      message: "context retrieval result must be an object",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalResult([])),
    ).toEqual({
      code: -32602,
      message: "context retrieval result must be an object",
    });
    expect(
      thrownProtocolError(() => validateContextRetrievalResult(undefined)),
    ).toEqual({
      code: -32602,
      message: "context retrieval result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          schemaVersion: "2",
          totalTokens: "x",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported context retrieval result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, totalTokens: "12" }),
      ),
    ).toEqual({
      code: -32602,
      message: "totalTokens must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          totalTokens: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "totalTokens must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          totalTokens: "x",
          excludedPathsCount: "y",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "totalTokens must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          excludedPathsCount: "3",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "excludedPathsCount must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          excludedPathsCount: "y",
          items: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "excludedPathsCount must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, items: {} }),
      ),
    ).toEqual({
      code: -32602,
      message: "items must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: {},
          root: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, root: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          root: "",
          items: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          totalTokens: "x",
          root: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "totalTokens must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, items: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, items: [[]] }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [validItem, "x"],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 1 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [null],
          retrievedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, id: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [
            { ...validItem, id: "" },
            { ...validItem, type: "" },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [validItem, { ...validItem, id: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[1].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, id: "", type: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, type: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].type must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, type: "", path: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].type must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, path: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].path must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, path: "", summary: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].path must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, summary: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].summary must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, summary: "", trustClass: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].summary must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, trustClass: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, trustClass: "" }],
          retrievedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({ ...validResult, retrievedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "retrievedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContextRetrievalResult({
          ...validResult,
          root: "",
          retrievedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "root must be a non-empty string",
    });
  });
});
