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
} as const;

const barrelMetrics = { effectiveCodeLines: 3827, physicalLines: 4100 };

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

describe("protocol engineering conformance (P2.B5 Stage A)", () => {
  it("locks conformance declarations in the barrel, baseline metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(existsSync(engineeringConformancePath)).toBe(false);
    expect(source).toContain(engineeringRuleSeverityDefinition);
    expect(source).toContain(engineeringRuleConditionTypeDefinition);
    expect(source).toContain(engineeringRuleConditionDefinition);
    expect(source).toContain(engineeringRuleRemediationDefinition);
    expect(source).toContain(engineeringRuleDefinition);
    expect(source).toContain(engineeringWorkflowPolicyDefinition);
    expect(source).toContain(engineeringConformanceStatusDefinition);
    expect(source).toContain(engineeringEvidenceRefDefinition);
    expect(source).toContain(engineeringConformanceFindingDefinition);
    expect(source).toContain(engineeringConformanceSummaryDefinition);
    expect(source).toContain(engineeringConformanceReportDefinition);
    expect(source).toContain(timelineEventRefDefinition);
    expect(source).toContain(genericTimelineDefinition);
    expect(source).toContain(validateEngineeringWorkflowPolicySignature);
    expect(source).toContain(validateGenericTimelineSignature);
    expect(source).toContain(validateEngineeringConformanceReportSignature);
    expect(source).toMatch(/^export type EngineeringRuleSeverity =/m);
    expect(source).toMatch(/^export type EngineeringRuleConditionType =/m);
    expect(source).toMatch(/^export interface EngineeringRuleCondition \{/m);
    expect(source).toMatch(/^export interface EngineeringRuleRemediation \{/m);
    expect(source).toMatch(/^export interface EngineeringRule \{/m);
    expect(source).toMatch(/^export interface EngineeringWorkflowPolicy \{/m);
    expect(source).toMatch(/^export type EngineeringConformanceStatus =/m);
    expect(source).toMatch(/^export interface EngineeringEvidenceRef \{/m);
    expect(source).toMatch(
      /^export interface EngineeringConformanceFinding \{/m,
    );
    expect(source).toMatch(
      /^export interface EngineeringConformanceSummary \{/m,
    );
    expect(source).toMatch(
      /^export interface EngineeringConformanceReport \{/m,
    );
    expect(source).toMatch(/^export interface TimelineEventRef \{/m);
    expect(source).toMatch(/^export interface GenericTimeline \{/m);
    expect(source).toMatch(
      /^export function validateEngineeringWorkflowPolicy\(/m,
    );
    expect(source).toMatch(/^export function validateGenericTimeline\(/m);
    expect(source).toMatch(
      /^export function validateEngineeringConformanceReport\(/m,
    );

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
