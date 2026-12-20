import { describe, expect, it } from "vitest";
import {
  type AgentRoleCapabilities,
  type DelegatedAgentRole,
  type DelegationResult,
  validateDelegationResult,
} from "../packages/protocol/src/index.js";

const delegatedRoles = [
  "context-scout",
  "feature-builder",
  "test-engineer",
  "reviewer",
  "release-analyst",
] as const satisfies readonly DelegatedAgentRole[];

const validCapabilities = {
  readOnly: true,
  allowedPaths: ["src/"],
  allowedTools: ["git"],
  maxBudget: 50,
  allowNetwork: false,
} as const satisfies AgentRoleCapabilities;

const validResult = {
  schemaVersion: "1",
  delegationId: "del-001",
  grantedRole: "context-scout",
  effectiveCapabilities: validCapabilities,
  deniedCapabilities: [],
  createdAt: "2026-07-26T00:00:00.000Z",
} as const satisfies DelegationResult;

const validResultSerialized =
  '{"schemaVersion":"1","delegationId":"del-001","grantedRole":"context-scout","effectiveCapabilities":{"readOnly":true,"allowedPaths":["src/"],"allowedTools":["git"],"maxBudget":50,"allowNetwork":false},"deniedCapabilities":[],"createdAt":"2026-07-26T00:00:00.000Z"}';

describe("protocol delegation result (P2.B13 Stage A)", () => {
  it("locks validateDelegationResult through the public API", () => {
    const accepted = validateDelegationResult(validResult);
    expect(accepted).toStrictEqual(validResult);
    expect(accepted).not.toBe(validResult);
    expect(accepted.effectiveCapabilities.allowedPaths).toBe(
      validCapabilities.allowedPaths,
    );
    expect(accepted.effectiveCapabilities.allowedTools).toBe(
      validCapabilities.allowedTools,
    );
    expect(accepted.deniedCapabilities).toBe(validResult.deniedCapabilities);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "delegationId",
      "grantedRole",
      "effectiveCapabilities",
      "deniedCapabilities",
      "createdAt",
    ]);
    expect(Object.keys(accepted.effectiveCapabilities)).toEqual([
      "readOnly",
      "allowedPaths",
      "allowedTools",
      "maxBudget",
      "allowNetwork",
    ]);
    expect(JSON.stringify(accepted)).toBe(validResultSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validResultSerialized),
    );

    for (const grantedRole of delegatedRoles) {
      expect(
        validateDelegationResult({ ...validResult, grantedRole }).grantedRole,
      ).toBe(grantedRole);
    }

    expect(
      validateDelegationResult({
        ...validResult,
        grantedRole: "unknown-role",
      }).grantedRole,
    ).toBe("unknown-role");
    expect(
      validateDelegationResult({ ...validResult, extra: "drop-me" }),
    ).toStrictEqual(validResult);
    expect(
      validateDelegationResult({
        ...validResult,
        deniedCapabilities: ["readOnly: false"],
      }).deniedCapabilities,
    ).toEqual(["readOnly: false"]);

    expect(
      validateDelegationResult({
        ...validResult,
        effectiveCapabilities: {
          ...validCapabilities,
          readOnly: 1,
          allowNetwork: "yes",
        },
      }).effectiveCapabilities,
    ).toMatchObject({ readOnly: true, allowNetwork: true });
    expect(
      validateDelegationResult({
        ...validResult,
        effectiveCapabilities: {
          allowedPaths: ["src/"],
          allowedTools: ["git"],
        },
      }).effectiveCapabilities,
    ).toStrictEqual({
      readOnly: false,
      allowedPaths: ["src/"],
      allowedTools: ["git"],
      maxBudget: 100,
      allowNetwork: false,
    });
    expect(
      validateDelegationResult({
        ...validResult,
        effectiveCapabilities: { ...validCapabilities, maxBudget: undefined },
      }).effectiveCapabilities.maxBudget,
    ).toBe(100);
    expect(
      validateDelegationResult({
        ...validResult,
        effectiveCapabilities: { ...validCapabilities, maxBudget: 0 },
      }).effectiveCapabilities.maxBudget,
    ).toBe(0);
    expect(
      validateDelegationResult({
        ...validResult,
        effectiveCapabilities: { ...validCapabilities, maxBudget: -1 },
      }).effectiveCapabilities.maxBudget,
    ).toBe(-1);
  });
});
