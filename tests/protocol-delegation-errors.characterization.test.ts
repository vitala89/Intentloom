import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentRoleCapabilities,
  type DelegationRequest,
  type DelegationResult,
  type ProfileDefinition,
  validateDelegationRequest,
  validateDelegationResult,
  validateProfileDefinition,
} from "../packages/protocol/src/index.js";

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

const validRequest = {
  schemaVersion: "1",
  profileName: "dev-profile",
  role: "context-scout",
  parentTaskId: "task-501",
} as const satisfies DelegationRequest;

const validResult = {
  schemaVersion: "1",
  delegationId: "del-001",
  grantedRole: "context-scout",
  effectiveCapabilities: validCapabilities,
  deniedCapabilities: [],
  createdAt: "2026-07-26T00:00:00.000Z",
} as const satisfies DelegationResult;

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

describe("protocol delegation errors (P2.B13 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateProfileDefinition", () => {
    expect(thrownProtocolError(() => validateProfileDefinition(null))).toEqual({
      code: -32602,
      message: "profile definition must be an object",
    });
    expect(thrownProtocolError(() => validateProfileDefinition([]))).toEqual({
      code: -32602,
      message: "profile definition must be an object",
    });
    expect(
      thrownProtocolError(() => validateProfileDefinition(undefined)),
    ).toEqual({
      code: -32602,
      message: "profile definition must be an object",
    });
    expect(thrownProtocolError(() => validateProfileDefinition("x"))).toEqual({
      code: -32602,
      message: "profile definition must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported profile definition schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          schemaVersion: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported profile definition schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, activeRoles: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeRoles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, activeRoles: "x" }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeRoles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, activeRoles: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeRoles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, name: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "name must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, name: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "name must be a non-empty string",
    });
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
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: { ...validCapabilities, allowedPaths: null },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: { ...validCapabilities, allowedPaths: [1] },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: {
            ...validCapabilities,
            allowedTools: undefined,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedTools must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({ ...validProfile, createdAt: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          schemaVersion: "2",
          activeRoles: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported profile definition schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          name: "",
          activeRoles: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "activeRoles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          name: "",
          allowedCapabilities: { ...validCapabilities, allowedPaths: null },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "name must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          allowedCapabilities: {
            ...validCapabilities,
            allowedPaths: null,
            allowedTools: null,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateProfileDefinition({
          ...validProfile,
          createdAt: "",
          allowedCapabilities: { ...validCapabilities, allowedTools: null },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedTools must be an array of strings",
    });
  });

  it("locks exact errors and rejection precedence for validateDelegationRequest", () => {
    expect(thrownProtocolError(() => validateDelegationRequest(null))).toEqual({
      code: -32602,
      message: "delegation request must be an object",
    });
    expect(thrownProtocolError(() => validateDelegationRequest([]))).toEqual({
      code: -32602,
      message: "delegation request must be an object",
    });
    expect(
      thrownProtocolError(() => validateDelegationRequest(undefined)),
    ).toEqual({
      code: -32602,
      message: "delegation request must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({
          ...validRequest,
          schemaVersion: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, role: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "role must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, role: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "role must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, role: "unknown-role" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid delegated role: unknown-role",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, role: "Context-Scout" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid delegated role: Context-Scout",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, profileName: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "profileName must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({ ...validRequest, parentTaskId: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "parentTaskId must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({
          ...validRequest,
          schemaVersion: "2",
          role: "unknown-role",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation request schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({
          ...validRequest,
          role: "",
          profileName: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "role must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({
          ...validRequest,
          role: "unknown-role",
          profileName: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid delegated role: unknown-role",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationRequest({
          ...validRequest,
          profileName: "",
          parentTaskId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "profileName must be a non-empty string",
    });
  });

  it("locks exact errors and rejection precedence for validateDelegationResult", () => {
    expect(thrownProtocolError(() => validateDelegationResult(null))).toEqual({
      code: -32602,
      message: "delegation result must be an object",
    });
    expect(thrownProtocolError(() => validateDelegationResult([]))).toEqual({
      code: -32602,
      message: "delegation result must be an object",
    });
    expect(
      thrownProtocolError(() => validateDelegationResult(undefined)),
    ).toEqual({
      code: -32602,
      message: "delegation result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({ ...validResult, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          schemaVersion: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({ ...validResult, delegationId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "delegationId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({ ...validResult, grantedRole: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "grantedRole must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          effectiveCapabilities: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          effectiveCapabilities: {
            ...validCapabilities,
            allowedPaths: null,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          effectiveCapabilities: {
            ...validCapabilities,
            allowedTools: undefined,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedTools must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          deniedCapabilities: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "deniedCapabilities must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({ ...validResult, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          schemaVersion: "2",
          delegationId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported delegation result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          delegationId: "",
          grantedRole: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "delegationId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          grantedRole: "",
          effectiveCapabilities: {
            ...validCapabilities,
            allowedPaths: null,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "grantedRole must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          effectiveCapabilities: {
            ...validCapabilities,
            allowedPaths: null,
            allowedTools: null,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedPaths must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          deniedCapabilities: null,
          effectiveCapabilities: {
            ...validCapabilities,
            allowedTools: null,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "allowedTools must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateDelegationResult({
          ...validResult,
          deniedCapabilities: null,
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "deniedCapabilities must be an array of strings",
    });
  });
});
