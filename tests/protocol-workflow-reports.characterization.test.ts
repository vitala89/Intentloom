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
} as const;

const barrelMetrics = { effectiveCodeLines: 2086, physicalLines: 2197 };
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
  "export type {\n  ConformanceSeverityCounts,\n  ConformanceStatusCounts,\n  ConformanceTrendSummaryReport,\n  WorkflowDurationSummaryReport,\n  WorkflowRepetitionPattern,\n  WorkflowRepetitionSummaryReport,\n  WorkflowVariant,\n  WorkflowVariantSummaryReport,\n};";

const valueReexport =
  "export {\n  validateConformanceTrendSummaryReport,\n  validateWorkflowDurationSummaryReport,\n  validateWorkflowRepetitionSummaryReport,\n  validateWorkflowVariantSummaryReport,\n};";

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
