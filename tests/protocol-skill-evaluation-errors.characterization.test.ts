import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SkillEvaluationResult,
  validateSkillEvaluationResult,
} from "../packages/protocol/src/index.js";

const validResult = {
  schemaVersion: "1",
  id: "eval-001",
  skillId: "safe-code-format",
  proposalId: "prop-eval-001",
  outcome: "passed",
  passed: true,
  contextCost: 45,
  toolSelectionScore: 1,
  capabilityScore: 1,
  securityPass: true,
  details: ["Security checks passed"],
  provenance: {
    runtime: "node-v22",
    provider: "local-evaluator",
    model: "eval-gate-v1",
    environment: "test-harness",
  },
  evaluatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies SkillEvaluationResult;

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

describe("protocol skill evaluation errors (P2.B16 Stage A)", () => {
  it("locks exact errors and rejection precedence for validateSkillEvaluationResult", () => {
    expect(
      thrownProtocolError(() => validateSkillEvaluationResult(null)),
    ).toEqual({
      code: -32602,
      message: "skill evaluation result must be an object",
    });
    expect(
      thrownProtocolError(() => validateSkillEvaluationResult([])),
    ).toEqual({
      code: -32602,
      message: "skill evaluation result must be an object",
    });
    expect(
      thrownProtocolError(() => validateSkillEvaluationResult({})),
    ).toEqual({
      code: -32602,
      message: "unsupported skill evaluation schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported skill evaluation schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ schemaVersion: "1" }),
      ),
    ).toEqual({
      code: -32602,
      message: "outcome must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          schemaVersion: "1",
          outcome: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "outcome must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          schemaVersion: "1",
          outcome: "nope",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid outcome: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          outcome: "nope",
          passed: "yes",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid outcome: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, passed: "true" }),
      ),
    ).toEqual({
      code: -32602,
      message: "passed must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          passed: "yes",
          securityPass: "yes",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "passed must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          securityPass: 1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "securityPass must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          securityPass: "yes",
          provenance: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "securityPass must be a boolean",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, provenance: [] }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: null,
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          id: "",
          skillId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, skillId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "skillId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          skillId: "",
          details: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "skillId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          details: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "details must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, details: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "details must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          details: null,
          provenance: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "details must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, provenance: {} }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.runtime must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: { ...validResult.provenance, runtime: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.runtime must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: { runtime: "", provider: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.runtime must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: { runtime: "n" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: { runtime: "n", provider: "", model: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.provider must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: {
            runtime: "n",
            provider: "p",
            model: "",
            environment: "",
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.model must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({
          ...validResult,
          provenance: {
            runtime: "n",
            provider: "p",
            model: "m",
            environment: "",
          },
          evaluatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "provenance.environment must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, evaluatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "evaluatedAt must be a non-empty string",
    });
  });
});
