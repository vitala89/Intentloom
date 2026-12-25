import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SecurityAdapterCategory,
  type SecurityAdapterMetadata,
  type SecurityAdapterResult,
  type SecurityFinding,
  validateSecurityAdapterMetadata,
  validateSecurityAdapterResult,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const securityAdapterPath =
  "packages/protocol/src/security/security-adapter.ts";
const protocolRoot = "packages/protocol/src";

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
const securityAdapterMetrics = {
  effectiveCodeLines: 94,
  physicalLines: 103,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const securityAdapterCategoryDefinition = `export type SecurityAdapterCategory =
  | "dependency"
  | "secret"
  | "config"
  | "source"
  | "extension"
  | "mcp"
  | "hook"
  | "agentic";`;

const securityAdapterMetadataDefinition = `export interface SecurityAdapterMetadata {
  readonly schemaVersion: "1";
  readonly name: string;
  readonly category: SecurityAdapterCategory;
  readonly version: string;
  readonly readOnly: boolean;
  readonly networkAccess: boolean;
}`;

const securityAdapterResultDefinition = `export interface SecurityAdapterResult {
  readonly schemaVersion: "1";
  readonly adapter: SecurityAdapterMetadata;
  readonly findings: readonly SecurityFinding[];
  readonly totalCount: number;
  readonly executedAt: string;
}`;

const validateSecurityAdapterMetadataSignature =
  "export function validateSecurityAdapterMetadata(\n  value: unknown,\n): SecurityAdapterMetadata {";

const validateSecurityAdapterResultSignature =
  "export function validateSecurityAdapterResult(\n  value: unknown,\n): SecurityAdapterResult {";

const securityPolicyDefinition = `export type SecurityPolicyEnforcementLevel = "ignore" | "warn" | "fail";`;

const categories = [
  "dependency",
  "secret",
  "config",
  "source",
  "extension",
  "mcp",
  "hook",
  "agentic",
] as const satisfies readonly SecurityAdapterCategory[];

const validFinding = {
  schemaVersion: "1",
  id: "f-1",
  ruleId: "js/xss",
  title: "Cross-site scripting",
  severity: "high",
  state: "open",
  category: "vulnerability",
  description: "Reflected XSS",
  scanner: "EslintSecurity",
  evidence: [{ path: "src/render.js" }],
  trustClass: "verified-evidence",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:01.000Z",
} as const satisfies SecurityFinding;

const validMetadata = {
  schemaVersion: "1",
  name: "built-in:secret-adapter",
  category: "secret",
  version: "1.0.0",
  readOnly: true,
  networkAccess: false,
} as const satisfies SecurityAdapterMetadata;

const validResult = {
  schemaVersion: "1",
  adapter: validMetadata,
  findings: [validFinding],
  totalCount: 1,
  executedAt: "2026-01-01T00:00:02.000Z",
} as const satisfies SecurityAdapterResult;

const validMetadataSerializedBytes = Buffer.byteLength(
  JSON.stringify(validMetadata),
);
const validResultSerializedBytes = Buffer.byteLength(
  JSON.stringify(validResult),
);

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

describe("protocol security adapter (P2.B8 Stage A)", () => {
  it("locks security adapter extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const adapterSource = readFileSync(securityAdapterPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(adapterSource, securityAdapterPath),
    ).toMatchObject(securityAdapterMetrics);
    expect(existsSync(securityAdapterPath)).toBe(true);
    expect(adapterSource).toContain(securityAdapterCategoryDefinition);
    expect(adapterSource).toContain(securityAdapterMetadataDefinition);
    expect(adapterSource).toContain(securityAdapterResultDefinition);
    expect(adapterSource).toContain(validateSecurityAdapterMetadataSignature);
    expect(adapterSource).toContain(validateSecurityAdapterResultSignature);
    expect(adapterSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(adapterSource).toContain('from "../protocol-validation-error.js"');
    expect(adapterSource).toContain('from "./security-finding.js"');
    expect(adapterSource).toMatch(/^export type SecurityAdapterCategory =/m);
    expect(adapterSource).toMatch(
      /^export interface SecurityAdapterMetadata \{/m,
    );
    expect(adapterSource).toMatch(
      /^export interface SecurityAdapterResult \{/m,
    );
    expect(adapterSource).toMatch(
      /^export function validateSecurityAdapterMetadata\(/m,
    );
    expect(adapterSource).toMatch(
      /^export function validateSecurityAdapterResult\(/m,
    );
    expect(adapterSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(securityAdapterCategoryDefinition);
    expect(source).not.toContain(securityAdapterMetadataDefinition);
    expect(source).not.toContain(securityAdapterResultDefinition);
    expect(source).not.toContain(validateSecurityAdapterMetadataSignature);
    expect(source).not.toContain(validateSecurityAdapterResultSignature);
    expect(source).toContain('from "./security/security-adapter.js"');
    expect(source).toContain('export * from "./security/security-adapter.js"');
    expect(source).toContain('export * from "./security/security-adapter.js"');
    expect(source).not.toContain(securityPolicyDefinition);
    expect(source).not.toMatch(
      /^export type SecurityPolicyEnforcementLevel =/m,
    );

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./security");
    expect(packageJson.exports).not.toHaveProperty("./security-adapter");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateSecurityAdapterMetadata).toBe("function");
    expect(typeof protocol.validateSecurityAdapterResult).toBe("function");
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

  it("locks validateSecurityAdapterMetadata through the public API", () => {
    const accepted = validateSecurityAdapterMetadata(validMetadata);
    expect(accepted).toStrictEqual(validMetadata);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "name",
      "category",
      "version",
      "readOnly",
      "networkAccess",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validMetadataSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validMetadata));

    for (const category of categories) {
      expect(
        validateSecurityAdapterMetadata({ ...validMetadata, category })
          .category,
      ).toBe(category);
    }

    expect(
      validateSecurityAdapterMetadata({
        ...validMetadata,
        extra: "drop-me",
        readOnly: true,
        networkAccess: true,
      }),
    ).toStrictEqual({
      ...validMetadata,
      networkAccess: true,
    });
    expect(
      Object.keys(
        validateSecurityAdapterMetadata({
          ...validMetadata,
          extra: "drop-me",
        }),
      ),
    ).toEqual([
      "schemaVersion",
      "name",
      "category",
      "version",
      "readOnly",
      "networkAccess",
    ]);

    const booleanDefaults: readonly unknown[] = [
      undefined,
      false,
      1,
      "true",
      null,
      {},
    ];
    for (const value of booleanDefaults) {
      const defaulted = validateSecurityAdapterMetadata({
        schemaVersion: "1",
        name: validMetadata.name,
        category: validMetadata.category,
        version: validMetadata.version,
        readOnly: value,
        networkAccess: value,
      });
      expect(defaulted.readOnly).toBe(false);
      expect(defaulted.networkAccess).toBe(false);
    }
    expect(
      validateSecurityAdapterMetadata({
        ...validMetadata,
        readOnly: true,
        networkAccess: true,
      }),
    ).toMatchObject({ readOnly: true, networkAccess: true });

    expect(
      thrownProtocolError(() => validateSecurityAdapterMetadata(null)),
    ).toEqual({
      code: -32602,
      message: "security adapter metadata must be an object",
    });
    expect(
      thrownProtocolError(() => validateSecurityAdapterMetadata([])),
    ).toEqual({
      code: -32602,
      message: "security adapter metadata must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security adapter metadata schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({ ...validMetadata, category: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "category must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          category: "other",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security adapter category",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({ ...validMetadata, name: "" }),
      ),
    ).toEqual({ code: -32602, message: "name must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({ ...validMetadata, version: "" }),
      ),
    ).toEqual({ code: -32602, message: "version must be a non-empty string" });

    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          schemaVersion: "9",
          category: "other",
          name: "",
          version: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security adapter metadata schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          category: "",
          name: "",
          version: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "category must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          category: "other",
          name: "",
          version: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security adapter category",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterMetadata({
          ...validMetadata,
          name: "",
          version: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "name must be a non-empty string" });
  });

  it("locks validateSecurityAdapterResult through the public API", () => {
    const accepted = validateSecurityAdapterResult(validResult);
    expect(accepted).toStrictEqual(validResult);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "adapter",
      "findings",
      "totalCount",
      "executedAt",
    ]);
    expect(Object.keys(accepted.adapter)).toEqual([
      "schemaVersion",
      "name",
      "category",
      "version",
      "readOnly",
      "networkAccess",
    ]);
    expect(Object.keys(accepted.findings[0]!)).toEqual([
      "schemaVersion",
      "id",
      "ruleId",
      "title",
      "severity",
      "state",
      "category",
      "description",
      "scanner",
      "evidence",
      "trustClass",
      "createdAt",
      "updatedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validResultSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validResult));

    const emptyFindings = validateSecurityAdapterResult({
      ...validResult,
      findings: [],
      totalCount: 0,
    });
    expect(emptyFindings.findings).toEqual([]);
    expect(emptyFindings.totalCount).toBe(0);

    const extraDropped = validateSecurityAdapterResult({
      ...validResult,
      extra: "drop-me",
    });
    expect(extraDropped).toStrictEqual(validResult);
    expect(Object.keys(extraDropped)).toEqual([
      "schemaVersion",
      "adapter",
      "findings",
      "totalCount",
      "executedAt",
    ]);

    const numericDefaults: ReadonlyArray<[unknown, number]> = [
      [undefined, 0],
      ["1", 0],
      [null, 0],
      [{}, 0],
      [0, 0],
      [2, 2],
      [2.5, 2.5],
      [-1, -1],
    ];
    for (const [value, expected] of numericDefaults) {
      expect(
        validateSecurityAdapterResult({ ...validResult, totalCount: value })
          .totalCount,
      ).toBe(expected);
    }
    expect(
      Number.isNaN(
        validateSecurityAdapterResult({
          ...validResult,
          totalCount: Number.NaN,
        }).totalCount,
      ),
    ).toBe(true);

    const nestedFinding = validateSecurityAdapterResult({
      ...validResult,
      findings: [{ ...validFinding, extra: "drop-me", evidence: null }],
    });
    expect(nestedFinding.findings).toStrictEqual([
      { ...validFinding, evidence: [] },
    ]);

    expect(
      thrownProtocolError(() => validateSecurityAdapterResult(null)),
    ).toEqual({
      code: -32602,
      message: "security adapter result must be an object",
    });
    expect(
      thrownProtocolError(() => validateSecurityAdapterResult([])),
    ).toEqual({
      code: -32602,
      message: "security adapter result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({ ...validResult, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security adapter result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({ ...validResult, findings: null }),
      ),
    ).toEqual({ code: -32602, message: "findings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({ ...validResult, adapter: null }),
      ),
    ).toEqual({
      code: -32602,
      message: "security adapter metadata must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          ...validResult,
          adapter: { ...validMetadata, category: "other" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security adapter category",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          ...validResult,
          findings: [{ ...validFinding, severity: "nope" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          ...validResult,
          findings: [validFinding, { ...validFinding, id: "" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({ ...validResult, executedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "executedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          schemaVersion: "9",
          adapter: null,
          findings: null,
          executedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security adapter result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          schemaVersion: "1",
          adapter: null,
          findings: null,
          executedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "findings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          schemaVersion: "1",
          adapter: { ...validMetadata, category: "other" },
          findings: [{ ...validFinding, severity: "nope" }],
          executedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security adapter category",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          schemaVersion: "1",
          adapter: validMetadata,
          findings: [{ ...validFinding, severity: "nope" }],
          executedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityAdapterResult({
          schemaVersion: "1",
          adapter: validMetadata,
          findings: [validFinding],
          executedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "executedAt must be a non-empty string",
    });
  });
});
