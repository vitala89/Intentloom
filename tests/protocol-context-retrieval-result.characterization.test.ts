import { describe, expect, it } from "vitest";
import {
  type ContextRetrievalResult,
  type ContextSource,
  type ContextSourceType,
  type TrustClass,
  validateContextRetrievalResult,
} from "../packages/protocol/src/index.js";

const sourceTypes = [
  "intent",
  "adr",
  "documentation",
  "ownership",
  "evidence",
  "provisional",
] as const satisfies readonly ContextSourceType[];

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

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

const validResultSerialized =
  '{"schemaVersion":"1","root":"/workspace/project","totalTokens":12,"items":[{"id":"ctx-1","type":"intent","path":"docs/specs/spec.md","summary":"Core spec","trustClass":"canonical-policy","tokenCount":12}],"excludedPathsCount":3,"retrievedAt":"2026-12-21T00:00:00.000Z"}';

describe("protocol context retrieval result (P2.B14 Stage A)", () => {
  it("locks validateContextRetrievalResult through the public API", () => {
    const accepted = validateContextRetrievalResult(validResult);
    expect(accepted).toStrictEqual(validResult);
    expect(accepted).not.toBe(validResult);
    expect(accepted.items).not.toBe(validResult.items);
    expect(accepted.items[0]).not.toBe(validItem);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "root",
      "totalTokens",
      "items",
      "excludedPathsCount",
      "retrievedAt",
    ]);
    expect(Object.keys(accepted.items[0]!)).toEqual([
      "id",
      "type",
      "path",
      "summary",
      "trustClass",
      "tokenCount",
    ]);
    expect(JSON.stringify(accepted)).toBe(validResultSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validResultSerialized),
    );

    for (const type of sourceTypes) {
      expect(
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, type }],
        }).items[0]?.type,
      ).toBe(type);
    }
    for (const trustClass of trustClasses) {
      expect(
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, trustClass }],
        }).items[0]?.trustClass,
      ).toBe(trustClass);
    }

    expect(
      validateContextRetrievalResult({
        ...validResult,
        extra: "drop-me",
        items: [{ ...validItem, extra: 1 }],
      }),
    ).toStrictEqual(validResult);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, type: "unknown-kind" }],
      }).items[0]?.type,
    ).toBe("unknown-kind");
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, trustClass: "not-a-class" }],
      }).items[0]?.trustClass,
    ).toBe("not-a-class");
    expect(
      validateContextRetrievalResult({ ...validResult, items: [] }).items,
    ).toEqual([]);

    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, tokenCount: undefined }],
      }).items[0]?.tokenCount,
    ).toBe(0);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, tokenCount: "12" }],
      }).items[0]?.tokenCount,
    ).toBe(0);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, tokenCount: 0 }],
      }).items[0]?.tokenCount,
    ).toBe(0);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, tokenCount: -1 }],
      }).items[0]?.tokenCount,
    ).toBe(-1);
    expect(
      Number.isNaN(
        validateContextRetrievalResult({
          ...validResult,
          items: [{ ...validItem, tokenCount: Number.NaN }],
        }).items[0]?.tokenCount,
      ),
    ).toBe(true);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        items: [{ ...validItem, tokenCount: Number.POSITIVE_INFINITY }],
      }).items[0]?.tokenCount,
    ).toBe(Number.POSITIVE_INFINITY);

    expect(
      validateContextRetrievalResult({ ...validResult, totalTokens: 0 })
        .totalTokens,
    ).toBe(0);
    expect(
      validateContextRetrievalResult({ ...validResult, totalTokens: -1 })
        .totalTokens,
    ).toBe(-1);
    expect(
      Number.isNaN(
        validateContextRetrievalResult({
          ...validResult,
          totalTokens: Number.NaN,
        }).totalTokens,
      ),
    ).toBe(true);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        excludedPathsCount: 0,
      }).excludedPathsCount,
    ).toBe(0);
    expect(
      validateContextRetrievalResult({
        ...validResult,
        excludedPathsCount: -1,
      }).excludedPathsCount,
    ).toBe(-1);
    expect(
      Number.isNaN(
        validateContextRetrievalResult({
          ...validResult,
          excludedPathsCount: Number.NaN,
        }).excludedPathsCount,
      ),
    ).toBe(true);
  });
});
