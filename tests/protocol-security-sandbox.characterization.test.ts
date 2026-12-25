import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SandboxCapabilityMode,
  type SandboxCapabilityPolicy,
  type SandboxCommandRule,
  type SandboxPathRule,
  validateSandboxCapabilityPolicy,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const sandboxPath = "packages/protocol/src/security/security-sandbox.ts";
const auditPath = "packages/protocol/src/security/security-continuous-audit.ts";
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
const sandboxMetrics = {
  effectiveCodeLines: 129,
  physicalLines: 142,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const sandboxModeDefinition = `export type SandboxCapabilityMode = "read-only" | "proposal-only" | "mutating";`;

const sandboxPathRuleDefinition = `export interface SandboxPathRule {
  readonly pathPrefix: string;
  readonly allowWrite: boolean;
  readonly allowDelete: boolean;
}`;

const sandboxCommandRuleDefinition = `export interface SandboxCommandRule {
  readonly commandPrefix: string;
  readonly allowArgs?: readonly string[];
}`;

const sandboxPolicyDefinition = `export interface SandboxCapabilityPolicy {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly mode: SandboxCapabilityMode;
  readonly pathRules: readonly SandboxPathRule[];
  readonly commandRules: readonly SandboxCommandRule[];
  readonly allowNetwork: boolean;
  readonly updatedAt: string;
}`;

const sandboxEvaluationDefinition = `export interface SandboxEvaluationResult {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly allowed: boolean;
  readonly violations: readonly string[];
  readonly evaluatedAt: string;
}`;

const validateSandboxPolicySignature =
  "export function validateSandboxCapabilityPolicy(\n  value: unknown,\n): SandboxCapabilityPolicy {";

const validateSandboxEvaluationSignature =
  "export function validateSandboxEvaluationResult(\n  value: unknown,\n): SandboxEvaluationResult {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const modes = [
  "read-only",
  "proposal-only",
  "mutating",
] as const satisfies readonly SandboxCapabilityMode[];

const validPathRule = {
  pathPrefix: "src/",
  allowWrite: true,
  allowDelete: false,
} as const satisfies SandboxPathRule;

const validCommandRule = {
  commandPrefix: "pnpm test",
} as const satisfies SandboxCommandRule;

const validPolicy = {
  schemaVersion: "1",
  projectId: "proj-1",
  mode: "mutating",
  pathRules: [validPathRule],
  commandRules: [validCommandRule],
  allowNetwork: false,
  updatedAt: "2026-01-01T00:00:00.000Z",
} as const satisfies SandboxCapabilityPolicy;

const validPolicyWithArgs = {
  ...validPolicy,
  commandRules: [{ commandPrefix: "git", allowArgs: ["status", "--short"] }],
} as const satisfies SandboxCapabilityPolicy;

const validPolicySerializedBytes = Buffer.byteLength(
  JSON.stringify(validPolicy),
);
const validPolicyWithArgsSerializedBytes = Buffer.byteLength(
  JSON.stringify(validPolicyWithArgs),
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

describe("protocol security sandbox (P2.B10 Stage A)", () => {
  it("locks sandbox extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const sandboxSource = readFileSync(sandboxPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(sandboxSource, sandboxPath)).toMatchObject(
      sandboxMetrics,
    );
    expect(existsSync(sandboxPath)).toBe(true);
    expect(existsSync(auditPath)).toBe(true);
    expect(sandboxSource).toContain(sandboxModeDefinition);
    expect(sandboxSource).toContain(sandboxPathRuleDefinition);
    expect(sandboxSource).toContain(sandboxCommandRuleDefinition);
    expect(sandboxSource).toContain(sandboxPolicyDefinition);
    expect(sandboxSource).toContain(sandboxEvaluationDefinition);
    expect(sandboxSource).toContain(validateSandboxPolicySignature);
    expect(sandboxSource).toContain(validateSandboxEvaluationSignature);
    expect(sandboxSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(sandboxSource).toContain('from "../protocol-validation-error.js"');
    expect(sandboxSource).toMatch(/^export type SandboxCapabilityMode =/m);
    expect(sandboxSource).toMatch(/^export interface SandboxPathRule \{/m);
    expect(sandboxSource).toMatch(/^export interface SandboxCommandRule \{/m);
    expect(sandboxSource).toMatch(
      /^export interface SandboxCapabilityPolicy \{/m,
    );
    expect(sandboxSource).toMatch(
      /^export interface SandboxEvaluationResult \{/m,
    );
    expect(sandboxSource).toMatch(
      /^export function validateSandboxCapabilityPolicy\(/m,
    );
    expect(sandboxSource).toMatch(
      /^export function validateSandboxEvaluationResult\(/m,
    );
    expect(sandboxSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(sandboxModeDefinition);
    expect(source).not.toContain(sandboxPathRuleDefinition);
    expect(source).not.toContain(sandboxCommandRuleDefinition);
    expect(source).not.toContain(sandboxPolicyDefinition);
    expect(source).not.toContain(sandboxEvaluationDefinition);
    expect(source).not.toContain(validateSandboxPolicySignature);
    expect(source).not.toContain(validateSandboxEvaluationSignature);
    expect(source).toContain('from "./security/security-sandbox.js"');
    expect(source).toContain('export * from "./security/security-sandbox.js"');
    expect(source).toContain('export * from "./security/security-sandbox.js"');
    expect(source).not.toMatch(/^export type SandboxCapabilityMode =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./security");
    expect(packageJson.exports).not.toHaveProperty("./security-sandbox");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateSandboxCapabilityPolicy).toBe("function");
    expect(typeof protocol.validateSandboxEvaluationResult).toBe("function");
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

  it("locks validateSandboxCapabilityPolicy through the public API", () => {
    const accepted = validateSandboxCapabilityPolicy(validPolicy);
    expect(accepted).toStrictEqual(validPolicy);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "mode",
      "pathRules",
      "commandRules",
      "allowNetwork",
      "updatedAt",
    ]);
    expect(Object.keys(accepted.pathRules[0]!)).toEqual([
      "pathPrefix",
      "allowWrite",
      "allowDelete",
    ]);
    expect(Object.keys(accepted.commandRules[0]!)).toEqual(["commandPrefix"]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validPolicySerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validPolicy));

    for (const mode of modes) {
      expect(
        validateSandboxCapabilityPolicy({ ...validPolicy, mode }).mode,
      ).toBe(mode);
    }

    const defaultedFlags = validateSandboxCapabilityPolicy({
      ...validPolicy,
      pathRules: [{ pathPrefix: "src/" }],
    });
    expect(defaultedFlags.pathRules[0]).toStrictEqual({
      pathPrefix: "src/",
      allowWrite: false,
      allowDelete: false,
    });
    expect(
      validateSandboxCapabilityPolicy({
        ...validPolicy,
        pathRules: [
          {
            pathPrefix: "src/",
            allowWrite: "true",
            allowDelete: 1,
          },
        ],
      }).pathRules[0],
    ).toStrictEqual({
      pathPrefix: "src/",
      allowWrite: false,
      allowDelete: false,
    });
    expect(
      validateSandboxCapabilityPolicy({
        ...validPolicy,
        pathRules: [
          { pathPrefix: "src/", allowWrite: true, allowDelete: true },
        ],
      }).pathRules[0],
    ).toStrictEqual({
      pathPrefix: "src/",
      allowWrite: true,
      allowDelete: true,
    });

    const withArgs = validateSandboxCapabilityPolicy(validPolicyWithArgs);
    expect(withArgs).toStrictEqual(validPolicyWithArgs);
    expect(Object.keys(withArgs.commandRules[0]!)).toEqual([
      "commandPrefix",
      "allowArgs",
    ]);
    expect(Buffer.byteLength(JSON.stringify(withArgs))).toBe(
      validPolicyWithArgsSerializedBytes,
    );
    expect(
      validateSandboxCapabilityPolicy({
        ...validPolicy,
        commandRules: [{ commandPrefix: "git", allowArgs: [] }],
      }).commandRules[0],
    ).toStrictEqual({ commandPrefix: "git", allowArgs: [] });
    expect(
      validateSandboxCapabilityPolicy({
        ...validPolicy,
        commandRules: [{ commandPrefix: "git", allowArgs: [""] }],
      }).commandRules[0],
    ).toStrictEqual({ commandPrefix: "git", allowArgs: [""] });
    expect(
      validateSandboxCapabilityPolicy({
        ...validPolicy,
        commandRules: [{ commandPrefix: "git", allowArgs: "status" }],
      }).commandRules[0],
    ).toStrictEqual({ commandPrefix: "git" });

    expect(
      validateSandboxCapabilityPolicy({ ...validPolicy, allowNetwork: true })
        .allowNetwork,
    ).toBe(true);
    for (const network of [undefined, false, "true", 1, null]) {
      expect(
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          allowNetwork: network,
        }).allowNetwork,
      ).toBe(false);
    }

    for (const pathRules of [undefined, null, {}, "rules"]) {
      expect(
        validateSandboxCapabilityPolicy({ ...validPolicy, pathRules })
          .pathRules,
      ).toEqual([]);
    }
    for (const commandRules of [undefined, null, {}, "rules"]) {
      expect(
        validateSandboxCapabilityPolicy({ ...validPolicy, commandRules })
          .commandRules,
      ).toEqual([]);
    }

    const extraDropped = validateSandboxCapabilityPolicy({
      ...validPolicy,
      extra: "drop-me",
      pathRules: [{ ...validPathRule, extra: 1 }],
      commandRules: [{ ...validCommandRule, extra: 1 }],
    });
    expect(extraDropped).toStrictEqual(validPolicy);

    expect(
      thrownProtocolError(() => validateSandboxCapabilityPolicy(null)),
    ).toEqual({
      code: -32602,
      message: "sandbox capability policy must be an object",
    });
    expect(
      thrownProtocolError(() => validateSandboxCapabilityPolicy([])),
    ).toEqual({
      code: -32602,
      message: "sandbox capability policy must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sandbox capability policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, mode: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "mode must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, mode: "open" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid sandbox capability policy mode",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, pathRules: [null] }),
      ),
    ).toEqual({
      code: -32602,
      message: "pathRules at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          pathRules: [validPathRule, { pathPrefix: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "pathRules[1].pathPrefix must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          commandRules: [1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "commandRules at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          commandRules: [{ commandPrefix: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "commandRules[0].commandPrefix must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          commandRules: [{ commandPrefix: "git", allowArgs: [1] }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "commandRules[0].allowArgs must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({ ...validPolicy, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          schemaVersion: "2",
          mode: "open",
          pathRules: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sandbox capability policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          mode: "open",
          pathRules: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid sandbox capability policy mode",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          pathRules: [{ pathPrefix: "" }],
          commandRules: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "pathRules[0].pathPrefix must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          commandRules: [{ commandPrefix: "" }],
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "commandRules[0].commandPrefix must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxCapabilityPolicy({
          ...validPolicy,
          projectId: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
  });
});
