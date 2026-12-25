import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type RetentionState,
  type SessionSummary,
  type TaskSummary,
  type TrustClass,
  validateSessionSummary,
  validateTaskSummary,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const summaryPath = "packages/protocol/src/task-summary/task-summary.ts";
const catalogPath = "packages/protocol/src/skill/skill-catalog.ts";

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
const summaryMetrics = { effectiveCodeLines: 109, physicalLines: 117 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const taskDefinition = `export interface TaskSummary {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly root: string;
  readonly intent: string;
  readonly planRef?: string;
  readonly affectedPaths: readonly string[];
  readonly validationOutcome: "passed" | "failed" | "partial" | "skipped";
  readonly evidenceReferences: readonly string[];
  readonly usedSkills: readonly string[];
  readonly unresolvedWork: readonly string[];
  readonly provenance: string;
  readonly trustClass: TrustClass;
  readonly retentionState: RetentionState;
  readonly createdAt: string;
}`;

const sessionDefinition = `export interface SessionSummary {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly root: string;
  readonly profile: string;
  readonly activeAdapters: readonly string[];
  readonly completedTaskIds: readonly string[];
  readonly summaryNotes?: string;
  readonly createdAt: string;
}`;

const validateTaskSignature =
  "export function validateTaskSummary(value: unknown): TaskSummary {";
const validateSessionSignature =
  "export function validateSessionSummary(value: unknown): SessionSummary {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

const retentionStates = [
  "active",
  "archived",
  "superseded",
  "deleted",
] as const satisfies readonly RetentionState[];

const validationOutcomes = [
  "passed",
  "failed",
  "partial",
  "skipped",
] as const satisfies readonly TaskSummary["validationOutcome"][];

const validTask = {
  schemaVersion: "1",
  id: "task-001",
  root: "/project",
  intent: "Implement feature X",
  affectedPaths: ["src/index.ts"],
  validationOutcome: "passed",
  evidenceReferences: ["git:commit:123456"],
  usedSkills: ["skills/refactoring.md"],
  unresolvedWork: [],
  provenance: "agent-session-42",
  trustClass: "verified-evidence",
  retentionState: "active",
  createdAt: "2026-07-25T00:00:00.000Z",
} as const satisfies TaskSummary;

const validTaskSerialized =
  '{"schemaVersion":"1","id":"task-001","root":"/project","intent":"Implement feature X","affectedPaths":["src/index.ts"],"validationOutcome":"passed","evidenceReferences":["git:commit:123456"],"usedSkills":["skills/refactoring.md"],"unresolvedWork":[],"provenance":"agent-session-42","trustClass":"verified-evidence","retentionState":"active","createdAt":"2026-07-25T00:00:00.000Z"}';

const validSession = {
  schemaVersion: "1",
  id: "session-001",
  root: "/project",
  profile: "typescript",
  activeAdapters: ["cursor", "codex"],
  completedTaskIds: ["task-001"],
  summaryNotes: "Session completed successfully",
  createdAt: "2026-07-25T00:00:00.000Z",
} as const satisfies SessionSummary;

const validSessionSerialized =
  '{"schemaVersion":"1","id":"session-001","root":"/project","profile":"typescript","activeAdapters":["cursor","codex"],"completedTaskIds":["task-001"],"summaryNotes":"Session completed successfully","createdAt":"2026-07-25T00:00:00.000Z"}';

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

describe("protocol task and session summaries", () => {
  it("locks task summary extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const summarySource = readFileSync(summaryPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(summarySource, summaryPath)).toMatchObject(
      summaryMetrics,
    );
    expect(existsSync(summaryPath)).toBe(true);
    expect(existsSync(catalogPath)).toBe(true);
    expect(summarySource).toContain(taskDefinition);
    expect(summarySource).toContain(sessionDefinition);
    expect(summarySource).toContain(validateTaskSignature);
    expect(summarySource).toContain(validateSessionSignature);
    expect(summarySource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(summarySource).toContain('from "../protocol-validation-error.js"');
    expect(summarySource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(summarySource).toMatch(/^export interface TaskSummary \{/m);
    expect(summarySource).toMatch(/^export interface SessionSummary \{/m);
    expect(summarySource).toMatch(/^export function validateTaskSummary\(/m);
    expect(summarySource).toMatch(/^export function validateSessionSummary\(/m);
    expect(summarySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(taskDefinition);
    expect(source).not.toContain(sessionDefinition);
    expect(source).not.toContain(validateTaskSignature);
    expect(source).not.toContain(validateSessionSignature);
    expect(source).toContain('from "./task-summary/task-summary.js"');
    expect(source).toContain('export * from "./task-summary/task-summary.js"');
    expect(source).toContain('export * from "./task-summary/task-summary.js"');
    expect(source).not.toMatch(/^export interface TaskSummary \{/m);
    expect(source).not.toMatch(/^export interface SessionSummary \{/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toContain('from "./skill/skill-evaluation.js"');

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./task-summary");
    expect(packageJson.exports).not.toHaveProperty("./skill-catalog");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateTaskSummary).toBe("function");
    expect(typeof protocol.validateSessionSummary).toBe("function");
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

  it("locks validateTaskSummary through the public API", () => {
    const accepted = validateTaskSummary(validTask);
    expect(accepted).toStrictEqual(validTask);
    expect(accepted).not.toBe(validTask);
    expect(accepted.affectedPaths).toBe(validTask.affectedPaths);
    expect(accepted.evidenceReferences).toBe(validTask.evidenceReferences);
    expect(accepted.usedSkills).toBe(validTask.usedSkills);
    expect(accepted.unresolvedWork).toBe(validTask.unresolvedWork);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "root",
      "intent",
      "affectedPaths",
      "validationOutcome",
      "evidenceReferences",
      "usedSkills",
      "unresolvedWork",
      "provenance",
      "trustClass",
      "retentionState",
      "createdAt",
    ]);
    expect(JSON.stringify(accepted)).toBe(validTaskSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validTaskSerialized),
    );

    expect(
      validateTaskSummary({ ...validTask, extra: "drop-me" }),
    ).toStrictEqual(validTask);
    expect(
      validateTaskSummary({
        ...validTask,
        affectedPaths: [],
        evidenceReferences: [],
        usedSkills: [],
        unresolvedWork: [],
      }),
    ).toMatchObject({
      affectedPaths: [],
      evidenceReferences: [],
      usedSkills: [],
      unresolvedWork: [],
    });
    expect(
      validateTaskSummary({ ...validTask, affectedPaths: [""] }).affectedPaths,
    ).toEqual([""]);
    expect(
      validateTaskSummary({
        ...validTask,
        affectedPaths: ["a", "a"],
      }).affectedPaths,
    ).toEqual(["a", "a"]);
    expect(validateTaskSummary({ ...validTask, id: " " }).id).toBe(" ");

    for (const trustClass of trustClasses) {
      expect(validateTaskSummary({ ...validTask, trustClass }).trustClass).toBe(
        trustClass,
      );
    }
    for (const retentionState of retentionStates) {
      expect(
        validateTaskSummary({ ...validTask, retentionState }).retentionState,
      ).toBe(retentionState);
    }
    for (const validationOutcome of validationOutcomes) {
      expect(
        validateTaskSummary({ ...validTask, validationOutcome })
          .validationOutcome,
      ).toBe(validationOutcome);
    }

    expect(
      validateTaskSummary({ ...validTask, planRef: undefined }),
    ).not.toHaveProperty("planRef");
    expect(
      validateTaskSummary({ ...validTask, planRef: "" }),
    ).not.toHaveProperty("planRef");
    expect(
      validateTaskSummary({ ...validTask, planRef: 1 } as never),
    ).not.toHaveProperty("planRef");
    expect(validateTaskSummary({ ...validTask, planRef: " " }).planRef).toBe(
      " ",
    );

    const withPlan = validateTaskSummary({
      ...validTask,
      planRef: "plan.md",
    });
    expect(withPlan).toStrictEqual({ ...validTask, planRef: "plan.md" });
    expect(Object.keys(withPlan)).toEqual([
      "schemaVersion",
      "id",
      "root",
      "intent",
      "planRef",
      "affectedPaths",
      "validationOutcome",
      "evidenceReferences",
      "usedSkills",
      "unresolvedWork",
      "provenance",
      "trustClass",
      "retentionState",
      "createdAt",
    ]);
    expect(JSON.stringify(withPlan)).toBe(
      '{"schemaVersion":"1","id":"task-001","root":"/project","intent":"Implement feature X","planRef":"plan.md","affectedPaths":["src/index.ts"],"validationOutcome":"passed","evidenceReferences":["git:commit:123456"],"usedSkills":["skills/refactoring.md"],"unresolvedWork":[],"provenance":"agent-session-42","trustClass":"verified-evidence","retentionState":"active","createdAt":"2026-07-25T00:00:00.000Z"}',
    );
  });

  it("locks validateSessionSummary through the public API", () => {
    const accepted = validateSessionSummary(validSession);
    expect(accepted).toStrictEqual(validSession);
    expect(accepted).not.toBe(validSession);
    expect(accepted.activeAdapters).toBe(validSession.activeAdapters);
    expect(accepted.completedTaskIds).toBe(validSession.completedTaskIds);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "root",
      "profile",
      "activeAdapters",
      "completedTaskIds",
      "summaryNotes",
      "createdAt",
    ]);
    expect(JSON.stringify(accepted)).toBe(validSessionSerialized);

    expect(
      validateSessionSummary({ ...validSession, extra: true }),
    ).toStrictEqual(validSession);
    expect(
      validateSessionSummary({
        ...validSession,
        summaryNotes: undefined,
      }),
    ).not.toHaveProperty("summaryNotes");
    expect(
      validateSessionSummary({ ...validSession, summaryNotes: "" }),
    ).not.toHaveProperty("summaryNotes");
    expect(
      validateSessionSummary({ ...validSession, summaryNotes: 1 } as never),
    ).not.toHaveProperty("summaryNotes");
    expect(
      validateSessionSummary({ ...validSession, summaryNotes: " " })
        .summaryNotes,
    ).toBe(" ");
    expect(
      validateSessionSummary({
        ...validSession,
        activeAdapters: [],
        completedTaskIds: [],
      }),
    ).toMatchObject({ activeAdapters: [], completedTaskIds: [] });

    expect(
      thrownProtocolError(() =>
        validateSessionSummary({ ...validSession, schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported session summary schema version",
    });
  });
});
