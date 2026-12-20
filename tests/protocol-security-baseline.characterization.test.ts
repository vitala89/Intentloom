import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SecurityBaseline,
  type SecurityBaselineCheckResult,
  type SecurityFinding,
  validateSecurityBaseline,
  validateSecurityBaselineCheckResult,
} from "../packages/protocol/src/index.js";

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

const validBaseline = {
  schemaVersion: "1",
  projectId: "proj-1",
  acceptedFindings: [validFinding],
  baselineHash: "abc",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:01.000Z",
} as const satisfies SecurityBaseline;

const validCheckResult = {
  schemaVersion: "1",
  projectId: "proj-1",
  newFindings: [validFinding],
  resolvedFindings: [],
  policyViolations: [validFinding],
  exitCode: 1,
  checkedAt: "2026-01-01T00:00:02.000Z",
} as const satisfies SecurityBaselineCheckResult;

const validBaselineSerializedBytes = Buffer.byteLength(
  JSON.stringify(validBaseline),
);
const validCheckResultSerializedBytes = Buffer.byteLength(
  JSON.stringify(validCheckResult),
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

describe("protocol security baseline (P2.B9 Stage A)", () => {
  it("locks validateSecurityBaseline through the public API", () => {
    const accepted = validateSecurityBaseline(validBaseline);
    expect(accepted).toStrictEqual(validBaseline);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "acceptedFindings",
      "baselineHash",
      "createdAt",
      "updatedAt",
    ]);
    expect(Object.keys(accepted.acceptedFindings[0]!)).toEqual([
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
      validBaselineSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validBaseline));

    expect(
      validateSecurityBaseline({ ...validBaseline, acceptedFindings: [] })
        .acceptedFindings,
    ).toEqual([]);
    expect(
      validateSecurityBaseline({ ...validBaseline, extra: "drop-me" }),
    ).toStrictEqual(validBaseline);
    expect(
      validateSecurityBaseline({
        ...validBaseline,
        acceptedFindings: [
          { ...validFinding, extra: "drop-me", evidence: null },
        ],
      }).acceptedFindings,
    ).toStrictEqual([{ ...validFinding, evidence: [] }]);

    expect(thrownProtocolError(() => validateSecurityBaseline(null))).toEqual({
      code: -32602,
      message: "security baseline must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({ ...validBaseline, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security baseline schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          acceptedFindings: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "acceptedFindings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({ ...validBaseline, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          acceptedFindings: [{ ...validFinding, severity: "nope" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          acceptedFindings: [validFinding, { ...validFinding, id: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({ ...validBaseline, baselineHash: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "baselineHash must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({ ...validBaseline, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({ ...validBaseline, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          schemaVersion: "2",
          acceptedFindings: null,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security baseline schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          acceptedFindings: null,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "acceptedFindings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          projectId: "",
          acceptedFindings: [{ ...validFinding, severity: "nope" }],
          baselineHash: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaseline({
          ...validBaseline,
          acceptedFindings: [{ ...validFinding, severity: "nope" }],
          baselineHash: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
  });

  it("locks validateSecurityBaselineCheckResult through the public API", () => {
    const accepted = validateSecurityBaselineCheckResult(validCheckResult);
    expect(accepted).toStrictEqual(validCheckResult);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "newFindings",
      "resolvedFindings",
      "policyViolations",
      "exitCode",
      "checkedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validCheckResultSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validCheckResult));
    expect(
      validateSecurityBaselineCheckResult({
        ...validCheckResult,
        extra: "drop-me",
      }),
    ).toStrictEqual(validCheckResult);
    expect(
      validateSecurityBaselineCheckResult({
        ...validCheckResult,
        newFindings: [{ ...validFinding, extra: "drop-me", evidence: null }],
      }).newFindings,
    ).toStrictEqual([{ ...validFinding, evidence: [] }]);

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
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          exitCode: value,
        }).exitCode,
      ).toBe(expected);
    }
    expect(
      Number.isNaN(
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          exitCode: Number.NaN,
        }).exitCode,
      ),
    ).toBe(true);

    expect(
      thrownProtocolError(() => validateSecurityBaselineCheckResult(null)),
    ).toEqual({
      code: -32602,
      message: "security baseline check result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security baseline check result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          newFindings: null,
        }),
      ),
    ).toEqual({ code: -32602, message: "newFindings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          resolvedFindings: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "resolvedFindings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          policyViolations: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "policyViolations must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          newFindings: [{ ...validFinding, severity: "nope" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          resolvedFindings: [{ ...validFinding, id: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          policyViolations: [{ ...validFinding, state: "nope" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding state",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          checkedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "checkedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          schemaVersion: "2",
          newFindings: null,
          resolvedFindings: null,
          policyViolations: null,
          projectId: "",
          checkedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security baseline check result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          schemaVersion: "1",
          newFindings: null,
          resolvedFindings: null,
          policyViolations: null,
          projectId: "",
          checkedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "newFindings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          newFindings: [{ ...validFinding, severity: "nope" }],
          resolvedFindings: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "resolvedFindings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          resolvedFindings: null,
          policyViolations: null,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "resolvedFindings must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          policyViolations: null,
          projectId: "",
          checkedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "policyViolations must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          projectId: "",
          newFindings: [{ ...validFinding, severity: "nope" }],
          checkedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityBaselineCheckResult({
          ...validCheckResult,
          newFindings: [{ ...validFinding, severity: "nope" }],
          checkedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
  });
});
