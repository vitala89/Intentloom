import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SemanticRankingConfig,
  type SemanticRankingProvider,
  validateSemanticRankingConfig,
} from "../packages/protocol/src/index.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const rankingPath =
  "packages/protocol/src/semantic-ranking/semantic-ranking.ts";

const barrelMetrics = { effectiveCodeLines: 1267, physicalLines: 1322 };
const rankingMetrics = { effectiveCodeLines: 142, physicalLines: 156 };

const providerDefinition = `export type SemanticRankingProvider =
  "local-tf-idf" | "local-embeddings" | "external-provider";`;

const configDefinition = `export interface SemanticRankingConfig {
  readonly schemaVersion: "1";
  readonly enabled: boolean;
  readonly provider: SemanticRankingProvider;
  readonly model?: string;
  readonly networkDestination?: string;
  readonly maxMemoryMb?: number;
  readonly dataScope?: string;
  readonly retentionPolicy?: string;
  readonly externalProviderApproved?: boolean;
}`;

const itemDefinition = `export interface SemanticRankItem {
  readonly id: string;
  readonly type: "skill" | "proposal" | "summary" | "evidence";
  readonly score: number;
  readonly relevanceReason: string;
  readonly record: Record<string, unknown>;
}`;

const resultDefinition = `export interface SemanticRankResult {
  readonly schemaVersion: "1";
  readonly query: string;
  readonly items: readonly SemanticRankItem[];
  readonly rankingLatencyMs: number;
  readonly provider: SemanticRankingProvider;
  readonly enabled: boolean;
}`;

const validateConfigSignature =
  "export function validateSemanticRankingConfig(\n  value: unknown,\n): SemanticRankingConfig {";
const validateResultSignature =
  "export function validateSemanticRankResult(value: unknown): SemanticRankResult {";

const rankingProviders = [
  "local-tf-idf",
  "local-embeddings",
  "external-provider",
] as const satisfies readonly SemanticRankingProvider[];

const validConfig = {
  schemaVersion: "1",
  enabled: true,
  provider: "local-tf-idf",
} as const satisfies SemanticRankingConfig;

const validConfigSerialized =
  '{"schemaVersion":"1","enabled":true,"provider":"local-tf-idf"}';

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

describe("protocol semantic ranking (P2.B15 Stage A)", () => {
  it("locks semantic ranking extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const rankingSource = readFileSync(rankingPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(rankingSource, rankingPath)).toMatchObject(
      rankingMetrics,
    );
    expect(existsSync(rankingPath)).toBe(true);
    expect(rankingSource).toContain(providerDefinition);
    expect(rankingSource).toContain(configDefinition);
    expect(rankingSource).toContain(itemDefinition);
    expect(rankingSource).toContain(resultDefinition);
    expect(rankingSource).toContain(validateConfigSignature);
    expect(rankingSource).toContain(validateResultSignature);
    expect(rankingSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(rankingSource).toContain('from "../protocol-validation-error.js"');
    expect(rankingSource).toMatch(/^export type SemanticRankingProvider =/m);
    expect(rankingSource).toMatch(
      /^export interface SemanticRankingConfig \{/m,
    );
    expect(rankingSource).toMatch(/^export interface SemanticRankItem \{/m);
    expect(rankingSource).toMatch(/^export interface SemanticRankResult \{/m);
    expect(rankingSource).toMatch(
      /^export function validateSemanticRankingConfig\(/m,
    );
    expect(rankingSource).toMatch(
      /^export function validateSemanticRankResult\(/m,
    );
    expect(rankingSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(providerDefinition);
    expect(source).not.toContain(configDefinition);
    expect(source).not.toContain(itemDefinition);
    expect(source).not.toContain(resultDefinition);
    expect(source).not.toContain(validateConfigSignature);
    expect(source).not.toContain(validateResultSignature);
    expect(source).toContain('from "./semantic-ranking/semantic-ranking.js"');
    expect(source).toContain(
      "export type {\n  SemanticRankItem,\n  SemanticRankResult,\n  SemanticRankingConfig,\n  SemanticRankingProvider,\n};",
    );
    expect(source).toContain(
      "export { validateSemanticRankResult, validateSemanticRankingConfig };",
    );
    expect(source).not.toMatch(/^export type SemanticRankingProvider =/m);
    expect(source).toContain('from "./task-checkpoint/task-checkpoint.js"');

    const protocol = await import("../packages/protocol/src/index.js");
    expect(typeof protocol.validateSemanticRankingConfig).toBe("function");
    expect(typeof protocol.validateSemanticRankResult).toBe("function");
  });

  it("locks validateSemanticRankingConfig through the public API", () => {
    const accepted = validateSemanticRankingConfig(validConfig);
    expect(accepted).toStrictEqual(validConfig);
    expect(accepted).not.toBe(validConfig);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "enabled",
      "provider",
    ]);
    expect(JSON.stringify(accepted)).toBe(validConfigSerialized);

    expect(
      validateSemanticRankingConfig({ ...validConfig, enabled: false }),
    ).toStrictEqual({ ...validConfig, enabled: false });
    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        provider: "local-embeddings",
      }).provider,
    ).toBe("local-embeddings");
    expect(
      validateSemanticRankingConfig({ ...validConfig, extra: 1 }),
    ).toStrictEqual(validConfig);

    for (const provider of rankingProviders) {
      if (provider === "external-provider") continue;
      expect(
        validateSemanticRankingConfig({ ...validConfig, provider }).provider,
      ).toBe(provider);
    }

    const optionals = validateSemanticRankingConfig({
      ...validConfig,
      model: "m",
      networkDestination: "https://x",
      maxMemoryMb: 128,
      dataScope: "proj",
      retentionPolicy: "30d",
      externalProviderApproved: true,
    });
    expect(optionals).toStrictEqual({
      schemaVersion: "1",
      enabled: true,
      provider: "local-tf-idf",
      model: "m",
      networkDestination: "https://x",
      maxMemoryMb: 128,
      dataScope: "proj",
      retentionPolicy: "30d",
      externalProviderApproved: true,
    });
    expect(Object.keys(optionals)).toEqual([
      "schemaVersion",
      "enabled",
      "provider",
      "model",
      "networkDestination",
      "maxMemoryMb",
      "dataScope",
      "retentionPolicy",
      "externalProviderApproved",
    ]);

    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        model: "",
        networkDestination: "",
        dataScope: "",
        retentionPolicy: "",
      }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({ ...validConfig, model: " " }).model,
    ).toBe(" ");
    expect(
      validateSemanticRankingConfig({ ...validConfig, maxMemoryMb: 0 }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({ ...validConfig, maxMemoryMb: -1 }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({ ...validConfig, maxMemoryMb: 1.5 })
        .maxMemoryMb,
    ).toBe(1.5);
    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        maxMemoryMb: Number.NaN,
      }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        maxMemoryMb: Number.POSITIVE_INFINITY,
      }).maxMemoryMb,
    ).toBe(Number.POSITIVE_INFINITY);
    expect(
      validateSemanticRankingConfig({ ...validConfig, maxMemoryMb: "128" }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        externalProviderApproved: false,
      }),
    ).toStrictEqual(validConfig);
    expect(
      validateSemanticRankingConfig({
        ...validConfig,
        externalProviderApproved: 1,
      }),
    ).toStrictEqual(validConfig);

    const approvedExternal = validateSemanticRankingConfig({
      schemaVersion: "1",
      enabled: true,
      provider: "external-provider",
      model: "m",
      networkDestination: "n",
      dataScope: "d",
      retentionPolicy: "r",
      externalProviderApproved: true,
    });
    expect(approvedExternal).toStrictEqual({
      schemaVersion: "1",
      enabled: true,
      provider: "external-provider",
      model: "m",
      networkDestination: "n",
      dataScope: "d",
      retentionPolicy: "r",
      externalProviderApproved: true,
    });
    expect(JSON.stringify(approvedExternal)).toBe(
      '{"schemaVersion":"1","enabled":true,"provider":"external-provider","model":"m","networkDestination":"n","dataScope":"d","retentionPolicy":"r","externalProviderApproved":true}',
    );

    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
          model: "m",
          networkDestination: "n",
          dataScope: "d",
          retentionPolicy: "r",
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
          model: "m",
          networkDestination: "n",
          dataScope: "d",
          retentionPolicy: "r",
          externalProviderApproved: false,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
          model: "m",
          networkDestination: "n",
          dataScope: "d",
          retentionPolicy: "r",
          externalProviderApproved: 1,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });
    expect(
      thrownProtocolError(() =>
        validateSemanticRankingConfig({
          schemaVersion: "1",
          enabled: true,
          provider: "external-provider",
          networkDestination: "n",
          dataScope: "d",
          retentionPolicy: "r",
          externalProviderApproved: true,
        }),
      ),
    ).toEqual({ code: -32602, message: externalApprovalMessage });

    const emptyMetadata = validateSemanticRankingConfig({
      schemaVersion: "1",
      enabled: true,
      provider: "external-provider",
      model: "",
      networkDestination: "",
      dataScope: "",
      retentionPolicy: "",
      externalProviderApproved: true,
    });
    expect(emptyMetadata).toStrictEqual({
      schemaVersion: "1",
      enabled: true,
      provider: "external-provider",
      externalProviderApproved: true,
    });
    expect(emptyMetadata).not.toHaveProperty("model");
    expect(emptyMetadata).not.toHaveProperty("networkDestination");
    expect(emptyMetadata).not.toHaveProperty("dataScope");
    expect(emptyMetadata).not.toHaveProperty("retentionPolicy");
  });
});
