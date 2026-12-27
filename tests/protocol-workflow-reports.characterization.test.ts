import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const workflowReportsPath =
  "packages/protocol/src/workflow-summary/workflow-summary-reports.ts";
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
const workflowReportsMetrics = {
  effectiveCodeLines: 324,
  physicalLines: 336,
};

const workflowVariantDefinition = `export interface WorkflowVariant {
  readonly variantId: string;
  readonly activities: readonly string[];
  readonly occurrenceCount: number;
  readonly caseIds: readonly string[];
}`;

const workflowVariantSummaryReportDefinition = `export interface WorkflowVariantSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly variants: readonly WorkflowVariant[];
}`;

const validateWorkflowVariantSummaryReportSignature =
  "export function validateWorkflowVariantSummaryReport(\n  value: unknown,\n): WorkflowVariantSummaryReport {";

const workflowDurationSummaryReportDefinition = `export interface WorkflowDurationSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly timestampCoverage: WorkflowTimestampCoverage;
  readonly observableCaseCount: number;
  readonly elapsedMinutes?: WorkflowElapsedMinutes;
}`;

const validateWorkflowDurationSummaryReportSignature =
  "export function validateWorkflowDurationSummaryReport(\n  value: unknown,\n): WorkflowDurationSummaryReport {";

const conformanceStatusCountsDefinition = `export interface ConformanceStatusCounts {
  readonly pass: number;
  readonly violation: number;
  readonly "missing-evidence": number;
  readonly "ambiguous-evidence": number;
  readonly unsupported: number;
}`;

const conformanceSeverityCountsDefinition = `export interface ConformanceSeverityCounts {
  readonly error: number;
  readonly warning: number;
  readonly info: number;
}`;

const conformanceTrendSummaryReportDefinition = `export interface ConformanceTrendSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly policyId: string;
  readonly reportCount: number;
  readonly findingCount: number;
  readonly statusCounts: ConformanceStatusCounts;
  readonly severityCounts: ConformanceSeverityCounts;
}`;

const validateConformanceTrendSummaryReportSignature =
  "export function validateConformanceTrendSummaryReport(\n  value: unknown,\n): ConformanceTrendSummaryReport {";

const workflowRepetitionPatternDefinition = `export interface WorkflowRepetitionPattern {
  readonly activity: string;
  readonly caseCount: number;
  readonly occurrenceCount: number;
  readonly maxOccurrencesPerCase: number;
}`;

const workflowRepetitionSummaryReportDefinition = `export interface WorkflowRepetitionSummaryReport {
  readonly operationVersion: 1;
  readonly caseType: EngineeringWorkflowCaseType;
  readonly timelineCount: number;
  readonly repeatedActivities: readonly WorkflowRepetitionPattern[];
}`;

const validateWorkflowRepetitionSummaryReportSignature =
  "export function validateWorkflowRepetitionSummaryReport(\n  value: unknown,\n): WorkflowRepetitionSummaryReport {";

const typeReexport =
  'export * from "./workflow-summary/workflow-summary-reports.js"';

const valueReexport =
  'export * from "./workflow-summary/workflow-summary-reports.js"';

describe("protocol workflow reports (P2.B4 Stage A)", () => {
  it("locks report extraction structure, baseline metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    const reportsSource = readFileSync(workflowReportsPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(reportsSource, workflowReportsPath),
    ).toMatchObject(workflowReportsMetrics);
    expect(existsSync(workflowReportsPath)).toBe(true);
    expect(reportsSource).toContain(workflowVariantDefinition);
    expect(reportsSource).toContain(workflowVariantSummaryReportDefinition);
    expect(reportsSource).toContain(
      validateWorkflowVariantSummaryReportSignature,
    );
    expect(reportsSource).toContain(workflowDurationSummaryReportDefinition);
    expect(reportsSource).toContain(
      validateWorkflowDurationSummaryReportSignature,
    );
    expect(reportsSource).toContain(conformanceStatusCountsDefinition);
    expect(reportsSource).toContain(conformanceSeverityCountsDefinition);
    expect(reportsSource).toContain(conformanceTrendSummaryReportDefinition);
    expect(reportsSource).toContain(
      validateConformanceTrendSummaryReportSignature,
    );
    expect(reportsSource).toContain(workflowRepetitionPatternDefinition);
    expect(reportsSource).toContain(workflowRepetitionSummaryReportDefinition);
    expect(reportsSource).toContain(
      validateWorkflowRepetitionSummaryReportSignature,
    );
    expect(reportsSource).toContain('from "./workflow-summary-contracts.js"');
    expect(reportsSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(reportsSource).toContain('from "../protocol-validation-error.js"');
    expect(reportsSource).toMatch(/^export interface WorkflowVariant \{/m);
    expect(reportsSource).toMatch(
      /^export interface WorkflowVariantSummaryReport \{/m,
    );
    expect(reportsSource).toMatch(
      /^export function validateWorkflowVariantSummaryReport\(/m,
    );
    expect(reportsSource).toMatch(
      /^export interface WorkflowDurationSummaryReport \{/m,
    );
    expect(reportsSource).toMatch(
      /^export function validateWorkflowDurationSummaryReport\(/m,
    );
    expect(reportsSource).toMatch(
      /^export interface ConformanceStatusCounts \{/m,
    );
    expect(reportsSource).toMatch(
      /^export interface ConformanceSeverityCounts \{/m,
    );
    expect(reportsSource).toMatch(
      /^export interface ConformanceTrendSummaryReport \{/m,
    );
    expect(reportsSource).toMatch(
      /^export function validateConformanceTrendSummaryReport\(/m,
    );
    expect(reportsSource).toMatch(
      /^export interface WorkflowRepetitionPattern \{/m,
    );
    expect(reportsSource).toMatch(
      /^export interface WorkflowRepetitionSummaryReport \{/m,
    );
    expect(reportsSource).toMatch(
      /^export function validateWorkflowRepetitionSummaryReport\(/m,
    );
    expect(source).not.toContain(workflowVariantDefinition);
    expect(source).not.toContain(workflowVariantSummaryReportDefinition);
    expect(source).not.toContain(validateWorkflowVariantSummaryReportSignature);
    expect(source).not.toContain(workflowDurationSummaryReportDefinition);
    expect(source).not.toContain(
      validateWorkflowDurationSummaryReportSignature,
    );
    expect(source).not.toContain(conformanceStatusCountsDefinition);
    expect(source).not.toContain(conformanceSeverityCountsDefinition);
    expect(source).not.toContain(conformanceTrendSummaryReportDefinition);
    expect(source).not.toContain(
      validateConformanceTrendSummaryReportSignature,
    );
    expect(source).not.toContain(workflowRepetitionPatternDefinition);
    expect(source).not.toContain(workflowRepetitionSummaryReportDefinition);
    expect(source).not.toContain(
      validateWorkflowRepetitionSummaryReportSignature,
    );
    expect(source).toContain(
      'from "./workflow-summary/workflow-summary-reports.js"',
    );
    expect(source).toContain(typeReexport);
    expect(source).toContain(valueReexport);
    expect(source).toContain(
      'from "./workflow-summary/workflow-summary-transition.js"',
    );

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./workflow-summary");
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
