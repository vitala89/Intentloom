import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SandboxEvaluationResult,
  validateSandboxEvaluationResult,
} from "../packages/protocol/src/index.js";

const validEvaluation = {
  schemaVersion: "1",
  projectId: "proj-1",
  allowed: false,
  violations: ["Path 'secret.key' is outside allowed sandbox path rules"],
  evaluatedAt: "2026-01-01T00:00:00.000Z",
} as const satisfies SandboxEvaluationResult;

const validEvaluationSerializedBytes = Buffer.byteLength(
  JSON.stringify(validEvaluation),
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

describe("protocol security sandbox evaluation (P2.B10 Stage A)", () => {
  it("locks validateSandboxEvaluationResult through the public API", () => {
    const accepted = validateSandboxEvaluationResult(validEvaluation);
    expect(accepted).toStrictEqual(validEvaluation);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "allowed",
      "violations",
      "evaluatedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validEvaluationSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validEvaluation));

    expect(
      validateSandboxEvaluationResult({ ...validEvaluation, allowed: true })
        .allowed,
    ).toBe(true);
    for (const allowed of [undefined, false, "true", 1, null]) {
      expect(
        validateSandboxEvaluationResult({ ...validEvaluation, allowed })
          .allowed,
      ).toBe(false);
    }
    expect(
      validateSandboxEvaluationResult({ ...validEvaluation, violations: [] })
        .violations,
    ).toEqual([]);
    expect(
      validateSandboxEvaluationResult({
        ...validEvaluation,
        violations: [""],
      }).violations,
    ).toEqual([""]);

    const extraDropped = validateSandboxEvaluationResult({
      ...validEvaluation,
      extra: "drop-me",
    });
    expect(extraDropped).toStrictEqual(validEvaluation);

    expect(
      thrownProtocolError(() => validateSandboxEvaluationResult(null)),
    ).toEqual({
      code: -32602,
      message: "sandbox evaluation result must be an object",
    });
    expect(
      thrownProtocolError(() => validateSandboxEvaluationResult([])),
    ).toEqual({
      code: -32602,
      message: "sandbox evaluation result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sandbox evaluation result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          violations: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "violations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          violations: "x",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "violations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          violations: [1],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "violations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          evaluatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evaluatedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          schemaVersion: "2",
          violations: "x",
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sandbox evaluation result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          violations: "x",
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "violations must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSandboxEvaluationResult({
          ...validEvaluation,
          projectId: "",
          evaluatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
  });
});
