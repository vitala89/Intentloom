import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type EngineeringWorkflowCaseType,
  type WorkflowElapsedMinutes,
  type WorkflowTimestampCoverage,
  validateGenericTimeline,
  validateWorkflowDurationSummaryReport,
  validateWorkflowVariantSummaryReport,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const workflowContractsPath =
  "packages/protocol/src/workflow-summary/workflow-summary-contracts.ts";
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

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const workflowContractsMetrics = {
  effectiveCodeLines: 26,
  physicalLines: 31,
};

const engineeringWorkflowCaseTypeDefinition = `export type EngineeringWorkflowCaseType =
  "pull-request" | "release" | "incident" | "migration" | "agent-task";`;

const workflowTimestampCoverageDefinition =
  'export type WorkflowTimestampCoverage = "complete" | "partial" | "unavailable";';

const workflowElapsedMinutesDefinition = `export interface WorkflowElapsedMinutes {
  readonly minimum: number;
  readonly median: number;
  readonly maximum: number;
}`;

const engineeringCaseTypesDefinition = `const engineeringCaseTypes: readonly EngineeringWorkflowCaseType[] = [
  "pull-request",
  "release",
  "incident",
  "migration",
  "agent-task",
];`;

const engineeringCaseTypeDefinition = `export function engineeringCaseType(
  value: unknown,
  field: string,
): EngineeringWorkflowCaseType {
  const candidate = stringValue(value, field) as EngineeringWorkflowCaseType;
  if (!engineeringCaseTypes.includes(candidate))
    throw new ProtocolValidationError(-32602, \`invalid \${field}\`);
  return candidate;
}`;

const caseTypes = [
  "pull-request",
  "release",
  "incident",
  "migration",
  "agent-task",
] as const satisfies readonly EngineeringWorkflowCaseType[];

const timestampCoverages = [
  "complete",
  "partial",
  "unavailable",
] as const satisfies readonly WorkflowTimestampCoverage[];

const validElapsedMinutes = {
  minimum: 1,
  median: 2,
  maximum: 3,
} as const satisfies WorkflowElapsedMinutes;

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

describe("protocol workflow contracts (P2.B2 Stage A)", () => {
  it("locks shared workflow type contracts, barrel metrics, and package exports", () => {
    const source = readFileSync(indexPath, "utf8");
    const workflowSource = readFileSync(workflowContractsPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(workflowSource, workflowContractsPath),
    ).toMatchObject(workflowContractsMetrics);
    expect(workflowSource).toContain(engineeringWorkflowCaseTypeDefinition);
    expect(workflowSource).toContain(workflowTimestampCoverageDefinition);
    expect(workflowSource).toContain(workflowElapsedMinutesDefinition);
    expect(workflowSource).toContain(engineeringCaseTypesDefinition);
    expect(workflowSource).toContain(engineeringCaseTypeDefinition);
    expect(workflowSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(workflowSource).toContain('from "../protocol-validation-error.js"');
    expect(source).not.toContain(engineeringWorkflowCaseTypeDefinition);
    expect(source).not.toContain(workflowTimestampCoverageDefinition);
    expect(source).not.toContain(workflowElapsedMinutesDefinition);
    expect(source).not.toContain(engineeringCaseTypesDefinition);
    expect(source).not.toContain(engineeringCaseTypeDefinition);
    expect(source).toContain(
      'from "./workflow-summary/workflow-summary-contracts.js"',
    );
    expect(source).toContain(
      'export type {\n  EngineeringWorkflowCaseType,\n  WorkflowElapsedMinutes,\n  WorkflowTimestampCoverage,\n} from "./workflow-summary/workflow-summary-contracts.js";',
    );
    expect(source).not.toMatch(
      /export\s+(?:type\s+)?\{[^}]*\bengineeringCaseType\b/,
    );
    expect(source).not.toMatch(/\bexport\s+.*\bengineeringCaseTypes\b/);
    expect(workflowSource).not.toMatch(/\bexport\s+.*\bengineeringCaseTypes\b/);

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
  });

  it("locks engineeringCaseType and shared workflow contracts through public validators", () => {
    for (const caseType of caseTypes) {
      const timeline = validateGenericTimeline({
        caseType,
        caseId: `${caseType}:1`,
        events: [],
      });
      expect(timeline.caseType).toBe(caseType);
    }

    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "not-a-case-type",
          caseId: "case:1",
          events: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid caseType" });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "",
          caseId: "case:1",
          events: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "caseType must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: 1,
          caseId: "case:1",
          events: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "caseType must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateGenericTimeline({
          caseType: "not-a-case-type",
          caseId: "case:1",
          events: "not-an-array",
        }),
      ),
    ).toEqual({ code: -32602, message: "timeline events must be an array" });

    for (const timestampCoverage of timestampCoverages) {
      const report = validateWorkflowVariantSummaryReport({
        operationVersion: 1,
        caseType: "pull-request",
        timelineCount: 2,
        timestampCoverage,
        variants: [],
      });
      expect(report.timestampCoverage).toBe(timestampCoverage);
    }
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          operationVersion: 1,
          caseType: "pull-request",
          timelineCount: 2,
          timestampCoverage: "not-a-coverage",
          variants: [],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid timestampCoverage" });
    expect(
      thrownProtocolError(() =>
        validateWorkflowVariantSummaryReport({
          operationVersion: 1,
          caseType: "pull-request",
          timelineCount: 2,
          timestampCoverage: "",
          variants: [],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "timestampCoverage must be a non-empty string",
    });

    const duration = validateWorkflowDurationSummaryReport({
      operationVersion: 1,
      caseType: "release",
      timelineCount: 2,
      timestampCoverage: "complete",
      observableCaseCount: 1,
      elapsedMinutes: validElapsedMinutes,
    });
    expect(duration.elapsedMinutes).toEqual(validElapsedMinutes);
    expect(
      thrownProtocolError(() =>
        validateWorkflowDurationSummaryReport({
          operationVersion: 1,
          caseType: "release",
          timelineCount: 2,
          timestampCoverage: "complete",
          observableCaseCount: 1,
          elapsedMinutes: { minimum: 3, median: 2, maximum: 1 },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "elapsedMinutes values are not ordered",
    });
  });
});
