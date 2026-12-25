import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type ContextRetrievalRequest,
  type ContextSourceType,
  validateContextRetrievalRequest,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const contextRetrievalPath =
  "packages/protocol/src/context-retrieval/context-retrieval.ts";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const contextRetrievalMetrics = {
  effectiveCodeLines: 124,
  physicalLines: 137,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const sourceTypeDefinition = `export type ContextSourceType =
  "intent" | "adr" | "documentation" | "ownership" | "evidence" | "provisional";`;

const sourceDefinition = `export interface ContextSource {
  readonly id: string;
  readonly type: ContextSourceType;
  readonly path: string;
  readonly summary: string;
  readonly trustClass: TrustClass;
  readonly tokenCount: number;
}`;

const requestDefinition = `export interface ContextRetrievalRequest {
  readonly schemaVersion: "1";
  readonly query?: string;
  readonly sourceTypes?: readonly ContextSourceType[];
  readonly maxTokens?: number;
  readonly maxItems?: number;
}`;

const resultDefinition = `export interface ContextRetrievalResult {
  readonly schemaVersion: "1";
  readonly root: string;
  readonly totalTokens: number;
  readonly items: readonly ContextSource[];
  readonly excludedPathsCount: number;
  readonly retrievedAt: string;
}`;

const validateRequestSignature =
  "export function validateContextRetrievalRequest(\n  value: unknown,\n): ContextRetrievalRequest {";
const validateResultSignature =
  "export function validateContextRetrievalResult(\n  value: unknown,\n): ContextRetrievalResult {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const sourceTypes = [
  "intent",
  "adr",
  "documentation",
  "ownership",
  "evidence",
  "provisional",
] as const satisfies readonly ContextSourceType[];

const validRequest = {
  schemaVersion: "1",
  query: "auth",
  sourceTypes: ["intent", "adr"],
  maxTokens: 2000,
  maxItems: 10,
} as const satisfies ContextRetrievalRequest;

const validRequestSerialized =
  '{"schemaVersion":"1","query":"auth","sourceTypes":["intent","adr"],"maxTokens":2000,"maxItems":10}';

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

describe("protocol context retrieval (P2.B14 Stage A)", () => {
  it("locks context retrieval extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const contextRetrievalSource = readFileSync(contextRetrievalPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(contextRetrievalSource, contextRetrievalPath),
    ).toMatchObject(contextRetrievalMetrics);
    expect(existsSync(contextRetrievalPath)).toBe(true);
    expect(contextRetrievalSource).toContain(sourceTypeDefinition);
    expect(contextRetrievalSource).toContain(sourceDefinition);
    expect(contextRetrievalSource).toContain(requestDefinition);
    expect(contextRetrievalSource).toContain(resultDefinition);
    expect(contextRetrievalSource).toContain(validateRequestSignature);
    expect(contextRetrievalSource).toContain(validateResultSignature);
    expect(contextRetrievalSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(contextRetrievalSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(contextRetrievalSource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(contextRetrievalSource).toMatch(/^export type ContextSourceType =/m);
    expect(contextRetrievalSource).toMatch(
      /^export interface ContextSource \{/m,
    );
    expect(contextRetrievalSource).toMatch(
      /^export interface ContextRetrievalRequest \{/m,
    );
    expect(contextRetrievalSource).toMatch(
      /^export interface ContextRetrievalResult \{/m,
    );
    expect(contextRetrievalSource).toMatch(
      /^export function validateContextRetrievalRequest\(/m,
    );
    expect(contextRetrievalSource).toMatch(
      /^export function validateContextRetrievalResult\(/m,
    );
    expect(contextRetrievalSource).not.toMatch(
      /from ["']\.\.\/index(?:\.js)?["']/,
    );
    expect(source).not.toContain(sourceTypeDefinition);
    expect(source).not.toContain(sourceDefinition);
    expect(source).not.toContain(requestDefinition);
    expect(source).not.toContain(resultDefinition);
    expect(source).not.toContain(validateRequestSignature);
    expect(source).not.toContain(validateResultSignature);
    expect(source).toContain('from "./context-retrieval/context-retrieval.js"');
    expect(source).toContain(
      'export * from "./context-retrieval/context-retrieval.js"',
    );
    expect(source).toContain(
      'export * from "./context-retrieval/context-retrieval.js"',
    );
    expect(source).not.toMatch(/^export type ContextSourceType =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toContain('from "./delegation/delegation-profile.js"');

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./context-retrieval");
    expect(packageJson.exports).not.toHaveProperty("./context-retrieval.ts");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateContextRetrievalRequest).toBe("function");
    expect(typeof protocol.validateContextRetrievalResult).toBe("function");
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks validateContextRetrievalRequest through the public API", () => {
    const accepted = validateContextRetrievalRequest(validRequest);
    expect(accepted).toStrictEqual(validRequest);
    expect(accepted).not.toBe(validRequest);
    expect(accepted.sourceTypes).not.toBe(validRequest.sourceTypes);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "query",
      "sourceTypes",
      "maxTokens",
      "maxItems",
    ]);
    expect(JSON.stringify(accepted)).toBe(validRequestSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validRequestSerialized),
    );

    const minimal = validateContextRetrievalRequest({ schemaVersion: "1" });
    expect(minimal).toStrictEqual({ schemaVersion: "1" });
    expect(Object.keys(minimal)).toEqual(["schemaVersion"]);
    expect(JSON.stringify(minimal)).toBe('{"schemaVersion":"1"}');
    expect(minimal).not.toHaveProperty("query");
    expect(minimal).not.toHaveProperty("sourceTypes");
    expect(minimal).not.toHaveProperty("maxTokens");
    expect(minimal).not.toHaveProperty("maxItems");

    expect(
      validateContextRetrievalRequest({ ...validRequest, extra: "drop-me" }),
    ).toStrictEqual(validRequest);
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", query: "" }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", query: " " }).query,
    ).toBe(" ");
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", query: 1 }),
    ).toStrictEqual({ schemaVersion: "1" });

    for (const sourceType of sourceTypes) {
      expect(
        validateContextRetrievalRequest({
          schemaVersion: "1",
          sourceTypes: [sourceType],
        }).sourceTypes,
      ).toEqual([sourceType]);
    }
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        sourceTypes: ["adr", "intent", "nope", "ADR", ""],
      }).sourceTypes,
    ).toEqual(["adr", "intent"]);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        sourceTypes: ["nope"],
      }).sourceTypes,
    ).toEqual([]);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        sourceTypes: [],
      }).sourceTypes,
    ).toEqual([]);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        sourceTypes: ["intent", "intent"],
      }).sourceTypes,
    ).toEqual(["intent", "intent"]);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        sourceTypes: "intent",
      }),
    ).toStrictEqual({ schemaVersion: "1" });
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
      validateContextRetrievalRequest({ schemaVersion: "1", maxTokens: 0 }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxTokens: -1 }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxTokens: "10" }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        maxTokens: Number.NaN,
      }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxTokens: 1.5 })
        .maxTokens,
    ).toBe(1.5);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        maxTokens: Number.POSITIVE_INFINITY,
      }).maxTokens,
    ).toBe(Number.POSITIVE_INFINITY);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        maxTokens: 1_000_000_000,
      }).maxTokens,
    ).toBe(1_000_000_000);
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxItems: 0 }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxItems: -2 }),
    ).toStrictEqual({ schemaVersion: "1" });
    expect(
      validateContextRetrievalRequest({ schemaVersion: "1", maxItems: 1.5 })
        .maxItems,
    ).toBe(1.5);
    expect(
      validateContextRetrievalRequest({
        schemaVersion: "1",
        maxItems: Number.POSITIVE_INFINITY,
      }).maxItems,
    ).toBe(Number.POSITIVE_INFINITY);
  });
});
