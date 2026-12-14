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

const barrelMetrics = { effectiveCodeLines: 4109, physicalLines: 4394 };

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

describe("protocol workflow reports (P2.B4 Stage A)", () => {
  it("locks report declarations in the barrel, baseline metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(existsSync(workflowReportsPath)).toBe(false);
    expect(source).toContain(workflowVariantDefinition);
    expect(source).toContain(workflowVariantSummaryReportDefinition);
    expect(source).toContain(validateWorkflowVariantSummaryReportSignature);
    expect(source).toContain(workflowDurationSummaryReportDefinition);
    expect(source).toContain(validateWorkflowDurationSummaryReportSignature);
    expect(source).toContain(conformanceStatusCountsDefinition);
    expect(source).toContain(conformanceSeverityCountsDefinition);
    expect(source).toContain(conformanceTrendSummaryReportDefinition);
    expect(source).toContain(validateConformanceTrendSummaryReportSignature);
    expect(source).toContain(workflowRepetitionPatternDefinition);
    expect(source).toContain(workflowRepetitionSummaryReportDefinition);
    expect(source).toContain(validateWorkflowRepetitionSummaryReportSignature);
    expect(source).toMatch(/^export interface WorkflowVariant \{/m);
    expect(source).toMatch(
      /^export interface WorkflowVariantSummaryReport \{/m,
    );
    expect(source).toMatch(
      /^export function validateWorkflowVariantSummaryReport\(/m,
    );
    expect(source).toMatch(
      /^export interface WorkflowDurationSummaryReport \{/m,
    );
    expect(source).toMatch(
      /^export function validateWorkflowDurationSummaryReport\(/m,
    );
    expect(source).toMatch(/^export interface ConformanceStatusCounts \{/m);
    expect(source).toMatch(/^export interface ConformanceSeverityCounts \{/m);
    expect(source).toMatch(
      /^export interface ConformanceTrendSummaryReport \{/m,
    );
    expect(source).toMatch(
      /^export function validateConformanceTrendSummaryReport\(/m,
    );
    expect(source).toMatch(/^export interface WorkflowRepetitionPattern \{/m);
    expect(source).toMatch(
      /^export interface WorkflowRepetitionSummaryReport \{/m,
    );
    expect(source).toMatch(
      /^export function validateWorkflowRepetitionSummaryReport\(/m,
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
