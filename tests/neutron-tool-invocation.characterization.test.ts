import { describe, expect, it, vi } from "vitest";
import { validateNeutronToolInvocationRecord } from "../packages/application/src/neutron/tools/neutron-tool-authorization.js";
import { routeNeutronToolInvocation } from "../packages/application/src/neutron/tools/neutron-tool-router.js";
import {
  NEUTRON_READ_ONLY_TOOLS,
  NEUTRON_RUNTIME_SESSION_SCHEMA_URN,
  type NeutronRuntimeSession,
} from "@intentloom/protocol/neutron-runtime";
import type { AgentRoleCapabilities } from "@intentloom/protocol";

const READ_ONLY_CAPS: AgentRoleCapabilities = {
  readOnly: true,
  allowedPaths: [],
  allowedTools: ["inspect"],
  maxBudget: 100,
  allowNetwork: false,
};

const TOOL_NAME_MESSAGE = `invocation.toolName must be one of ${NEUTRON_READ_ONLY_TOOLS.join(", ")}`;

function session(
  overrides: Partial<NeutronRuntimeSession> = {},
): NeutronRuntimeSession {
  return {
    schemaVersion: NEUTRON_RUNTIME_SESSION_SCHEMA_URN,
    sessionId: "session-n4",
    root: "/project",
    projectId: "project-n4",
    state: "inspecting",
    mutationAllowed: false,
    createdAt: "2026-08-16T00:00:00.000Z",
    ...overrides,
  };
}

function invocation(
  overrides: Record<string, unknown> = {},
): Record<string, unknown> {
  return {
    invocationId: "inv-1",
    toolName: "inspect",
    root: "/project",
    sessionId: "session-n4",
    argumentsJson: JSON.stringify({ root: "/project" }),
    timeoutMs: 15_000,
    ...overrides,
  };
}

function parseError(value: unknown): string {
  try {
    validateNeutronToolInvocationRecord(value);
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
  throw new Error("expected invocation parse to reject");
}

async function routeRejected(value: unknown): Promise<{
  readonly executed: boolean;
  readonly dispatched: number;
  readonly errorCode: string | null;
  readonly denialClass: string;
  readonly reason: string;
}> {
  const dispatch = vi.fn();
  const result = await routeNeutronToolInvocation({
    invocation: value,
    session: session(),
    capabilities: READ_ONLY_CAPS,
    dispatch,
  });
  const audit = JSON.parse(result.envelope.result.payloadJson ?? "{}") as {
    denialClass?: string;
    reason?: string;
  };
  return {
    executed: result.operationExecuted,
    dispatched: dispatch.mock.calls.length,
    errorCode: result.envelope.result.errorCode,
    denialClass: audit.denialClass ?? "",
    reason: audit.reason ?? "",
  };
}

describe("Neutron tool invocation parse", () => {
  it("accepts a complete invocation and keeps timeoutMs 0", () => {
    expect(validateNeutronToolInvocationRecord(invocation())).toEqual(
      invocation(),
    );
    expect(
      validateNeutronToolInvocationRecord(invocation({ timeoutMs: 0 })),
    ).toEqual(invocation({ timeoutMs: 0 }));
  });

  it("accepts whitespace-only string fields", () => {
    expect(
      validateNeutronToolInvocationRecord(
        invocation({
          invocationId: " ",
          root: " ",
          sessionId: " ",
          argumentsJson: " ",
        }),
      ),
    ).toEqual(
      invocation({
        invocationId: " ",
        root: " ",
        sessionId: " ",
        argumentsJson: " ",
      }),
    );
  });

  it("rejects a non-object invocation", () => {
    for (const value of [null, undefined, [], "inspect", 1]) {
      expect(parseError(value)).toBe("tool invocation must be an object");
    }
  });

  it("rejects empty string fields and a non-member tool name", () => {
    expect(parseError(invocation({ invocationId: "" }))).toBe(
      "invocation.invocationId must be a non-empty string",
    );
    expect(parseError(invocation({ root: "" }))).toBe(
      "invocation.root must be a non-empty string",
    );
    expect(parseError(invocation({ sessionId: "" }))).toBe(
      "invocation.sessionId must be a non-empty string",
    );
    expect(parseError(invocation({ argumentsJson: "" }))).toBe(
      "invocation.argumentsJson must be a non-empty string",
    );
    expect(parseError(invocation({ toolName: "shell" }))).toBe(
      TOOL_NAME_MESSAGE,
    );
    expect(parseError(invocation({ toolName: 1 }))).toBe(TOOL_NAME_MESSAGE);
  });

  it("rejects a negative timeoutMs", () => {
    expect(parseError(invocation({ timeoutMs: -1 }))).toBe(
      "invocation.timeoutMs must be a non-negative integer",
    );
    expect(parseError(invocation({ timeoutMs: 1.5 }))).toBe(
      "invocation.timeoutMs must be a non-negative integer",
    );
    expect(parseError(invocation({ timeoutMs: "1" }))).toBe(
      "invocation.timeoutMs must be a non-negative integer",
    );
  });

  it("keeps parse rejection precedence", () => {
    expect(parseError(null)).toBe("tool invocation must be an object");
    expect(
      parseError(invocation({ invocationId: "", toolName: "shell" })),
    ).toBe("invocation.invocationId must be a non-empty string");
    expect(parseError(invocation({ toolName: "shell", timeoutMs: -1 }))).toBe(
      TOOL_NAME_MESSAGE,
    );
    expect(parseError(invocation({ root: "", timeoutMs: -1 }))).toBe(
      "invocation.root must be a non-empty string",
    );
    expect(
      parseError({
        invocationId: "inv-1",
        toolName: "inspect",
        root: "/project",
        sessionId: "session-n4",
        argumentsJson: "",
        timeoutMs: -1,
      }),
    ).toBe("invocation.argumentsJson must be a non-empty string");
  });
});

describe("Neutron tool router fail-closed parse", () => {
  it("rejects a malformed invocation without dispatch", async () => {
    const result = await routeRejected({ toolName: "inspect" });
    expect(result.executed).toBe(false);
    expect(result.dispatched).toBe(0);
    expect(result.errorCode).toBe("validation-failed");
    expect(result.denialClass).toBe("malformed-envelope");
    expect(result.reason).toBe(
      "invocation.invocationId must be a non-empty string",
    );
  });

  it("keeps parse failure messages and skips dispatch", async () => {
    const cases: ReadonlyArray<readonly [unknown, string]> = [
      [null, "tool invocation must be an object"],
      [
        invocation({ invocationId: "" }),
        "invocation.invocationId must be a non-empty string",
      ],
      [
        invocation({ timeoutMs: -1 }),
        "invocation.timeoutMs must be a non-negative integer",
      ],
      [invocation({ toolName: "shell" }), TOOL_NAME_MESSAGE],
    ];
    for (const [value, reason] of cases) {
      const result = await routeRejected(value);
      expect(result.executed).toBe(false);
      expect(result.dispatched).toBe(0);
      expect(result.errorCode).toBe("validation-failed");
      expect(result.denialClass).toBe("malformed-envelope");
      expect(result.reason).toBe(reason);
    }
  });

  it("parses timeoutMs 0 and then fails closed before dispatch", async () => {
    const result = await routeRejected(invocation({ timeoutMs: 0 }));
    expect(result.executed).toBe(false);
    expect(result.dispatched).toBe(0);
    expect(result.errorCode).toBe("validation-failed");
    expect(result.denialClass).toBe("invalid-timeout");
    expect(result.reason).toBe("timeoutMs must be positive");
  });
});
