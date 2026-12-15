import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type EngineeringRule,
  type EngineeringRuleConditionType,
  type EngineeringRuleSeverity,
  type EngineeringWorkflowPolicy,
  validateEngineeringWorkflowPolicy,
} from "../packages/protocol/src/index.js";

const conditionTypes = [
  "required-activity",
  "forbidden-activity",
  "ordered-sequence",
  "evidence-presence",
  "time-delta-threshold",
] as const satisfies readonly EngineeringRuleConditionType[];

const severities = [
  "error",
  "warning",
  "info",
] as const satisfies readonly EngineeringRuleSeverity[];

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

const validPolicy = {
  schemaVersion: "1",
  policyId: "policy:canonical-pr-v1",
  description: "Standard pull request engineering policy",
  rules: [baseRule],
} as const satisfies EngineeringWorkflowPolicy;

const validPolicySerializedBytes = Buffer.byteLength(
  JSON.stringify(validPolicy),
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

describe("protocol engineering workflow policy (P2.B5 Stage A)", () => {
  it("locks validateEngineeringWorkflowPolicy through the public API", () => {
    const accepted = validateEngineeringWorkflowPolicy(validPolicy);
    expect(accepted).toStrictEqual(validPolicy);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "policyId",
      "description",
      "rules",
    ]);
    expect(Object.keys(accepted.rules[0]!)).toEqual([
      "ruleId",
      "caseType",
      "severity",
      "title",
      "condition",
    ]);
    expect(Object.keys(accepted.rules[0]!.condition)).toEqual([
      "type",
      "activity",
    ]);
    expect(accepted.rules[0]).not.toHaveProperty("remediation");
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validPolicySerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validPolicy));

    const withoutDescription = validateEngineeringWorkflowPolicy({
      schemaVersion: "1",
      policyId: "policy:minimal",
      rules: [],
    });
    expect(withoutDescription).toStrictEqual({
      schemaVersion: "1",
      policyId: "policy:minimal",
      rules: [],
    });
    expect(Object.keys(withoutDescription)).toEqual([
      "schemaVersion",
      "policyId",
      "rules",
    ]);

    const withEmptyDescription = validateEngineeringWorkflowPolicy({
      schemaVersion: "1",
      policyId: "policy:empty-description",
      description: "",
      rules: [],
    });
    expect(withEmptyDescription).toStrictEqual({
      schemaVersion: "1",
      policyId: "policy:empty-description",
      rules: [],
    });
    expect(withEmptyDescription).not.toHaveProperty("description");

    for (const severity of severities) {
      expect(
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:severity",
          rules: [{ ...baseRule, severity }],
        }).rules[0]!.severity,
      ).toBe(severity);
    }

    for (const type of conditionTypes) {
      const condition =
        type === "ordered-sequence"
          ? { type, sequence: ["a", "b"] }
          : type === "evidence-presence"
            ? { type, evidenceType: "ci-build-passed" }
            : type === "time-delta-threshold"
              ? { type, maxMinutes: 120 }
              : { type, activity: "activity.one" };
      const policy = validateEngineeringWorkflowPolicy({
        schemaVersion: "1",
        policyId: "policy:condition",
        rules: [{ ...baseRule, condition }],
      });
      expect(policy.rules[0]!.condition.type).toBe(type);
    }

    const nested = validateEngineeringWorkflowPolicy({
      schemaVersion: "1",
      policyId: "policy:nested",
      rules: [
        {
          ruleId: "rule:full",
          caseType: "release",
          severity: "warning",
          title: "Full Rule",
          description: "Includes every optional nested field",
          condition: {
            type: "time-delta-threshold",
            activity: "ignored-when-present",
            sequence: ["start", "end"],
            evidenceType: "lead-time",
            maxMinutes: 0,
          },
          remediation: {
            summary: "Shorten the lead time",
            actionableSteps: ["Split the change", "Automate checks"],
          },
        },
      ],
    });
    expect(nested.rules[0]).toStrictEqual({
      ruleId: "rule:full",
      caseType: "release",
      severity: "warning",
      title: "Full Rule",
      description: "Includes every optional nested field",
      condition: {
        type: "time-delta-threshold",
        activity: "ignored-when-present",
        sequence: ["start", "end"],
        evidenceType: "lead-time",
        maxMinutes: 0,
      },
      remediation: {
        summary: "Shorten the lead time",
        actionableSteps: ["Split the change", "Automate checks"],
      },
    });
    expect(Object.keys(nested.rules[0]!)).toEqual([
      "ruleId",
      "caseType",
      "severity",
      "title",
      "description",
      "condition",
      "remediation",
    ]);
    expect(Object.keys(nested.rules[0]!.condition)).toEqual([
      "type",
      "activity",
      "sequence",
      "evidenceType",
      "maxMinutes",
    ]);

    const permissiveCondition = validateEngineeringWorkflowPolicy({
      schemaVersion: "1",
      policyId: "policy:permissive",
      rules: [
        {
          ...baseRule,
          description: "",
          condition: {
            type: "required-activity",
            activity: "",
            evidenceType: "",
            maxMinutes: -12.5,
            sequence: "not-an-array",
          },
        },
      ],
    });
    expect(permissiveCondition.rules[0]).toStrictEqual({
      ruleId: "rule:require-review",
      caseType: "pull-request",
      severity: "error",
      title: "Required Review",
      condition: {
        type: "required-activity",
        maxMinutes: -12.5,
      },
    });
    expect(permissiveCondition.rules[0]).not.toHaveProperty("description");
    expect(permissiveCondition.rules[0]!.condition).not.toHaveProperty(
      "activity",
    );
    expect(permissiveCondition.rules[0]!.condition).not.toHaveProperty(
      "evidenceType",
    );
    expect(permissiveCondition.rules[0]!.condition).not.toHaveProperty(
      "sequence",
    );
    const droppedNonFinite = validateEngineeringWorkflowPolicy({
      schemaVersion: "1",
      policyId: "policy:non-finite",
      rules: [
        {
          ...baseRule,
          condition: {
            type: "time-delta-threshold",
            maxMinutes: Number.POSITIVE_INFINITY,
          },
        },
      ],
    });
    expect(droppedNonFinite.rules[0]!.condition).toStrictEqual({
      type: "time-delta-threshold",
    });

    expect(
      thrownProtocolError(() => validateEngineeringWorkflowPolicy(null)),
    ).toEqual({
      code: -32602,
      message: "unsupported engineering workflow policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          ...validPolicy,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported engineering workflow policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:rules",
          rules: {},
        }),
      ),
    ).toEqual({ code: -32602, message: "policy rules must be an array" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "2",
          policyId: "policy:rules",
          rules: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported engineering workflow policy schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:rule-shape",
          rules: [null],
        }),
      ),
    ).toEqual({ code: -32602, message: "rule 0 must include a condition" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:rule-shape",
          rules: [{ ...baseRule, condition: null }],
        }),
      ),
    ).toEqual({ code: -32602, message: "rule 0 must include a condition" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:condition-type",
          rules: [
            {
              ...baseRule,
              condition: { type: "not-a-condition" },
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid rules[0].condition.type",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:severity",
          rules: [{ ...baseRule, severity: "critical" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid rules[0].severity" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:remediation",
          rules: [{ ...baseRule, remediation: "fix-it" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "remediation must be an object" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:duplicates",
          rules: [baseRule, { ...baseRule, title: "Duplicate id" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering workflow policy rule IDs must be unique",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "",
          rules: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "policyId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:case-type",
          rules: [{ ...baseRule, caseType: "not-a-case-type" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid rules[0].caseType" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:precedence",
          rules: [
            {
              ...baseRule,
              severity: "critical",
              condition: { type: "not-a-condition" },
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid rules[0].condition.type",
    });
    expect(
      validateEngineeringWorkflowPolicy({
        schemaVersion: "1",
        policyId: "policy:empty-sequence-entry",
        rules: [
          {
            ...baseRule,
            condition: {
              type: "ordered-sequence",
              sequence: [""],
            },
          },
        ],
      }).rules[0]!.condition.sequence,
    ).toEqual([""]);
    expect(
      thrownProtocolError(() =>
        validateEngineeringWorkflowPolicy({
          schemaVersion: "1",
          policyId: "policy:sequence",
          rules: [
            {
              ...baseRule,
              condition: {
                type: "ordered-sequence",
                sequence: [1 as unknown as string],
              },
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "rules[0].condition.sequence must be an array of strings",
    });

    const withExtraFields = validateEngineeringWorkflowPolicy({
      ...validPolicy,
      extra: true,
      rules: [
        {
          ...baseRule,
          extra: true,
          condition: { ...baseRule.condition, extra: true },
        },
      ],
    });
    expect(withExtraFields).toStrictEqual(validPolicy);
  });
});
