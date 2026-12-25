import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SecurityPolicy,
  type SecurityPolicyEnforcementLevel,
  type SecurityPolicyRule,
  validateSecurityPolicy,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const securityPolicyPath = "packages/protocol/src/security/security-policy.ts";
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
const securityPolicyMetrics = {
  effectiveCodeLines: 168,
  physicalLines: 183,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const securityPolicyEnforcementDefinition = `export type SecurityPolicyEnforcementLevel = "ignore" | "warn" | "fail";`;

const securityPolicyRuleDefinition = `export interface SecurityPolicyRule {
  readonly target: string;
  readonly enforcement: SecurityPolicyEnforcementLevel;
  readonly severityOverride?: SecurityFindingSeverity;
}`;

const securityPolicyDefinition = `export interface SecurityPolicy {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly defaultEnforcement: SecurityPolicyEnforcementLevel;
  readonly rules: readonly SecurityPolicyRule[];
  readonly allowedScanners?: readonly string[];
  readonly updatedAt: string;
}`;

const securityBaselineDefinition = `export interface SecurityBaseline {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly acceptedFindings: readonly SecurityFinding[];
  readonly baselineHash: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}`;

const securityBaselineCheckResultDefinition = `export interface SecurityBaselineCheckResult {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly newFindings: readonly SecurityFinding[];
  readonly resolvedFindings: readonly SecurityFinding[];
  readonly policyViolations: readonly SecurityFinding[];
  readonly exitCode: number;
  readonly checkedAt: string;
}`;

const validateSecurityPolicySignature =
  "export function validateSecurityPolicy(value: unknown): SecurityPolicy {";

const validateSecurityBaselineSignature =
  "export function validateSecurityBaseline(value: unknown): SecurityBaseline {";

const validateSecurityBaselineCheckResultSignature =
  "export function validateSecurityBaselineCheckResult(\n  value: unknown,\n): SecurityBaselineCheckResult {";

const sandboxDefinition = `export type SandboxCapabilityMode = "read-only" | "proposal-only" | "mutating";`;

const enforcementLevels = [
  "ignore",
  "warn",
  "fail",
] as const satisfies readonly SecurityPolicyEnforcementLevel[];

const validRule = {
  target: "critical",
  enforcement: "fail",
} as const satisfies SecurityPolicyRule;

const validPolicy = {
  schemaVersion: "1",
  projectId: "proj-1",
  defaultEnforcement: "warn",
  rules: [validRule],
  updatedAt: "2026-01-01T00:00:00.000Z",
} as const satisfies SecurityPolicy;

const validPolicyWithScanners = {
  ...validPolicy,
  allowedScanners: ["EslintSecurity", "gitleaks"],
} as const satisfies SecurityPolicy;

const validPolicySerializedBytes = Buffer.byteLength(
  JSON.stringify(validPolicy),
);
const validPolicyWithScannersSerializedBytes = Buffer.byteLength(
  JSON.stringify(validPolicyWithScanners),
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

describe("protocol security policy (P2.B9 Stage A)", () => {
  it("locks security policy extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const policySource = readFileSync(securityPolicyPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(policySource, securityPolicyPath),
    ).toMatchObject(securityPolicyMetrics);
    expect(existsSync(securityPolicyPath)).toBe(true);
    expect(policySource).toContain(securityPolicyEnforcementDefinition);
    expect(policySource).toContain(securityPolicyRuleDefinition);
    expect(policySource).toContain(securityPolicyDefinition);
    expect(policySource).toContain(securityBaselineDefinition);
    expect(policySource).toContain(securityBaselineCheckResultDefinition);
    expect(policySource).toContain(validateSecurityPolicySignature);
    expect(policySource).toContain(validateSecurityBaselineSignature);
    expect(policySource).toContain(
      validateSecurityBaselineCheckResultSignature,
    );
    expect(policySource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(policySource).toContain('from "../protocol-validation-error.js"');
    expect(policySource).toContain('from "./security-finding.js"');
    expect(policySource).toMatch(
      /^export type SecurityPolicyEnforcementLevel =/m,
    );
    expect(policySource).toMatch(/^export interface SecurityPolicyRule \{/m);
    expect(policySource).toMatch(/^export interface SecurityPolicy \{/m);
    expect(policySource).toMatch(/^export interface SecurityBaseline \{/m);
    expect(policySource).toMatch(
      /^export interface SecurityBaselineCheckResult \{/m,
    );
    expect(policySource).toMatch(/^export function validateSecurityPolicy\(/m);
    expect(policySource).toMatch(
      /^export function validateSecurityBaseline\(/m,
    );
    expect(policySource).toMatch(
      /^export function validateSecurityBaselineCheckResult\(/m,
    );
    expect(policySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(securityPolicyEnforcementDefinition);
    expect(source).not.toContain(securityPolicyRuleDefinition);
    expect(source).not.toContain(securityPolicyDefinition);
    expect(source).not.toContain(securityBaselineDefinition);
    expect(source).not.toContain(securityBaselineCheckResultDefinition);
    expect(source).not.toContain(validateSecurityPolicySignature);
    expect(source).not.toContain(validateSecurityBaselineSignature);
    expect(source).not.toContain(validateSecurityBaselineCheckResultSignature);
    expect(source).toContain('from "./security/security-policy.js"');
    expect(source).toContain('export * from "./security/security-policy.js"');
    expect(source).toContain('export * from "./security/security-policy.js"');
    expect(source).not.toContain(sandboxDefinition);
    expect(source).not.toMatch(/^export type SandboxCapabilityMode =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./security");
    expect(packageJson.exports).not.toHaveProperty("./security-policy");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateSecurityPolicy).toBe("function");
    expect(typeof protocol.validateSecurityBaseline).toBe("function");
    expect(typeof protocol.validateSecurityBaselineCheckResult).toBe(
      "function",
    );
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

  it("locks validateSecurityPolicy through the public API", () => {
    const accepted = validateSecurityPolicy(validPolicy);
    expect(accepted).toStrictEqual(validPolicy);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "defaultEnforcement",
      "rules",
      "updatedAt",
    ]);
    expect(Object.keys(accepted.rules[0]!)).toEqual(["target", "enforcement"]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validPolicySerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validPolicy));

    for (const level of enforcementLevels) {
      expect(
        validateSecurityPolicy({ ...validPolicy, defaultEnforcement: level })
          .defaultEnforcement,
      ).toBe(level);
      expect(
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "rule", enforcement: level }],
        }).rules[0]?.enforcement,
      ).toBe(level);
    }

    const withOverride = validateSecurityPolicy({
      ...validPolicy,
      rules: [
        {
          target: "critical",
          enforcement: "fail",
          severityOverride: "critical",
        },
      ],
    });
    expect(withOverride.rules[0]).toStrictEqual({
      target: "critical",
      enforcement: "fail",
      severityOverride: "critical",
    });
    expect(Object.keys(withOverride.rules[0]!)).toEqual([
      "target",
      "enforcement",
      "severityOverride",
    ]);
    for (const severity of ["critical", "high", "medium", "low", "info"]) {
      expect(
        validateSecurityPolicy({
          ...validPolicy,
          rules: [
            {
              target: "critical",
              enforcement: "fail",
              severityOverride: severity,
            },
          ],
        }).rules[0]?.severityOverride,
      ).toBe(severity);
    }
    expect(
      validateSecurityPolicy({
        ...validPolicy,
        rules: [
          {
            target: "critical",
            enforcement: "fail",
            severityOverride: "nope",
          },
        ],
      }).rules[0]?.severityOverride,
    ).toBe("nope");
    for (const omitted of ["", 1, null, undefined]) {
      expect(
        validateSecurityPolicy({
          ...validPolicy,
          rules: [
            {
              target: "critical",
              enforcement: "fail",
              severityOverride: omitted,
            },
          ],
        }).rules[0],
      ).toStrictEqual(validRule);
    }

    const withScanners = validateSecurityPolicy(validPolicyWithScanners);
    expect(withScanners).toStrictEqual(validPolicyWithScanners);
    expect(Object.keys(withScanners)).toEqual([
      "schemaVersion",
      "projectId",
      "defaultEnforcement",
      "rules",
      "allowedScanners",
      "updatedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(withScanners))).toBe(
      validPolicyWithScannersSerializedBytes,
    );
    expect(
      validateSecurityPolicy({ ...validPolicy, allowedScanners: [] })
        .allowedScanners,
    ).toEqual([]);
    expect(
      validateSecurityPolicy({ ...validPolicy, allowedScanners: [""] })
        .allowedScanners,
    ).toEqual([""]);
    expect(
      validateSecurityPolicy({ ...validPolicy, allowedScanners: "x" }),
    ).toStrictEqual(validPolicy);

    const extraDropped = validateSecurityPolicy({
      ...validPolicy,
      extra: "drop-me",
      rules: [{ ...validRule, extra: 1 }],
    });
    expect(extraDropped).toStrictEqual(validPolicy);

    for (const rules of [undefined, null, {}, "rules"]) {
      expect(validateSecurityPolicy({ ...validPolicy, rules }).rules).toEqual(
        [],
      );
    }
    expect(validateSecurityPolicy({ ...validPolicy, rules: [] }).rules).toEqual(
      [],
    );

    expect(thrownProtocolError(() => validateSecurityPolicy(null))).toEqual({
      code: -32602,
      message: "security policy must be an object",
    });
    expect(thrownProtocolError(() => validateSecurityPolicy([]))).toEqual({
      code: -32602,
      message: "security policy must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({ ...validPolicy, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({ ...validPolicy, defaultEnforcement: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "defaultEnforcement must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          defaultEnforcement: "block",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security policy default enforcement level",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({ ...validPolicy, rules: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "t", enforcement: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].enforcement must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "t", enforcement: "block" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid enforcement level at rules[0]",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "", enforcement: "fail" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].target must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [validRule, { target: "", enforcement: "fail" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[1].target must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({ ...validPolicy, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          allowedScanners: ["ok", 1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedScanners must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({ ...validPolicy, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          schemaVersion: "2",
          defaultEnforcement: "block",
          rules: [null],
          projectId: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          defaultEnforcement: "block",
          rules: [null],
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security policy default enforcement level",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "", enforcement: "block" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid enforcement level at rules[0]",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          rules: [{ target: "", enforcement: "fail" }],
          allowedScanners: [1],
          projectId: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].target must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          projectId: "",
          allowedScanners: [1],
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityPolicy({
          ...validPolicy,
          allowedScanners: [1],
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedScanners must be an array of strings",
    });
  });
});
