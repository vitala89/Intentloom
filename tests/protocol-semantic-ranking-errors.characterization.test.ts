import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SemanticRankItem,
  type SemanticRankResult,
  validateSemanticRankResult,
  validateSemanticRankingConfig,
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

const externalApprovalMessage =
  "external provider requires model, network destination, data scope, retention policy, and explicit approval";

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

describe("protocol semantic ranking errors (P2.B15 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateSemanticRankingConfig", () => {
    expect(
      thrownProtocolError(() => validateSemanticRankingConfig(null)),
    ).toEqual({
      code: -32602,
      message: "semantic ranking config must be an object",
    });
    expect(
      thrownProtocolError(() => validateSemanticRankingConfig([])),
    ).toEqual({
      code: -32602,
      message: "semantic ranking config must be an object",
    });
    expect(
      thrownProtocolError(() => validateSemanticRankingConfig({})),
    ).toEqual({
      code: -32602,
      message: "unsupported semantic ranking config schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({ schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported semantic ranking config schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({ schemaVersion: "1" }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: "true",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({ schemaVersion: "1", enabled: 1 }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          provider: "cloud",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({ schemaVersion: "1", enabled: true }),
      ),
    ).toEqual({
      code: -32602,
      message: "provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "cloud",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid provider: cloud",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "cloud",
          model: "m",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid provider: cloud",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
          model: 1,
          networkDestination: "n",
          dataScope: "d",
          retentionPolicy: "r",
          externalProviderApproved: true,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: externalApprovalMessage,
    });
  });

  it("locks exact errors and rejection precedence for validateSemanticRankResult", () => {
    expect(thrownProtocolError(() => validateSemanticRankResult(null))).toEqual(
      {
        code: -32602,
        message: "semantic rank result must be an object",
      },
    );
    expect(thrownProtocolError(() => validateSemanticRankResult([]))).toEqual({
      code: -32602,
      message: "semantic rank result must be an object",
    });
    expect(thrownProtocolError(() => validateSemanticRankResult({}))).toEqual({
      code: -32602,
      message: "unsupported semantic rank result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported semantic rank result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ schemaVersion: "1" }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: "true",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "enabled must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ schemaVersion: "1", enabled: true }),
      ),
    ).toEqual({
      code: -32602,
      message: "rankingLatencyMs must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: "5",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rankingLatencyMs must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: 1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: 1,
          items: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: 1,
          items: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: 1,
          items: [],
          provider: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          schemaVersion: "1",
          enabled: true,
          rankingLatencyMs: 1,
          items: [],
          provider: "local-tf-idf",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "query must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ ...validResult, query: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "query must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ ...validResult, items: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ ...validResult, items: [[]] }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          ...validResult,
          items: [validItem, null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "item at index 1 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({ ...validResult, items: [{}] }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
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
        validateSemanticRankResult({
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
        validateSemanticRankResult({
          ...validResult,
          items: [{ ...validItem, relevanceReason: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].relevanceReason must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankResult({
          ...validResult,
          items: [{ ...validItem, id: "", type: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "items[0].id must be a non-empty string",
    });
  });
});
