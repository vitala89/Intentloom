import { describe, expect, it } from "vitest";
import {
  type AgentRoleCapabilities,
  type DelegatedAgentRole,
  type DelegationRequest,
  validateDelegationRequest,
} from "../packages/protocol/src/index.js";

const delegatedRoles = [
  "context-scout",
  "feature-builder",
  "test-engineer",
  "reviewer",
  "release-analyst",
] as const satisfies readonly DelegatedAgentRole[];

const validRequest = {
  schemaVersion: "1",
  profileName: "dev-profile",
  role: "context-scout",
  parentTaskId: "task-501",
} as const satisfies DelegationRequest;

const validRequestSerialized =
  '{"schemaVersion":"1","profileName":"dev-profile","role":"context-scout","parentTaskId":"task-501"}';

describe("protocol delegation request (P2.B13 Stage A)", () => {
  it("locks validateDelegationRequest through the public API", () => {
    const accepted = validateDelegationRequest(validRequest);
    expect(accepted).toStrictEqual(validRequest);
    expect(accepted).not.toBe(validRequest);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "profileName",
      "role",
      "parentTaskId",
    ]);
    expect(JSON.stringify(accepted)).toBe(validRequestSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validRequestSerialized),
    );

    for (const role of delegatedRoles) {
      expect(validateDelegationRequest({ ...validRequest, role }).role).toBe(
        role,
      );
    }

    expect(
      validateDelegationRequest({ ...validRequest, extra: "drop-me" }),
    ).toStrictEqual(validRequest);
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: undefined,
      }),
    ).toStrictEqual(validRequest);
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: null,
      }),
    ).toStrictEqual(validRequest);
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: [],
      }),
    ).toStrictEqual(validRequest);

    const emptyCaps = validateDelegationRequest({
      ...validRequest,
      requestedCapabilities: {},
    });
    expect(emptyCaps).toStrictEqual({
      ...validRequest,
      requestedCapabilities: {},
    });
    expect(Object.keys(emptyCaps)).toEqual([
      "schemaVersion",
      "profileName",
      "role",
      "requestedCapabilities",
      "parentTaskId",
    ]);

    const withCaps = validateDelegationRequest({
      ...validRequest,
      requestedCapabilities: {
        readOnly: true,
        allowNetwork: false,
        maxBudget: 10,
        allowedPaths: ["docs/"],
        allowedTools: ["pnpm"],
      },
    });
    expect(withCaps.requestedCapabilities).toStrictEqual({
      readOnly: true,
      allowNetwork: false,
      maxBudget: 10,
    });
    expect(Object.keys(withCaps.requestedCapabilities ?? {})).toEqual([
      "readOnly",
      "allowNetwork",
      "maxBudget",
    ]);
    expect(JSON.stringify(withCaps)).toBe(
      '{"schemaVersion":"1","profileName":"dev-profile","role":"context-scout","requestedCapabilities":{"readOnly":true,"allowNetwork":false,"maxBudget":10},"parentTaskId":"task-501"}',
    );

    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: {
          readOnly: false,
          allowNetwork: true,
        },
      }).requestedCapabilities,
    ).toStrictEqual({ readOnly: false, allowNetwork: true });
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: {
          readOnly: 1,
          allowNetwork: "yes",
          maxBudget: "10",
        },
      }).requestedCapabilities,
    ).toStrictEqual({});
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: { allowedPaths: ["src/"] },
      }).requestedCapabilities,
    ).toStrictEqual({});
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: { maxBudget: 0 },
      }).requestedCapabilities,
    ).toStrictEqual({ maxBudget: 0 });
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: { maxBudget: -1 },
      }).requestedCapabilities,
    ).toStrictEqual({ maxBudget: -1 });
    expect(
      validateDelegationRequest({
        ...validRequest,
        requestedCapabilities: { maxBudget: 1.5 },
      }).requestedCapabilities,
    ).toStrictEqual({ maxBudget: 1.5 });
    expect(
      Number.isNaN(
        validateDelegationRequest({
          ...validRequest,
          requestedCapabilities: { maxBudget: Number.NaN },
        }).requestedCapabilities?.maxBudget,
      ),
    ).toBe(true);

    const requested = {
      readOnly: true,
    } as Partial<AgentRoleCapabilities>;
    const identity = validateDelegationRequest({
      ...validRequest,
      requestedCapabilities: requested,
    });
    expect(identity.requestedCapabilities).not.toBe(requested);
    expect(identity.requestedCapabilities).toStrictEqual({ readOnly: true });
  });
});
