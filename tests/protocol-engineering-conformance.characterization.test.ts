import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const engineeringConformancePath =
  "packages/protocol/src/engineering-conformance/engineering-conformance-report.ts";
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
  "./approved-apply": "./src/approved-apply/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const engineeringConformanceMetrics = {
  effectiveCodeLines: 369,
  physicalLines: 381,
};

const engineeringRuleSeverityDefinition =
  'export type EngineeringRuleSeverity = "error" | "warning" | "info";';

const engineeringRuleConditionTypeDefinition = `export type EngineeringRuleConditionType =
  | "required-activity"
  | "forbidden-activity"
  | "ordered-sequence"
  | "evidence-presence"
  | "time-delta-threshold";`;

const engineeringRuleConditionDefinition = `export interface EngineeringRuleCondition {
  readonly type: EngineeringRuleConditionType;
  readonly activity?: string;
  readonly sequence?: readonly string[];
  readonly evidenceType?: string;
  readonly maxMinutes?: number;
}`;

const engineeringRuleRemediationDefinition = `export interface EngineeringRuleRemediation {
  readonly summary: string;
  readonly actionableSteps: readonly string[];
}`;

const engineeringRuleDefinition = `export interface EngineeringRule {
  readonly ruleId: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly severity: EngineeringRuleSeverity;
  readonly title: string;
  readonly description?: string;
  readonly condition: EngineeringRuleCondition;
  readonly remediation?: EngineeringRuleRemediation;
}`;

const engineeringWorkflowPolicyDefinition = `export interface EngineeringWorkflowPolicy {
  readonly schemaVersion: "1";
  readonly policyId: string;
  readonly description?: string;
  readonly rules: readonly EngineeringRule[];
}`;

const engineeringConformanceStatusDefinition = `export type EngineeringConformanceStatus =
  | "pass"
  | "violation"
  | "missing-evidence"
  | "ambiguous-evidence"
  | "unsupported";`;

const engineeringEvidenceRefDefinition = `export interface EngineeringEvidenceRef {
  readonly source: string;
  readonly sourceId: string;
  readonly timestamp?: string;
}`;

const engineeringConformanceFindingDefinition = `export interface EngineeringConformanceFinding {
  readonly ruleId: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly severity: EngineeringRuleSeverity;
  readonly status: EngineeringConformanceStatus;
  readonly title: string;
  readonly evidence: readonly EngineeringEvidenceRef[];
  readonly remediation?: EngineeringRuleRemediation;
}`;

const engineeringConformanceSummaryDefinition = `export interface EngineeringConformanceSummary {
  readonly totalRules: number;
  readonly passed: number;
  readonly violations: number;
  readonly missingEvidence: number;
  readonly ambiguousEvidence: number;
  readonly unsupported: number;
}`;

const engineeringConformanceReportDefinition = `export interface EngineeringConformanceReport {
  readonly operationVersion: 1;
  readonly policyId: string;
  readonly evaluatedAt: string;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly caseId: string;
  readonly summary: EngineeringConformanceSummary;
  readonly findings: readonly EngineeringConformanceFinding[];
}`;

const timelineEventRefDefinition = `export interface TimelineEventRef {
  readonly activity: string;
  readonly source: string;
  readonly sourceId: string;
  readonly timestamp?: string;
  readonly commitIds?: readonly string[];
  readonly evidenceType?: string;
}`;

const genericTimelineDefinition = `export interface GenericTimeline {
  readonly caseType: EngineeringWorkflowCaseType;
  readonly caseId: string;
  readonly events: readonly TimelineEventRef[];
}`;

const validateEngineeringWorkflowPolicySignature =
  "export function validateEngineeringWorkflowPolicy(\n  value: unknown,\n): EngineeringWorkflowPolicy {";

const validateGenericTimelineSignature =
  "export function validateGenericTimeline(value: unknown): GenericTimeline {";

const validateEngineeringConformanceReportSignature =
  "export function validateEngineeringConformanceReport(\n  value: unknown,\n): EngineeringConformanceReport {";

const typeReexport =
  'export * from "./engineering-conformance/engineering-conformance-report.js"';

const valueReexport =
  'export * from "./engineering-conformance/engineering-conformance-report.js"';

describe("protocol engineering conformance (P2.B5 Stage A)", () => {
  it("locks conformance extraction structure, baseline metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    const conformanceSource = readFileSync(engineeringConformancePath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(conformanceSource, engineeringConformancePath),
    ).toMatchObject(engineeringConformanceMetrics);
    expect(existsSync(engineeringConformancePath)).toBe(true);
    expect(conformanceSource).toContain(engineeringRuleSeverityDefinition);
    expect(conformanceSource).toContain(engineeringRuleConditionTypeDefinition);
    expect(conformanceSource).toContain(engineeringRuleConditionDefinition);
    expect(conformanceSource).toContain(engineeringRuleRemediationDefinition);
    expect(conformanceSource).toContain(engineeringRuleDefinition);
    expect(conformanceSource).toContain(engineeringWorkflowPolicyDefinition);
    expect(conformanceSource).toContain(engineeringConformanceStatusDefinition);
    expect(conformanceSource).toContain(engineeringEvidenceRefDefinition);
    expect(conformanceSource).toContain(
      engineeringConformanceFindingDefinition,
    );
    expect(conformanceSource).toContain(
      engineeringConformanceSummaryDefinition,
    );
    expect(conformanceSource).toContain(engineeringConformanceReportDefinition);
    expect(conformanceSource).toContain(timelineEventRefDefinition);
    expect(conformanceSource).toContain(genericTimelineDefinition);
    expect(conformanceSource).toContain(
      validateEngineeringWorkflowPolicySignature,
    );
    expect(conformanceSource).toContain(validateGenericTimelineSignature);
    expect(conformanceSource).toContain(
      validateEngineeringConformanceReportSignature,
    );
    expect(conformanceSource).toContain(
      'from "../workflow-summary/workflow-summary-contracts.js"',
    );
    expect(conformanceSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(conformanceSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(conformanceSource).toMatch(
      /^export type EngineeringRuleSeverity =/m,
    );
    expect(conformanceSource).toMatch(
      /^export type EngineeringRuleConditionType =/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringRuleCondition \{/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringRuleRemediation \{/m,
    );
    expect(conformanceSource).toMatch(/^export interface EngineeringRule \{/m);
    expect(conformanceSource).toMatch(
      /^export interface EngineeringWorkflowPolicy \{/m,
    );
    expect(conformanceSource).toMatch(
      /^export type EngineeringConformanceStatus =/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringEvidenceRef \{/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringConformanceFinding \{/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringConformanceSummary \{/m,
    );
    expect(conformanceSource).toMatch(
      /^export interface EngineeringConformanceReport \{/m,
    );
    expect(conformanceSource).toMatch(/^export interface TimelineEventRef \{/m);
    expect(conformanceSource).toMatch(/^export interface GenericTimeline \{/m);
    expect(conformanceSource).toMatch(
      /^export function validateEngineeringWorkflowPolicy\(/m,
    );
    expect(conformanceSource).toMatch(
      /^export function validateGenericTimeline\(/m,
    );
    expect(conformanceSource).toMatch(
      /^export function validateEngineeringConformanceReport\(/m,
    );
    expect(conformanceSource).not.toMatch(
      /^export function (engineeringRemediation|readEngineeringRule|readEngineeringRuleConditionType|readEngineeringRuleConditionFields|readConformanceSummary|readEvidenceRef|readConformanceFinding)\(/m,
    );
    expect(source).not.toContain(engineeringRuleSeverityDefinition);
    expect(source).not.toContain(engineeringRuleConditionTypeDefinition);
    expect(source).not.toContain(engineeringRuleConditionDefinition);
    expect(source).not.toContain(engineeringRuleRemediationDefinition);
    expect(source).not.toContain(engineeringRuleDefinition);
    expect(source).not.toContain(engineeringWorkflowPolicyDefinition);
    expect(source).not.toContain(engineeringConformanceStatusDefinition);
    expect(source).not.toContain(engineeringEvidenceRefDefinition);
    expect(source).not.toContain(engineeringConformanceFindingDefinition);
    expect(source).not.toContain(engineeringConformanceSummaryDefinition);
    expect(source).not.toContain(engineeringConformanceReportDefinition);
    expect(source).not.toContain(timelineEventRefDefinition);
    expect(source).not.toContain(genericTimelineDefinition);
    expect(source).not.toContain(validateEngineeringWorkflowPolicySignature);
    expect(source).not.toContain(validateGenericTimelineSignature);
    expect(source).not.toContain(validateEngineeringConformanceReportSignature);
    expect(source).toContain(
      'from "./engineering-conformance/engineering-conformance-report.js"',
    );
    expect(source).toContain(typeReexport);
    expect(source).toContain(valueReexport);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./engineering-conformance");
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
});
