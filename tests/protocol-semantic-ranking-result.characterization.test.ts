import { describe, expect, it } from "vitest";
import {
  type SemanticRankItem,
  type SemanticRankResult,
  validateSemanticRankResult,
} from "../packages/protocol/src/index.js";

const validItem = {
  id: "prop-1",
  type: "proposal",
  score: 0.8,
  relevanceReason: "Matched",
  record: { id: "prop-1" },
} as const satisfies SemanticRankItem;

const validResult = {
  schemaVersion: "1",
  query: "auth jwt",
  items: [validItem],
  rankingLatencyMs: 5,
  provider: "local-tf-idf",
  enabled: true,
} as const satisfies SemanticRankResult;

const validResultSerialized =
  '{"schemaVersion":"1","query":"auth jwt","items":[{"id":"prop-1","type":"proposal","score":0.8,"relevanceReason":"Matched","record":{"id":"prop-1"}}],"rankingLatencyMs":5,"provider":"local-tf-idf","enabled":true}';

describe("protocol semantic ranking result (P2.B15 Stage A)", () => {
  it("locks validateSemanticRankResult through the public API", () => {
    const accepted = validateSemanticRankResult(validResult);
    expect(accepted).toStrictEqual(validResult);
    expect(accepted).not.toBe(validResult);
    expect(accepted.items).not.toBe(validResult.items);
    expect(accepted.items[0]?.record).toBe(validItem.record);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "query",
      "items",
      "rankingLatencyMs",
      "provider",
      "enabled",
    ]);
    expect(JSON.stringify(accepted)).toBe(validResultSerialized);

    expect(
      validateSemanticRankResult({ ...validResult, extra: 1 }),
    ).toStrictEqual(validResult);
    expect(
      validateSemanticRankResult({ ...validResult, items: [] }).items,
    ).toEqual([]);
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, extra: 1 }],
      }).items[0],
    ).toStrictEqual(validItem);

    for (const type of ["skill", "proposal", "summary", "evidence"] as const) {
      expect(
        validateSemanticRankResult({
          ...validResult,
          items: [{ ...validItem, type }],
        }).items[0]?.type,
      ).toBe(type);
    }
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, type: "other" }],
      }).items[0]?.type,
    ).toBe("other");
    expect(
      validateSemanticRankResult({
        ...validResult,
        provider: "cloud",
      }).provider,
    ).toBe("cloud");

    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ id: "a", type: "skill", relevanceReason: "r", record: {} }],
      }).items[0]?.score,
    ).toBe(0);
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, score: "0.8" }],
      }).items[0]?.score,
    ).toBe(0);
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, score: -1 }],
      }).items[0]?.score,
    ).toBe(-1);
    expect(
      Number.isNaN(
        validateSemanticRankResult({
          ...validResult,
          items: [{ ...validItem, score: Number.NaN }],
        }).items[0]?.score,
      ),
    ).toBe(true);
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, score: Number.POSITIVE_INFINITY }],
      }).items[0]?.score,
    ).toBe(Number.POSITIVE_INFINITY);
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, record: [] }],
      }).items[0]?.record,
    ).toEqual({});
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ ...validItem, record: null }],
      }).items[0]?.record,
    ).toEqual({});
    expect(
      validateSemanticRankResult({
        ...validResult,
        items: [{ id: "a", type: "skill", score: 1, relevanceReason: "r" }],
      }).items[0]?.record,
    ).toEqual({});
    expect(
      Number.isNaN(
        validateSemanticRankResult({
          ...validResult,
          rankingLatencyMs: Number.NaN,
        }).rankingLatencyMs,
      ),
    ).toBe(true);
    expect(
      validateSemanticRankResult({
        ...validResult,
        rankingLatencyMs: -1,
      }).rankingLatencyMs,
    ).toBe(-1);
    expect(
      validateSemanticRankResult({
        ...validResult,
        rankingLatencyMs: 1.5,
      }).rankingLatencyMs,
    ).toBe(1.5);
    expect(
      validateSemanticRankResult({
        ...validResult,
        rankingLatencyMs: Number.POSITIVE_INFINITY,
      }).rankingLatencyMs,
    ).toBe(Number.POSITIVE_INFINITY);
  });
});
