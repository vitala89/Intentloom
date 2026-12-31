import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SkillMutationPlan,
  validateSkillMutationPlan,
} from "@intentloom/protocol";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const proposalPath = "packages/protocol/src/skill/skill-proposal.ts";
const evaluationPath = "packages/protocol/src/skill/skill-evaluation.ts";
const memoryPath = "packages/protocol/src/daemon-read/daemon-read-memory.ts";
const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const proposalMetrics = { effectiveCodeLines: 189, physicalLines: 205 };
const evaluationMetrics = { effectiveCodeLines: 112, physicalLines: 123 };

const summaryDefinition = `export interface ProceduralMemorySummary {
  readonly totalProposals: number;
  readonly proposalCountsByState: Record<string, number>;
  readonly totalEvaluations: number;
  readonly evaluationPassRate: number;
  readonly activeSkillsCount: number;
  readonly extensionLockStatus: "clean" | "stale" | "unverified" | "corrupted";
}`;

const inspectionDefinition = `export interface ProceduralMemoryInspection {
  readonly summary: ProceduralMemorySummary;
  readonly proposals: readonly SkillProposal[];
  readonly evaluations: readonly SkillEvaluationResult[];
  readonly issues: readonly string[];
}`;

const planDefinition = `export interface SkillMutationPlan {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly action: "approve" | "activate" | "deprecate" | "rollback";
  readonly proposalId: string;
  readonly targetState: SkillProposalState;
  readonly approvalEvidence?: string;
  readonly checksum: string;
  readonly createdAt: string;
}`;

const validatePlanSignature =
  "export function validateSkillMutationPlan(value: unknown): SkillMutationPlan {";

const validPlan = {
  schemaVersion: "1",
  id: "plan-1",
  action: "approve",
  proposalId: "alpha",
  targetState: "approved",
  approvalEvidence: "Reviewed",
  checksum: "abc",
  createdAt: "2026-07-26T00:00:00.000Z",
} as const satisfies SkillMutationPlan;

const validPlanSerialized =
  '{"schemaVersion":"1","id":"plan-1","action":"approve","proposalId":"alpha","targetState":"approved","approvalEvidence":"Reviewed","checksum":"abc","createdAt":"2026-07-26T00:00:00.000Z"}';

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

describe("protocol skill mutation and procedural memory (P2.B16 Stage A)", () => {
  it("locks mutation plan and procedural memory extraction structure", async () => {
    const source = readFileSync(indexPath, "utf8");
    const proposalSource = readFileSync(proposalPath, "utf8");
    const evaluationSource = readFileSync(evaluationPath, "utf8");
    const memorySource = readFileSync(memoryPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(proposalSource, proposalPath)).toMatchObject(
      proposalMetrics,
    );
    expect(
      measureProductionSource(evaluationSource, evaluationPath),
    ).toMatchObject(evaluationMetrics);
    expect(existsSync(proposalPath)).toBe(true);
    expect(existsSync(evaluationPath)).toBe(true);
    expect(proposalSource).toContain(planDefinition);
    expect(proposalSource).toContain(validatePlanSignature);
    expect(evaluationSource).toContain(summaryDefinition);
    expect(evaluationSource).toContain(inspectionDefinition);
    expect(proposalSource).toMatch(/^export interface SkillMutationPlan \{/m);
    expect(proposalSource).toMatch(
      /^export function validateSkillMutationPlan\(/m,
    );
    expect(evaluationSource).toMatch(
      /^export interface ProceduralMemorySummary \{/m,
    );
    expect(evaluationSource).toMatch(
      /^export interface ProceduralMemoryInspection \{/m,
    );
    expect(evaluationSource).toContain('from "./skill-proposal.js"');
    expect(proposalSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(evaluationSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(summaryDefinition);
    expect(source).not.toContain(inspectionDefinition);
    expect(source).not.toContain(planDefinition);
    expect(source).not.toContain(validatePlanSignature);
    expect(source).not.toMatch(/^export interface ProceduralMemorySummary \{/m);
    expect(source).not.toMatch(
      /^export interface ProceduralMemoryInspection \{/m,
    );
    expect(source).not.toMatch(/^export interface SkillMutationPlan \{/m);
    expect(source).not.toMatch(/^export function validateSkillMutationPlan\(/m);
    expect(memorySource).toContain(
      "readonly evaluations: readonly SkillEvaluationResult[];",
    );
    expect(memorySource).toContain("readonly outcome?: EvaluationOutcome;");
    expect(source).not.toContain("readonly outcome?: EvaluationOutcome;");
    expect(source).toContain('from "./skill/skill-proposal.js"');
    expect(source).toContain('from "./skill/skill-evaluation.js"');
    expect(source).toContain('export * from "./skill/skill-proposal.js"');
    expect(source).toContain('export * from "./skill/skill-proposal.js"');
    expect(source).toContain('export * from "./skill/skill-evaluation.js"');

    const protocol = await import("@intentloom/protocol");
    expect(typeof protocol.validateSkillMutationPlan).toBe("function");
  });

  it("locks validateSkillMutationPlan through the public API", () => {
    const accepted = validateSkillMutationPlan(validPlan);
    expect(accepted).toStrictEqual(validPlan);
    expect(accepted).not.toBe(validPlan);
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "action",
      "proposalId",
      "targetState",
      "approvalEvidence",
      "checksum",
      "createdAt",
    ]);
    expect(JSON.stringify(accepted)).toBe(validPlanSerialized);
    expect(Buffer.byteLength(JSON.stringify(accepted))).toBe(
      Buffer.byteLength(validPlanSerialized),
    );

    expect(validateSkillMutationPlan({ ...validPlan, extra: 1 })).toStrictEqual(
      validPlan,
    );
    expect(
      validateSkillMutationPlan({
        ...validPlan,
        approvalEvidence: undefined,
      }),
    ).not.toHaveProperty("approvalEvidence");
    expect(
      validateSkillMutationPlan({ ...validPlan, approvalEvidence: "" }),
    ).not.toHaveProperty("approvalEvidence");
    expect(
      validateSkillMutationPlan({ ...validPlan, approvalEvidence: 1 }),
    ).not.toHaveProperty("approvalEvidence");
    expect(
      validateSkillMutationPlan({ ...validPlan, approvalEvidence: " " })
        .approvalEvidence,
    ).toBe(" ");

    for (const action of [
      "approve",
      "activate",
      "deprecate",
      "rollback",
    ] as const) {
      expect(validateSkillMutationPlan({ ...validPlan, action }).action).toBe(
        action,
      );
    }
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          targetState: "not-a-state",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid targetState: not-a-state",
    });
    for (const targetState of [
      "proposed",
      "under-review",
      "approved",
      "rejected",
      "active",
      "deprecated",
      "archived",
      "superseded",
      "rolled-back",
    ] as const) {
      expect(
        validateSkillMutationPlan({ ...validPlan, targetState }).targetState,
      ).toBe(targetState);
    }
    expect(
      validateSkillMutationPlan({
        ...validPlan,
        action: "approve",
        targetState: "deprecated",
      }),
    ).toMatchObject({
      action: "approve",
      targetState: "deprecated",
    });
    expect(
      validateSkillMutationPlan({ ...validPlan, checksum: "abc" }).checksum,
    ).toBe("abc");

    expect(thrownProtocolError(() => validateSkillMutationPlan(null))).toEqual({
      code: -32602,
      message: "skill mutation plan must be an object",
    });
    expect(thrownProtocolError(() => validateSkillMutationPlan({}))).toEqual({
      code: -32602,
      message: "unsupported skill mutation plan schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ schemaVersion: "2" }),
      ),
    ).toEqual({
      code: -32602,
      message: "unsupported skill mutation plan schema version",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ schemaVersion: "1" }),
      ),
    ).toEqual({
      code: -32602,
      message: "action must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, action: "delete" }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid action: delete",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          action: "nope",
          targetState: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid action: nope",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, action: " " }),
      ),
    ).toEqual({
      code: -32602,
      message: "invalid action:  ",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, targetState: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "targetState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          targetState: "",
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "targetState must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, id: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          id: "",
          proposalId: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "id must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, proposalId: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "proposalId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          proposalId: "",
          checksum: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "proposalId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, checksum: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "checksum must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({
          ...validPlan,
          checksum: "",
          createdAt: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "checksum must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillMutationPlan({ ...validPlan, createdAt: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "createdAt must be a non-empty string",
    });
  });
});
