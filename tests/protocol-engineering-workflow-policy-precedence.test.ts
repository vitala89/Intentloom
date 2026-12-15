import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type EngineeringRule,
  validateEngineeringWorkflowPolicy,
} from "../packages/protocol/src/index.js";

const baseRule = {
  ruleId: "rule:require-review",
  caseType: "pull-request",
  severity: "error",
  title: "Required Review",
  condition: {
    type: "required-activity",
    activity: "pull-request.reviewed",
  },
} as const satisfies EngineeringRule;

const invalidSequence = [1] as unknown as string[];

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

function policyWithRule(rule: Record<string, unknown>) {
  return {
    schemaVersion: "1" as const,
    policyId: "policy:precedence",
    rules: [rule],
  };
}

describe("engineering workflow policy rejection precedence", () => {
  it("rejects invalid severity before invalid condition.sequence", () => {
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy(
          policyWithRule({
            ...baseRule,
            severity: "critical",
            condition: { type: "ordered-sequence", sequence: invalidSequence },
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "invalid rules[0].severity" });
  });

  it("rejects invalid remediation before invalid condition.sequence", () => {
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy(
          policyWithRule({
            ...baseRule,
            remediation: "fix-it",
            condition: { type: "ordered-sequence", sequence: invalidSequence },
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "remediation must be an object" });
  });

  it("rejects invalid ruleId before invalid condition.sequence", () => {
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy(
          policyWithRule({
            ...baseRule,
            ruleId: "",
            condition: { type: "ordered-sequence", sequence: invalidSequence },
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].ruleId must be a non-empty string",
    });
  });

  it("rejects invalid caseType before invalid condition.sequence", () => {
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy(
          policyWithRule({
            ...baseRule,
            caseType: "not-a-case-type",
            condition: { type: "ordered-sequence", sequence: invalidSequence },
          }),
        ),
      ),
    ).toEqual({ code: -32602, message: "invalid rules[0].caseType" });
  });

  it("rejects invalid title before invalid condition.sequence", () => {
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy(
          policyWithRule({
            ...baseRule,
            title: "",
            condition: { type: "ordered-sequence", sequence: invalidSequence },
          }),
        ),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].title must be a non-empty string",
    });
  });
});
