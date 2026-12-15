import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type EngineeringConformanceReport,
  type EngineeringConformanceStatus,
  validateEngineeringConformanceReport,
} from "../packages/protocol/src/index.js";

const statuses = [
  "pass",
  "violation",
  "missing-evidence",
  "ambiguous-evidence",
  "unsupported",
] as const satisfies readonly EngineeringConformanceStatus[];

const validSummary = {
  totalRules: 1,
  passed: 1,
  violations: 0,
  missingEvidence: 0,
  ambiguousEvidence: 0,
  unsupported: 0,
} as const;

const validFinding = {
  ruleId: "rule:require-review",
  caseType: "pull-request",
  severity: "error",
  status: "pass",
  title: "Required Review",
  evidence: [
    {
      source: "github-export",
      sourceId: "review:1",
      timestamp: "2026-07-24T00:30:00Z",
    },
  ],
  remediation: {
    summary: "Request a review",
    actionableSteps: ["Assign a reviewer"],
  },
} as const;

const validReport = {
  operationVersion: 1,
  policyId: "policy:canonical-pr-v1",
  evaluatedAt: "2026-07-24T01:00:00Z",
  caseType: "pull-request",
  caseId: "pr:101",
  summary: validSummary,
  findings: [validFinding],
} as const satisfies EngineeringConformanceReport;

const validReportSerializedBytes = Buffer.byteLength(
  JSON.stringify(validReport),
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

describe("protocol engineering conformance report (P2.B5 Stage A)", () => {
  it("locks validateEngineeringConformanceReport through the public API", () => {
    const accepted = validateEngineeringConformanceReport(validReport);
    expect(accepted).toStrictEqual(validReport);
    expect(Object.keys(accepted)).toEqual([
      "operationVersion",
      "policyId",
      "evaluatedAt",
      "caseType",
      "caseId",
      "summary",
      "findings",
    ]);
    expect(Object.keys(accepted.summary)).toEqual([
      "totalRules",
      "passed",
      "violations",
      "missingEvidence",
      "ambiguousEvidence",
      "unsupported",
    ]);
    expect(Object.keys(accepted.findings[0]!)).toEqual([
      "ruleId",
      "caseType",
      "severity",
      "status",
      "title",
      "evidence",
      "remediation",
    ]);
    expect(Object.keys(accepted.findings[0]!.evidence[0]!)).toEqual([
      "source",
      "sourceId",
      "timestamp",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validReportSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validReport));

    for (const status of statuses) {
      expect(
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [{ ...validFinding, status, remediation: undefined }],
        }).findings[0]!.status,
      ).toBe(status);
    }

    const withoutOptional = validateEngineeringConformanceReport({
      ...validReport,
      findings: [
        {
          ruleId: "rule:minimal",
          caseType: "agent-task",
          severity: "info",
          status: "unsupported",
          title: "Minimal finding",
          evidence: [{ source: "fixture", sourceId: "ev:1", timestamp: "" }],
        },
      ],
    });
    expect(withoutOptional.findings[0]).toStrictEqual({
      ruleId: "rule:minimal",
      caseType: "agent-task",
      severity: "info",
      status: "unsupported",
      title: "Minimal finding",
      evidence: [{ source: "fixture", sourceId: "ev:1" }],
    });
    expect(withoutOptional.findings[0]).not.toHaveProperty("remediation");
    expect(withoutOptional.findings[0]!.evidence[0]).not.toHaveProperty(
      "timestamp",
    );

    const permissiveSummary = validateEngineeringConformanceReport({
      ...validReport,
      findings: [],
      summary: {
        totalRules: -1,
        passed: 0.25,
        violations: 1.5,
        missingEvidence: 0,
        ambiguousEvidence: 0,
        unsupported: 0,
      },
    });
    expect(permissiveSummary.summary).toStrictEqual({
      totalRules: -1,
      passed: 0.25,
      violations: 1.5,
      missingEvidence: 0,
      ambiguousEvidence: 0,
      unsupported: 0,
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          summary: {
            ...validSummary,
            passed: Number.POSITIVE_INFINITY,
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "summary.passed must be a number",
    });

    expect(
      thrownProtocolError(() => validateEngineeringConformanceReport(null)),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          operationVersion: 2,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          summary: null,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          summary: { ...validSummary, totalRules: "1" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "summary.totalRules must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          summary: { ...validSummary, passed: Number.NaN },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "summary.passed must be a number",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [null],
        }),
      ),
    ).toEqual({ code: -32602, message: "findings[0] is invalid" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [{ ...validFinding, evidence: {} }],
        }),
      ),
    ).toEqual({ code: -32602, message: "findings[0] is invalid" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [{ ...validFinding, severity: "critical" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "findings[0] has an invalid status or severity",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [{ ...validFinding, status: "unknown" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "findings[0] has an invalid status or severity",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [{ ...validFinding, remediation: "fix-it" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "remediation must be an object" });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [
            {
              ...validFinding,
              evidence: [null],
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "findings[0].evidence[0] is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [
            {
              ...validFinding,
              evidence: [{ source: "", sourceId: "ev:1" }],
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidence.source must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          operationVersion: 2,
          caseType: "not-a-case-type",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "engineering conformance report is invalid",
    });
    expect(
      thrownProtocolError(() =>
        validateEngineeringConformanceReport({
          ...validReport,
          findings: [
            {
              ...validFinding,
              severity: "critical",
              status: "unknown",
            },
          ],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "findings[0] has an invalid status or severity",
    });

    const withExtraFields = validateEngineeringConformanceReport({
      ...validReport,
      extra: true,
      summary: { ...validSummary, extra: true },
      findings: [
        {
          ...validFinding,
          extra: true,
          evidence: [{ ...validFinding.evidence[0], extra: true }],
        },
      ],
    });
    expect(withExtraFields).toStrictEqual(validReport);
  });
});
