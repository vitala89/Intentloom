import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type AcceptedSecurityRisk,
  type SarifImportResult,
  type SecurityCoverageReport,
  type SecurityEvidence,
  type SecurityFinding,
  type SecurityFindingSeverity,
  type SecurityFindingState,
  validateSarifImportResult,
  validateSecurityCoverageReport,
  validateSecurityFinding,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const securityFindingPath =
  "packages/protocol/src/security/security-finding.ts";
const protocolRoot = "packages/protocol/src";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const securityFindingMetrics = {
  effectiveCodeLines: 215,
  physicalLines: 234,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const securityFindingSeverityDefinition = `export type SecurityFindingSeverity =
  "critical" | "high" | "medium" | "low" | "info";`;

const securityFindingStateDefinition = `export type SecurityFindingState =
  "open" | "verified" | "dismissed" | "accepted-risk" | "remediated";`;

const securityEvidenceDefinition = `export interface SecurityEvidence {
  readonly path: string;
  readonly startLine?: number;
  readonly endLine?: number;
  readonly snippet?: string;
}`;

const acceptedSecurityRiskDefinition = `export interface AcceptedSecurityRisk {
  readonly approvedBy: string;
  readonly reason: string;
  readonly approvedAt: string;
  readonly expiresAt?: string;
}`;

const securityFindingDefinition = `export interface SecurityFinding {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly ruleId: string;
  readonly title: string;
  readonly severity: SecurityFindingSeverity;
  readonly state: SecurityFindingState;
  readonly category: string;
  readonly description: string;
  readonly scanner: string;
  readonly evidence: readonly SecurityEvidence[];
  readonly trustClass: TrustClass;
  readonly createdAt: string;
  readonly updatedAt: string;
  readonly dismissalReason?: string;
  readonly acceptedRisk?: AcceptedSecurityRisk;
}`;

const securityCoverageReportDefinition = `export interface SecurityCoverageReport {
  readonly schemaVersion: "1";
  readonly projectId: string;
  readonly totalFindings: number;
  readonly findingsBySeverity: Record<SecurityFindingSeverity, number>;
  readonly findingsByState: Record<SecurityFindingState, number>;
  readonly scanners: readonly string[];
  readonly reportedAt: string;
}`;

const sarifImportResultDefinition = `export interface SarifImportResult {
  readonly schemaVersion: "1";
  readonly reportPath: string;
  readonly importedCount: number;
  readonly findings: readonly SecurityFinding[];
  readonly importedAt: string;
}`;

const validateSecurityFindingSignature =
  "export function validateSecurityFinding(value: unknown): SecurityFinding {";

const validateSecurityCoverageReportSignature =
  "export function validateSecurityCoverageReport(\n  value: unknown,\n): SecurityCoverageReport {";

const validateSarifImportResultSignature =
  "export function validateSarifImportResult(value: unknown): SarifImportResult {";

const securityAdapterCategoryDefinition = `export type SecurityAdapterCategory =
  | "dependency"
  | "secret"
  | "config"
  | "source"
  | "extension"
  | "mcp"
  | "hook"
  | "agentic";`;

const severities = [
  "critical",
  "high",
  "medium",
  "low",
  "info",
] as const satisfies readonly SecurityFindingSeverity[];

const states = [
  "open",
  "verified",
  "dismissed",
  "accepted-risk",
  "remediated",
] as const satisfies readonly SecurityFindingState[];

const validEvidence = {
  path: "src/render.js",
  startLine: 12,
  endLine: 14,
  snippet: "innerHTML = input",
} as const satisfies SecurityEvidence;

const validAcceptedRisk = {
  approvedBy: "SecurityLead",
  reason: "compensating control",
  approvedAt: "2026-01-01T00:00:00.000Z",
  expiresAt: "2026-12-31T00:00:00.000Z",
} as const satisfies AcceptedSecurityRisk;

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
  evidence: [validEvidence],
  trustClass: "verified-evidence",
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:01.000Z",
} as const satisfies SecurityFinding;

const validCoverage = {
  schemaVersion: "1",
  projectId: "proj-1",
  totalFindings: 1,
  findingsBySeverity: {
    critical: 0,
    high: 1,
    medium: 0,
    low: 0,
    info: 0,
  },
  findingsByState: {
    open: 1,
    verified: 0,
    dismissed: 0,
    "accepted-risk": 0,
    remediated: 0,
  },
  scanners: ["EslintSecurity"],
  reportedAt: "2026-01-01T00:00:02.000Z",
} as const satisfies SecurityCoverageReport;

const validSarif = {
  schemaVersion: "1",
  reportPath: "reports/codeql.sarif.json",
  importedCount: 1,
  findings: [validFinding],
  importedAt: "2026-01-01T00:00:03.000Z",
} as const satisfies SarifImportResult;

const validFindingSerializedBytes = Buffer.byteLength(
  JSON.stringify(validFinding),
);
const validCoverageSerializedBytes = Buffer.byteLength(
  JSON.stringify(validCoverage),
);
const validSarifSerializedBytes = Buffer.byteLength(JSON.stringify(validSarif));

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

describe("protocol security finding (P2.B7 Stage A)", () => {
  it("locks security finding extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const findingSource = readFileSync(securityFindingPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(findingSource, securityFindingPath),
    ).toMatchObject(securityFindingMetrics);
    expect(existsSync(securityFindingPath)).toBe(true);
    expect(findingSource).toContain(securityFindingSeverityDefinition);
    expect(findingSource).toContain(securityFindingStateDefinition);
    expect(findingSource).toContain(securityEvidenceDefinition);
    expect(findingSource).toContain(acceptedSecurityRiskDefinition);
    expect(findingSource).toContain(securityFindingDefinition);
    expect(findingSource).toContain(securityCoverageReportDefinition);
    expect(findingSource).toContain(sarifImportResultDefinition);
    expect(findingSource).toContain(validateSecurityFindingSignature);
    expect(findingSource).toContain(validateSecurityCoverageReportSignature);
    expect(findingSource).toContain(validateSarifImportResultSignature);
    expect(findingSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(findingSource).toContain('from "../protocol-validation-error.js"');
    expect(findingSource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(findingSource).toMatch(/^export type SecurityFindingSeverity =/m);
    expect(findingSource).toMatch(/^export type SecurityFindingState =/m);
    expect(findingSource).toMatch(/^export interface SecurityEvidence \{/m);
    expect(findingSource).toMatch(/^export interface AcceptedSecurityRisk \{/m);
    expect(findingSource).toMatch(/^export interface SecurityFinding \{/m);
    expect(findingSource).toMatch(
      /^export interface SecurityCoverageReport \{/m,
    );
    expect(findingSource).toMatch(/^export interface SarifImportResult \{/m);
    expect(findingSource).toMatch(
      /^export function validateSecurityFinding\(/m,
    );
    expect(findingSource).toMatch(
      /^export function validateSecurityCoverageReport\(/m,
    );
    expect(findingSource).toMatch(
      /^export function validateSarifImportResult\(/m,
    );
    expect(findingSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(securityFindingSeverityDefinition);
    expect(source).not.toContain(securityFindingStateDefinition);
    expect(source).not.toContain(securityEvidenceDefinition);
    expect(source).not.toContain(acceptedSecurityRiskDefinition);
    expect(source).not.toContain(securityFindingDefinition);
    expect(source).not.toContain(securityCoverageReportDefinition);
    expect(source).not.toContain(sarifImportResultDefinition);
    expect(source).not.toContain(validateSecurityFindingSignature);
    expect(source).not.toContain(validateSecurityCoverageReportSignature);
    expect(source).not.toContain(validateSarifImportResultSignature);
    expect(source).toContain('from "./security/security-finding.js"');
    expect(source).toContain('export * from "./security/security-finding.js"');
    expect(source).toContain('export * from "./security/security-finding.js"');
    expect(source).not.toContain(securityAdapterCategoryDefinition);
    expect(source).not.toMatch(/^export type SecurityAdapterCategory =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./security");
    expect(packageJson.exports).not.toHaveProperty("./security-finding");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks validateSecurityFinding through the public API", () => {
    const accepted = validateSecurityFinding(validFinding);
    expect(accepted).toStrictEqual(validFinding);
    expect(Object.keys(accepted)).toEqual([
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
    expect(Object.keys(accepted.evidence[0]!)).toEqual([
      "path",
      "startLine",
      "endLine",
      "snippet",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validFindingSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validFinding));

    for (const severity of severities) {
      expect(
        validateSecurityFinding({ ...validFinding, severity }).severity,
      ).toBe(severity);
    }
    for (const state of states) {
      expect(validateSecurityFinding({ ...validFinding, state }).state).toBe(
        state,
      );
    }

    const withOptionals = validateSecurityFinding({
      ...validFinding,
      dismissalReason: "false positive",
      acceptedRisk: validAcceptedRisk,
    });
    expect(withOptionals).toStrictEqual({
      ...validFinding,
      dismissalReason: "false positive",
      acceptedRisk: validAcceptedRisk,
    });
    expect(Object.keys(withOptionals)).toEqual([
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
      "dismissalReason",
      "acceptedRisk",
    ]);
    expect(Object.keys(withOptionals.acceptedRisk!)).toEqual([
      "approvedBy",
      "reason",
      "approvedAt",
      "expiresAt",
    ]);

    const emptyEvidence = validateSecurityFinding({
      ...validFinding,
      evidence: [],
    });
    expect(emptyEvidence.evidence).toEqual([]);

    const nonArrayEvidence = validateSecurityFinding({
      ...validFinding,
      evidence: null,
    });
    expect(nonArrayEvidence.evidence).toEqual([]);

    const nonObjectAcceptedRisk = validateSecurityFinding({
      ...validFinding,
      acceptedRisk: "not-an-object",
    });
    expect(nonObjectAcceptedRisk).not.toHaveProperty("acceptedRisk");

    const emptyOptionalStrings = validateSecurityFinding({
      ...validFinding,
      dismissalReason: "",
      acceptedRisk: {
        approvedBy: "a",
        reason: "r",
        approvedAt: "t",
        expiresAt: "",
      },
      evidence: [{ path: "p", snippet: "", startLine: "1", endLine: true }],
    });
    expect(emptyOptionalStrings).not.toHaveProperty("dismissalReason");
    expect(emptyOptionalStrings.acceptedRisk).toStrictEqual({
      approvedBy: "a",
      reason: "r",
      approvedAt: "t",
    });
    expect(emptyOptionalStrings.evidence).toStrictEqual([{ path: "p" }]);

    const permissiveTrustClass = validateSecurityFinding({
      ...validFinding,
      trustClass: "anything-non-empty",
    });
    expect(permissiveTrustClass.trustClass).toBe("anything-non-empty");
    expect(
      validateSecurityFinding({ ...validFinding, trustClass: " " }).trustClass,
    ).toBe(" ");

    expect(thrownProtocolError(() => validateSecurityFinding(null))).toEqual({
      code: -32602,
      message: "security finding must be an object",
    });
    expect(thrownProtocolError(() => validateSecurityFinding([]))).toEqual({
      code: -32602,
      message: "security finding must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security finding schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, severity: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "severity must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, severity: "nope" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, state: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "state must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, state: "closed" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding state",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          evidence: ["not-an-object"],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidence at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          evidence: [{ path: "" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidence[0].path must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          acceptedRisk: {
            approvedBy: "",
            reason: "r",
            approvedAt: "t",
          },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "acceptedRisk.approvedBy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, id: "" }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, ruleId: "" }),
      ),
    ).toEqual({ code: -32602, message: "ruleId must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, title: "" }),
      ),
    ).toEqual({ code: -32602, message: "title must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, category: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "category must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, description: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "description must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, scanner: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "scanner must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, trustClass: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({ ...validFinding, updatedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          schemaVersion: "9",
          severity: "nope",
          state: "closed",
          evidence: ["x"],
          acceptedRisk: { approvedBy: "", reason: "r", approvedAt: "t" },
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security finding schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          severity: "nope",
          state: "closed",
          evidence: ["x"],
          acceptedRisk: { approvedBy: "", reason: "r", approvedAt: "t" },
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          state: "closed",
          evidence: ["x"],
          acceptedRisk: { approvedBy: "", reason: "r", approvedAt: "t" },
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding state",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          evidence: ["x"],
          acceptedRisk: { approvedBy: "", reason: "r", approvedAt: "t" },
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidence at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          acceptedRisk: { approvedBy: "", reason: "r", approvedAt: "t" },
          id: "",
          ruleId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "acceptedRisk.approvedBy must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          id: "",
          ruleId: "",
          title: "",
          category: "",
          description: "",
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          ruleId: "",
          title: "",
          category: "",
          description: "",
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "ruleId must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          title: "",
          category: "",
          description: "",
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "title must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          category: "",
          description: "",
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "category must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          description: "",
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "description must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          scanner: "",
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "scanner must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          trustClass: "",
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          createdAt: "",
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityFinding({
          ...validFinding,
          updatedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "updatedAt must be a non-empty string",
    });
  });

  it("locks validateSecurityCoverageReport through the public API", () => {
    const accepted = validateSecurityCoverageReport(validCoverage);
    expect(accepted).toStrictEqual(validCoverage);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "projectId",
      "totalFindings",
      "findingsBySeverity",
      "findingsByState",
      "scanners",
      "reportedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validCoverageSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validCoverage));

    const severityRef = {
      critical: 1,
      high: 2,
      medium: 0,
      low: 0,
      info: 0,
    };
    const stateRef = {
      open: 1,
      verified: 0,
      dismissed: 0,
      "accepted-risk": 0,
      remediated: 0,
    };
    const withRefs = validateSecurityCoverageReport({
      ...validCoverage,
      findingsBySeverity: severityRef,
      findingsByState: stateRef,
    });
    expect(withRefs.findingsBySeverity).toBe(severityRef);
    expect(withRefs.findingsByState).toBe(stateRef);

    const defaults = validateSecurityCoverageReport({
      schemaVersion: "1",
      projectId: "p",
      totalFindings: "x",
      findingsBySeverity: null,
      findingsByState: null,
      scanners: [],
      reportedAt: "t",
    });
    expect(defaults.totalFindings).toBe(0);
    expect(defaults.findingsBySeverity).toStrictEqual({
      critical: 0,
      high: 0,
      medium: 0,
      low: 0,
      info: 0,
    });
    expect(defaults.findingsByState).toStrictEqual({
      open: 0,
      verified: 0,
      dismissed: 0,
      "accepted-risk": 0,
      remediated: 0,
    });

    expect(
      thrownProtocolError(() => validateSecurityCoverageReport(null)),
    ).toEqual({
      code: -32602,
      message: "security coverage report must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({
          ...validCoverage,
          schemaVersion: "2",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security coverage report schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({ ...validCoverage, projectId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({ ...validCoverage, scanners: null }),
      ),
    ).toEqual({
      code: -32602,
      message: "scanners must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({ ...validCoverage, reportedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({
          schemaVersion: "9",
          projectId: "",
          scanners: null,
          reportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported security coverage report schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({
          schemaVersion: "1",
          projectId: "",
          scanners: null,
          reportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({
          schemaVersion: "1",
          projectId: "p",
          scanners: null,
          reportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "scanners must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSecurityCoverageReport({
          schemaVersion: "1",
          projectId: "p",
          scanners: [],
          reportedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportedAt must be a non-empty string",
    });
  });

  it("locks validateSarifImportResult through the public API", () => {
    const accepted = validateSarifImportResult(validSarif);
    expect(accepted).toStrictEqual(validSarif);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "reportPath",
      "importedCount",
      "findings",
      "importedAt",
    ]);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      validSarifSerializedBytes,
    );
    expect(JSON.stringify(accepted)).toBe(JSON.stringify(validSarif));

    const emptyFindings = validateSarifImportResult({
      ...validSarif,
      importedCount: undefined,
      findings: [],
    });
    expect(emptyFindings.importedCount).toBe(0);
    expect(emptyFindings.findings).toEqual([]);

    const nested = validateSarifImportResult({
      ...validSarif,
      importedCount: 2,
      findings: [
        validFinding,
        { ...validFinding, id: "f-2", severity: "low", state: "verified" },
      ],
    });
    expect(nested.findings).toHaveLength(2);
    expect(nested.findings[1]!.id).toBe("f-2");
    expect(nested.findings[1]!.severity).toBe("low");

    expect(thrownProtocolError(() => validateSarifImportResult(null))).toEqual({
      code: -32602,
      message: "sarif import result must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({ ...validSarif, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sarif import result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({ ...validSarif, findings: null }),
      ),
    ).toEqual({ code: -32602, message: "findings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({ ...validSarif, reportPath: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportPath must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({ ...validSarif, importedAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "importedAt must be a non-empty string",
    });

    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "9",
          reportPath: "",
          findings: null,
          importedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported sarif import result schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "",
          findings: null,
          importedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "findings must be an array" });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "",
          findings: [{ ...validFinding, severity: "nope" }],
          importedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportPath must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "r",
          findings: [{ ...validFinding, severity: "nope" }],
          importedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid security finding severity",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "r",
          findings: [
            validFinding,
            { ...validFinding, id: "f-2", evidence: ["bad"] },
          ],
          importedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "evidence at index 0 must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "r",
          findings: [validFinding, { ...validFinding, id: "" }],
          importedAt: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSarifImportResult({
          schemaVersion: "1",
          reportPath: "r",
          findings: [validFinding],
          importedAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "importedAt must be a non-empty string",
    });
  });
});
