import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type ContinuousSecurityAuditReport,
  type SecurityInvariantCheck,
  type SecurityInvariantStatus,
  validateContinuousSecurityAuditReport,
} from "../packages/protocol/src/index.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const auditPath = "packages/protocol/src/security/security-continuous-audit.ts";
const barrelMetrics = { effectiveCodeLines: 2086, physicalLines: 2197 };
const auditMetrics = {
  effectiveCodeLines: 74,
  physicalLines: 83,
};

const invariantStatusDefinition = `export type SecurityInvariantStatus = "passed" | "warning" | "failed";`;

const invariantCheckDefinition = `export interface SecurityInvariantCheck {
  readonly invariantId: number;
  readonly title: string;
  readonly status: SecurityInvariantStatus;
  readonly details: string;
}`;

const auditReportDefinition = `export interface ContinuousSecurityAuditReport {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly healthScore: number;
  readonly invariantChecks: readonly SecurityInvariantCheck[];
  readonly auditHash: string;
  readonly auditedAt: string;
}`;

const validateAuditSignature =
  "export function validateContinuousSecurityAuditReport(\n  value: unknown,\n): ContinuousSecurityAuditReport {";

const statuses = [
  "passed",
  "warning",
  "failed",
] as const satisfies readonly SecurityInvariantStatus[];

const validCheck = {
  invariantId: 1,
  title: "No implicit network",
  status: "passed",
  details: "Network access disabled by default",
} as const satisfies SecurityInvariantCheck;

const validReport = {
  schemaVersion: "1",
  projectId: "proj-1",
  healthScore: 90,
  invariantChecks: [validCheck],
  auditHash: "abc",
  auditedAt: "2026-01-01T00:00:00.000Z",
} as const satisfies ContinuousSecurityAuditReport;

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

describe("protocol continuous security audit (P2.B10 Stage A)", () => {
  it("locks continuous audit declarations on the extracted module", () => {
    const source = readFileSync(indexPath, "utf8");
    const auditSource = readFileSync(auditPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(auditSource, auditPath)).toMatchObject(
      auditMetrics,
    );
    expect(existsSync(auditPath)).toBe(true);
    expect(auditSource).toContain(invariantStatusDefinition);
    expect(auditSource).toContain(invariantCheckDefinition);
    expect(auditSource).toContain(auditReportDefinition);
    expect(auditSource).toContain(validateAuditSignature);
    expect(auditSource).toContain('from "../protocol-value/protocol-value.js"');
    expect(auditSource).toContain('from "../protocol-validation-error.js"');
    expect(auditSource).toMatch(/^export type SecurityInvariantStatus =/m);
    expect(auditSource).toMatch(/^export interface SecurityInvariantCheck \{/m);
    expect(auditSource).toMatch(
      /^export interface ContinuousSecurityAuditReport \{/m,
    );
    expect(auditSource).toMatch(
      /^export function validateContinuousSecurityAuditReport\(/m,
    );
    expect(auditSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(invariantStatusDefinition);
    expect(source).not.toContain(invariantCheckDefinition);
    expect(source).not.toContain(auditReportDefinition);
    expect(source).not.toContain(validateAuditSignature);
    expect(source).toContain('from "./security/security-continuous-audit.js"');
    expect(source).toContain(
      "export type {\n  ContinuousSecurityAuditReport,\n  SecurityInvariantCheck,\n  SecurityInvariantStatus,\n};",
    );
    expect(source).toContain(
      "export { validateContinuousSecurityAuditReport };",
    );
    expect(source).not.toMatch(/^export type SecurityInvariantStatus =/m);
  });

  it("locks validateContinuousSecurityAuditReport through the public API", () => {
    const accepted = validateContinuousSecurityAuditReport(validReport);
    expect(accepted).toStrictEqual(validReport);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "healthScore",
      "invariantChecks",
      "auditHash",
      "auditedAt",
    ]);
    expect(Object.keys(accepted.invariantChecks[0]!)).toEqual([
      "invariantId",
      "title",
      "status",
      "details",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validReportSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validReport));

    for (const status of statuses) {
      expect(
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, status }],
        }).invariantChecks[0]?.status,
      ).toBe(status);
    }

    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        healthScore: 0,
      }).healthScore,
    ).toBe(0);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        healthScore: -5,
      }).healthScore,
    ).toBe(-5);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        healthScore: 12.5,
      }).healthScore,
    ).toBe(12.5);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        healthScore: Number.POSITIVE_INFINITY,
      }).healthScore,
    ).toBe(Number.POSITIVE_INFINITY);
    for (const score of [undefined, "90", null]) {
      expect(
        validateContinuousSecurityAuditReport({
          ...validReport,
          healthScore: score,
        }).healthScore,
      ).toBe(0);
    }
    expect(
      Number.isNaN(
        validateContinuousSecurityAuditReport({
          ...validReport,
          healthScore: Number.NaN,
        }).healthScore,
      ),
    ).toBe(true);

    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        invariantChecks: [{ ...validCheck, invariantId: "1" }],
      }).invariantChecks[0]?.invariantId,
    ).toBe(0);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        invariantChecks: [{ ...validCheck, invariantId: undefined }],
      }).invariantChecks[0]?.invariantId,
    ).toBe(0);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        invariantChecks: [{ ...validCheck, invariantId: 0 }],
      }).invariantChecks[0]?.invariantId,
    ).toBe(0);
    expect(
      validateContinuousSecurityAuditReport({
        ...validReport,
        invariantChecks: [],
      }).invariantChecks,
    ).toEqual([]);

    const extraDropped = validateContinuousSecurityAuditReport({
      ...validReport,
      extra: "drop-me",
      invariantChecks: [{ ...validCheck, extra: 1 }],
    });
    expect(extraDropped).toStrictEqual(validReport);

    expect(
      thrownProtocolError(() => validateContinuousSecurityAuditReport(null)),
    ).toEqual({
      code: -32602,
      message: "continuous security audit report must be an object",
    });
    expect(
      thrownProtocolError(() => validateContinuousSecurityAuditReport([])),
    ).toEqual({
      code: -32602,
      message: "continuous security audit report must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported continuous security audit report schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: {},
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, status: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks[0].status must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, status: "ok" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid invariant check status at index 0",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [validCheck, { ...validCheck, status: "ok" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid invariant check status at index 1",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, title: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks[0].title must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, details: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks[0].details must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          auditHash: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "auditHash must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          auditedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "auditedAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          schemaVersion: "2",
          invariantChecks: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported continuous security audit report schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [null],
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, status: "ok", title: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid invariant check status at index 0",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, title: "", details: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks[0].title must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          invariantChecks: [{ ...validCheck, details: "" }],
          projectId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invariantChecks[0].details must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          projectId: "",
          auditHash: "",
          auditedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateContinuousSecurityAuditReport({
          ...validReport,
          auditHash: "",
          auditedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "auditHash must be a non-empty string",
    });
  });
});
