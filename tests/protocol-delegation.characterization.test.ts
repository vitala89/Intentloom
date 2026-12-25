import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentRoleCapabilities,
  type DelegatedAgentRole,
  type ProfileDefinition,
  validateProfileDefinition,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const delegationPath = "packages/protocol/src/delegation/delegation-profile.ts";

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
const delegationMetrics = { effectiveCodeLines: 168, physicalLines: 185 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const roleDefinition = `export type DelegatedAgentRole =
  | "context-scout"
  | "feature-builder"
  | "test-engineer"
  | "reviewer"
  | "release-analyst";`;

const capabilitiesDefinition = `export interface AgentRoleCapabilities {
  readonly readOnly: boolean;
  readonly allowedPaths: readonly string[];
  readonly allowedTools: readonly string[];
  readonly maxBudget: number;
  readonly allowNetwork: boolean;
}`;

const profileDefinition = `export interface ProfileDefinition {
  readonly schemaVersion: "1";
  readonly name: string;
  readonly description?: string;
  readonly allowedCapabilities: AgentRoleCapabilities;
  readonly activeRoles: readonly DelegatedAgentRole[];
  readonly createdAt: string;
}`;

const requestDefinition = `export interface DelegationRequest {
  readonly schemaVersion: "1";
  readonly profileName: string;
  readonly role: DelegatedAgentRole;
  readonly requestedCapabilities?: Partial<AgentRoleCapabilities>;
  readonly parentTaskId: string;
}`;

const resultDefinition = `export interface DelegationResult {
  readonly schemaVersion: "1";
  readonly delegationId: string;
  readonly grantedRole: DelegatedAgentRole;
  readonly effectiveCapabilities: AgentRoleCapabilities;
  readonly deniedCapabilities: readonly string[];
  readonly createdAt: string;
}`;

const validateProfileSignature =
  "export function validateProfileDefinition(value: unknown): ProfileDefinition {";
const validateRequestSignature =
  "export function validateDelegationRequest(value: unknown): DelegationRequest {";
const validateResultSignature =
  "export function validateDelegationResult(value: unknown): DelegationResult {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;
const contextRetrievalDefinition = `export type ContextSourceType =`;

const delegatedRoles = [
  "context-scout",
  "feature-builder",
  "test-engineer",
  "reviewer",
  "release-analyst",
] as const satisfies readonly DelegatedAgentRole[];

const validCapabilities = {
  readOnly: false,
  allowedPaths: ["src/"],
  allowedTools: ["git"],
  maxBudget: 50,
  allowNetwork: false,
} as const satisfies AgentRoleCapabilities;

const validProfile = {
  schemaVersion: "1",
  name: "dev-profile",
  description: "workspace profile",
  allowedCapabilities: validCapabilities,
  activeRoles: ["context-scout", "feature-builder", "reviewer"],
  createdAt: "2026-07-26T00:00:00.000Z",
} as const satisfies ProfileDefinition;

const validProfileSerialized =
  '{"schemaVersion":"1","name":"dev-profile","description":"workspace profile","allowedCapabilities":{"readOnly":false,"allowedPaths":["src/"],"allowedTools":["git"],"maxBudget":50,"allowNetwork":false},"activeRoles":["context-scout","feature-builder","reviewer"],"createdAt":"2026-07-26T00:00:00.000Z"}';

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

describe("protocol delegation profile (P2.B13 Stage A)", () => {
  it("locks delegation extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const delegationSource = readFileSync(delegationPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(delegationSource, delegationPath),
    ).toMatchObject(delegationMetrics);
    expect(existsSync(delegationPath)).toBe(true);
    expect(delegationSource).toContain(roleDefinition);
    expect(delegationSource).toContain(capabilitiesDefinition);
    expect(delegationSource).toContain(profileDefinition);
    expect(delegationSource).toContain(requestDefinition);
    expect(delegationSource).toContain(resultDefinition);
    expect(delegationSource).toContain(validateProfileSignature);
    expect(delegationSource).toContain(validateRequestSignature);
    expect(delegationSource).toContain(validateResultSignature);
    expect(delegationSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(delegationSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(delegationSource).toMatch(/^export type DelegatedAgentRole =/m);
    expect(delegationSource).toMatch(
      /^export interface AgentRoleCapabilities \{/m,
    );
    expect(delegationSource).toMatch(/^export interface ProfileDefinition \{/m);
    expect(delegationSource).toMatch(/^export interface DelegationRequest \{/m);
    expect(delegationSource).toMatch(/^export interface DelegationResult \{/m);
    expect(delegationSource).toMatch(
      /^export function validateProfileDefinition\(/m,
    );
    expect(delegationSource).toMatch(
      /^export function validateDelegationRequest\(/m,
    );
    expect(delegationSource).toMatch(
      /^export function validateDelegationResult\(/m,
    );
    expect(delegationSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(roleDefinition);
    expect(source).not.toContain(capabilitiesDefinition);
    expect(source).not.toContain(profileDefinition);
    expect(source).not.toContain(requestDefinition);
    expect(source).not.toContain(resultDefinition);
    expect(source).not.toContain(validateProfileSignature);
    expect(source).not.toContain(validateRequestSignature);
    expect(source).not.toContain(validateResultSignature);
    expect(source).toContain('from "./delegation/delegation-profile.js"');
    expect(source).toContain(
      'export * from "./delegation/delegation-profile.js"',
    );
    expect(source).toContain(
      'export * from "./delegation/delegation-profile.js"',
    );
    expect(source).not.toMatch(/^export type DelegatedAgentRole =/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).not.toContain(contextRetrievalDefinition);
    expect(source).not.toMatch(/^export type ContextSourceType =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./delegation");
    expect(packageJson.exports).not.toHaveProperty("./delegation-profile");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateProfileDefinition).toBe("function");
    expect(typeof protocol.validateDelegationRequest).toBe("function");
    expect(typeof protocol.validateDelegationResult).toBe("function");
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

  it("locks validateProfileDefinition through the public API", () => {
    const accepted = validateProfileDefinition(validProfile);
    expect(accepted).toStrictEqual(validProfile);
    expect(accepted).not.toBe(validProfile);
    expect(accepted.allowedCapabilities.allowedPaths).toBe(
      validCapabilities.allowedPaths,
    );
    expect(accepted.allowedCapabilities.allowedTools).toBe(
      validCapabilities.allowedTools,
    );
    expect(accepted.activeRoles).not.toBe(validProfile.activeRoles);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "name",
      "description",
      "allowedCapabilities",
      "activeRoles",
      "createdAt",
    ]);
    expect(Object.keys(accepted.allowedCapabilities)).toEqual([
      "readOnly",
      "allowedPaths",
      "allowedTools",
      "maxBudget",
      "allowNetwork",
    ]);
    expect(JSON.stringify(accepted)).toBe(validProfileSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validProfileSerialized),
    );

    for (const role of delegatedRoles) {
      expect(
        validateProfileDefinition({ ...validProfile, activeRoles: [role] })
          .activeRoles,
      ).toEqual([role]);
    }

    expect(
      validateProfileDefinition({
        ...validProfile,
        description: undefined,
      }),
    ).toStrictEqual({
      schemaVersion: "1",
      name: "dev-profile",
      allowedCapabilities: validCapabilities,
      activeRoles: ["context-scout", "feature-builder", "reviewer"],
      createdAt: "2026-07-26T00:00:00.000Z",
    });
    expect(
      Object.keys(
        validateProfileDefinition({ ...validProfile, description: undefined }),
      ),
    ).toEqual([
      "schemaVersion",
      "name",
      "allowedCapabilities",
      "activeRoles",
      "createdAt",
    ]);
    expect(
      validateProfileDefinition({ ...validProfile, description: "" }),
    ).not.toHaveProperty("description");
    expect(
      validateProfileDefinition({ ...validProfile, description: " " })
        .description,
    ).toBe(" ");
    expect(
      validateProfileDefinition({ ...validProfile, description: 1 }),
    ).not.toHaveProperty("description");
    expect(
      validateProfileDefinition({ ...validProfile, extra: "drop-me" }),
    ).toStrictEqual(validProfile);

    expect(
      validateProfileDefinition({
        ...validProfile,
        activeRoles: ["context-scout", "unknown-role", "reviewer"],
      }).activeRoles,
    ).toEqual(["context-scout", "reviewer"]);
    expect(
      validateProfileDefinition({
        ...validProfile,
        activeRoles: ["unknown-role"],
      }).activeRoles,
    ).toEqual([]);
    expect(
      validateProfileDefinition({
        ...validProfile,
        activeRoles: ["Context-Scout", "REVIEWER"],
      }).activeRoles,
    ).toEqual([]);
    expect(
      validateProfileDefinition({
        ...validProfile,
        activeRoles: [],
      }).activeRoles,
    ).toEqual([]);
    expect(
      validateProfileDefinition({
        ...validProfile,
        activeRoles: ["reviewer", "context-scout", "reviewer"],
      }).activeRoles,
    ).toEqual(["reviewer", "context-scout", "reviewer"]);

    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, readOnly: 1 },
      }).allowedCapabilities.readOnly,
    ).toBe(true);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, readOnly: 0 },
      }).allowedCapabilities.readOnly,
    ).toBe(false);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, readOnly: "yes" },
      }).allowedCapabilities.readOnly,
    ).toBe(true);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, readOnly: "" },
      }).allowedCapabilities.readOnly,
    ).toBe(false);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, allowNetwork: null },
      }).allowedCapabilities.allowNetwork,
    ).toBe(false);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: {
          allowedPaths: ["src/"],
          allowedTools: ["git"],
        },
      }).allowedCapabilities,
    ).toStrictEqual({
      readOnly: false,
      allowedPaths: ["src/"],
      allowedTools: ["git"],
      maxBudget: 100,
      allowNetwork: false,
    });
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, maxBudget: undefined },
      }).allowedCapabilities.maxBudget,
    ).toBe(100);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, maxBudget: "50" },
      }).allowedCapabilities.maxBudget,
    ).toBe(100);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, maxBudget: 0 },
      }).allowedCapabilities.maxBudget,
    ).toBe(0);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, maxBudget: -1 },
      }).allowedCapabilities.maxBudget,
    ).toBe(-1);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: { ...validCapabilities, maxBudget: 1.5 },
      }).allowedCapabilities.maxBudget,
    ).toBe(1.5);
    expect(
      Number.isNaN(
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: {
            ...validCapabilities,
            maxBudget: Number.NaN,
          },
        }).allowedCapabilities.maxBudget,
      ),
    ).toBe(true);
    expect(
      validateProfileDefinition({
        ...validProfile,
        allowedCapabilities: {
          ...validCapabilities,
          allowedPaths: [],
          allowedTools: [""],
        },
      }).allowedCapabilities,
    ).toMatchObject({ allowedPaths: [], allowedTools: [""] });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
  });
});
