import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AgentSessionExportResult,
  type AgentSessionItem,
  validateAgentSessionExportResult,
} from "../packages/protocol/src/index.js";

const indexPath = "packages/protocol/src/index.ts";
const sessionPath = "packages/protocol/src/agent-session/agent-session-item.ts";

const exportDefinition = `export interface AgentSessionExportResult {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly exportedAt: string;
  readonly session: AgentSessionItem;
}`;

const validateExportSignature =
  "export function validateAgentSessionExportResult(\n  value: unknown,\n): AgentSessionExportResult {";

const validItem = {
  schemaVersion: "1",
  sessionId: "sess-1",
  projectId: "project-local",
  state: "active",
  activeTask: "characterize",
  unresolvedQuestions: ["q1"],
  decisions: ["d1"],
  outcomes: ["o1"],
  trustClass: "user-supplied",
  retentionPolicy: "active",
  createdAt: "2026-12-20T00:00:00.000Z",
  updatedAt: "2026-12-20T00:00:00.000Z",
} as const satisfies AgentSessionItem;

const validExport = {
  schemaVersion: "1",
  projectId: "project-local",
  exportedAt: "2026-12-20T00:00:00.000Z",
  session: validItem,
} as const satisfies AgentSessionExportResult;

const validExportSerializedBytes = Buffer.byteLength(
  JSON.stringify(validExport),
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

describe("protocol agent session export (P2.B12 Stage A)", () => {
  it("locks export declarations on the extracted module", () => {
    const source = readFileSync(indexPath, "utf8");
    const sessionSource = readFileSync(sessionPath, "utf8");
    expect(sessionSource).toContain(exportDefinition);
    expect(sessionSource).toContain(validateExportSignature);
    expect(sessionSource).toMatch(
      /^export interface AgentSessionExportResult \{/m,
    );
    expect(sessionSource).toMatch(
      /^export function validateAgentSessionExportResult\(/m,
    );
    expect(sessionSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(exportDefinition);
    expect(source).not.toContain(validateExportSignature);
    expect(source).not.toMatch(
      /^export interface AgentSessionExportResult \{/m,
    );
  });

  it("locks validateAgentSessionExportResult through the public API", () => {
    const accepted = validateAgentSessionExportResult(validExport);
    expect(accepted).toStrictEqual(validExport);
    expect(accepted).not.toBe(validExport);
    expect(accepted.session).not.toBe(validItem);
    expect(accepted.session.unresolvedQuestions).toBe(
      validItem.unresolvedQuestions,
    );
    expect(accepted.session.decisions).toBe(validItem.decisions);
    expect(accepted.session.outcomes).toBe(validItem.outcomes);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "exportedAt",
      "session",
    ]);
    expect(Object.keys(accepted.session)).toEqual([
      "schemaVersion",
      "sessionId",
      "projectId",
      "state",
      "activeTask",
      "unresolvedQuestions",
      "decisions",
      "outcomes",
      "trustClass",
      "retentionPolicy",
      "createdAt",
      "updatedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validExportSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validExport));
    expect(
      validateAgentSessionExportResult({ ...validExport, extra: 1 }),
    ).toStrictEqual(validExport);

    const nested = validateAgentSessionExportResult({
      ...validExport,
      session: {
        ...validItem,
        closedAt: "2026-12-20T01:00:00.000Z",
        metadata: { exported: true },
        extra: "drop-me",
      },
    });
    expect(nested.session.closedAt).toBe("2026-12-20T01:00:00.000Z");
    expect(nested.session.metadata).toEqual({ exported: true });
    expect(Object.keys(nested.session)).toEqual([
      "schemaVersion",
      "sessionId",
      "projectId",
      "state",
      "activeTask",
      "unresolvedQuestions",
      "decisions",
      "outcomes",
      "trustClass",
      "retentionPolicy",
      "createdAt",
      "updatedAt",
      "closedAt",
      "metadata",
    ]);

    expect(
      thrownProtocolError(() => validateAgentSessionExportResult(null)),
    ).toEqual({
      code: -32602,
      message: "agent session export result must be an object",
    });
    expect(
      thrownProtocolError(() => validateAgentSessionExportResult([])),
    ).toEqual({
      code: -32602,
      message: "agent session export result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session export result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({ ...validExport, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({ ...validExport, exportedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "exportedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({ ...validExport, session: null }),
      ),
    ).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          session: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "agent session item must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          session: { ...validItem, state: "unknown" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid agent session state",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          schemaVersion: "2",
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session export result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          projectId: "",
          exportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          exportedAt: "",
          session: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "exportedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          schemaVersion: "2",
          session: { ...validItem, state: "unknown" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported agent session export result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateAgentSessionExportResult({
          ...validExport,
          projectId: "",
          session: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
  });
});
