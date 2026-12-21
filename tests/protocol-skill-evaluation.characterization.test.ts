import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type EvaluationOutcome,
  type SkillEvaluationResult,
  validateSkillEvaluationResult,
} from "../packages/protocol/src/index.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const proposalPath = "packages/protocol/src/skill/skill-proposal.ts";
const evaluationPath = "packages/protocol/src/skill/skill-evaluation.ts";

const barrelMetrics = { effectiveCodeLines: 2272, physicalLines: 2399 };

const outcomeDefinition = `export type EvaluationOutcome =
  "improved" | "regressed" | "ambiguous" | "unsupported" | "unsafe" | "passed";`;

const caseDefinition = `export interface EvaluationCase {
  readonly id: string;
  readonly title: string;
  readonly profile: string;
  readonly prompt: string;
  readonly expectedCapabilities: readonly string[];
  readonly expectedTools: readonly string[];
  readonly maxContextBudget?: number;
}`;

const resultDefinition = `export interface SkillEvaluationResult {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly skillId: string;
  readonly proposalId?: string;
  readonly outcome: EvaluationOutcome;
  readonly passed: boolean;
  readonly contextCost: number;
  readonly toolSelectionScore: number;
  readonly capabilityScore: number;
  readonly securityPass: boolean;
  readonly details: readonly string[];
  readonly provenance: {
    readonly runtime: string;
    readonly provider: string;
    readonly model: string;
    readonly environment: string;
  };
  readonly evaluatedAt: string;
}`;

const validateResultSignature =
  "export function validateSkillEvaluationResult(\n  value: unknown,\n): SkillEvaluationResult {";

const outcomes = [
  "improved",
  "regressed",
  "ambiguous",
  "unsupported",
  "unsafe",
  "passed",
] as const satisfies readonly EvaluationOutcome[];

const validResult = {
  schemaVersion: "1",
  id: "eval-001",
  skillId: "safe-code-format",
  proposalId: "prop-eval-001",
  outcome: "passed",
  passed: true,
  contextCost: 45,
  toolSelectionScore: 1,
  capabilityScore: 1,
  securityPass: true,
  details: ["Security checks passed"],
  provenance: {
    runtime: "node-v22",
    provider: "local-evaluator",
    model: "eval-gate-v1",
    environment: "test-harness",
  },
  evaluatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies SkillEvaluationResult;

const validResultSerialized =
  '{"schemaVersion":"1","id":"eval-001","skillId":"safe-code-format","proposalId":"prop-eval-001","outcome":"passed","passed":true,"contextCost":45,"toolSelectionScore":1,"capabilityScore":1,"securityPass":true,"details":["Security checks passed"],"provenance":{"runtime":"node-v22","provider":"local-evaluator","model":"eval-gate-v1","environment":"test-harness"},"evaluatedAt":"2026-07-26T00:00:00.000Z"}';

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

describe("protocol skill evaluation (P2.B16 Stage A)", () => {
  it("locks skill evaluation declarations on the current barrel", async () => {
    const source = readFileSync(indexPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(existsSync(proposalPath)).toBe(false);
    expect(existsSync(evaluationPath)).toBe(false);
    expect(source).toContain(outcomeDefinition);
    expect(source).toContain(caseDefinition);
    expect(source).toContain(resultDefinition);
    expect(source).toContain(validateResultSignature);
    expect(source).toMatch(/^export type EvaluationOutcome =/m);
    expect(source).toMatch(/^export interface EvaluationCase \{/m);
    expect(source).toMatch(/^export interface SkillEvaluationResult \{/m);
    expect(source).toMatch(/^export function validateSkillEvaluationResult\(/m);

    const protocol = await import("../packages/protocol/src/index.js");
    expect(typeof protocol.validateSkillEvaluationResult).toBe("function");
  });

  it("locks validateSkillEvaluationResult through the public API", () => {
    const accepted = validateSkillEvaluationResult(validResult);
    expect(accepted).toStrictEqual(validResult);
    expect(accepted).not.toBe(validResult);
    expect(accepted.details).toBe(validResult.details);
    expect(accepted.provenance).not.toBe(validResult.provenance);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "skillId",
      "proposalId",
      "outcome",
      "passed",
      "contextCost",
      "toolSelectionScore",
      "capabilityScore",
      "securityPass",
      "details",
      "provenance",
      "evaluatedAt",
    ]);
    expect(Object.keys(accepted.provenance)).toEqual([
      "runtime",
      "provider",
      "model",
      "environment",
    ]);
    expect(JSON.stringify(accepted)).toBe(validResultSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validResultSerialized),
    );

    expect(
      validateSkillEvaluationResult({ ...validResult, extra: 1 }),
    ).toStrictEqual(validResult);
    expect(
      validateSkillEvaluationResult({
        ...validResult,
        provenance: { ...validResult.provenance, extra: "x" },
      }),
    ).toStrictEqual(validResult);
    expect(
      validateSkillEvaluationResult({ ...validResult, details: [] }).details,
    ).toEqual([]);
    expect(
      validateSkillEvaluationResult({ ...validResult, details: [""] }).details,
    ).toEqual([""]);

    for (const outcome of outcomes) {
      expect(
        validateSkillEvaluationResult({ ...validResult, outcome }).outcome,
      ).toBe(outcome);
    }

    expect(
      validateSkillEvaluationResult({
        ...validResult,
        proposalId: undefined,
      }),
    ).not.toHaveProperty("proposalId");
    expect(
      validateSkillEvaluationResult({ ...validResult, proposalId: "" }),
    ).not.toHaveProperty("proposalId");
    expect(
      validateSkillEvaluationResult({ ...validResult, proposalId: 1 }),
    ).not.toHaveProperty("proposalId");
    expect(
      validateSkillEvaluationResult({ ...validResult, proposalId: " " })
        .proposalId,
    ).toBe(" ");

    const defaults = validateSkillEvaluationResult({
      ...validResult,
      contextCost: undefined,
      toolSelectionScore: undefined,
      capabilityScore: undefined,
    });
    expect(defaults).toMatchObject({
      contextCost: 0,
      toolSelectionScore: 1,
      capabilityScore: 1,
    });
    expect(
      validateSkillEvaluationResult({
        ...validResult,
        contextCost: "1",
        toolSelectionScore: "1",
        capabilityScore: "1",
      }),
    ).toMatchObject({
      contextCost: 0,
      toolSelectionScore: 1,
      capabilityScore: 1,
    });
    expect(
      validateSkillEvaluationResult({
        ...validResult,
        contextCost: -1,
        toolSelectionScore: -1,
        capabilityScore: -1,
      }),
    ).toMatchObject({
      contextCost: -1,
      toolSelectionScore: -1,
      capabilityScore: -1,
    });
    expect(
      JSON.stringify(
        validateSkillEvaluationResult({
          ...validResult,
          contextCost: Number.NaN,
          toolSelectionScore: Number.NaN,
          capabilityScore: Number.NaN,
        }),
      ),
    ).toContain('"contextCost":null');

    expect(
      validateSkillEvaluationResult({
        ...validResult,
        passed: false,
        securityPass: true,
      }),
    ).toMatchObject({ passed: false, securityPass: true });
    expect(
      validateSkillEvaluationResult({
        ...validResult,
        outcome: "unsafe",
        passed: true,
        securityPass: true,
      }),
    ).toMatchObject({
      outcome: "unsafe",
      passed: true,
      securityPass: true,
    });
    expect(
      validateSkillEvaluationResult({
        ...validResult,
        outcome: "passed",
        passed: false,
        securityPass: false,
      }),
    ).toMatchObject({
      outcome: "passed",
      passed: false,
      securityPass: false,
    });

    expect(
      thrownProtocolError(() =>
        validateSkillEvaluationResult({ ...validResult, outcome: "PASS" }),
      ),
    ).toEqual({ code: -32602, message: "invalid outcome: PASS" });
  });
});
