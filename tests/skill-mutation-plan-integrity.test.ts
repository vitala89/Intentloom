import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  applySkillMutationPlan,
  createMemoryFileSystem,
  createSkillProposal,
  getSkillProposal,
  prepareSkillMutationPlan,
  type FileSystem,
} from "@intentloom/application";
import type {
  SkillEvaluationResult,
  SkillMutationPlan,
} from "@intentloom/protocol";

const legacyFixture = JSON.parse(
  readFileSync(
    "tests/fixtures/skill-mutation/legacy-prepared-plan.v1.json",
    "utf8",
  ),
) as {
  plan: SkillMutationPlan;
  payload: string;
  expectedChecksum: string;
};

const protocolSource = readFileSync(
  "packages/protocol/src/skill/skill-proposal.ts",
  "utf8",
);
const mutationSource = readFileSync(
  "packages/application/src/skills/skill-mutation.ts",
  "utf8",
);
const checksumSource = readFileSync(
  "packages/application/src/skills/skill-mutation-checksum.ts",
  "utf8",
);

function proposalInput(
  id: string,
  overrides: Record<string, unknown> = {},
): Parameters<typeof createSkillProposal>[0] {
  return {
    id,
    name: `${id}-name`,
    version: "1.0.0",
    sourceTaskIds: ["task-1"],
    observedPattern: "Repeated procedure",
    confidence: 0.8,
    uncertainty: "Low",
    requestedCapabilities: ["read"],
    supportedProfiles: ["api"],
    validationExpectations: ["Tests pass"],
    privacyImpact: "None",
    trustClass: "agent-generated",
    content: "abcd",
    ...overrides,
  };
}

function evaluationRecord(
  id: string,
  overrides: Partial<SkillEvaluationResult> = {},
): SkillEvaluationResult {
  return {
    schemaVersion: "1",
    id,
    skillId: "alpha-name",
    proposalId: "alpha",
    outcome: "passed",
    passed: true,
    contextCost: 1,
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
    evaluatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function storeEvaluation(
  fs: ReturnType<typeof createMemoryFileSystem>,
  record: SkillEvaluationResult,
): void {
  fs.files.set(
    `/project/.aif/memory/evaluations/${record.id}.json`,
    `${JSON.stringify(record, null, 2)}\n`,
  );
}

function independentChecksum(plan: {
  id: string;
  action: string;
  proposalId: string;
  targetState: string;
  approvalEvidence?: string;
}): string {
  return createHash("sha256")
    .update(
      `${plan.id}:${plan.action}:${plan.proposalId}:${plan.targetState}:${plan.approvalEvidence ?? ""}`,
    )
    .digest("hex");
}

function recordingFileSystem(
  fs: ReturnType<typeof createMemoryFileSystem>,
): FileSystem & { writes: string[]; mkdirs: string[] } {
  const writes: string[] = [];
  const mkdirs: string[] = [];
  return {
    writes,
    mkdirs,
    exists: (path) => fs.exists(path),
    read: (path) => fs.read(path),
    async write(path, content) {
      writes.push(path);
      await fs.write(path, content);
    },
    async mkdir(path) {
      mkdirs.push(path);
      await fs.mkdir(path);
    },
    remove: (path) => fs.remove(path),
    list: (path) => fs.list(path),
    realpath: (path) => fs.realpath(path),
    isSymbolicLink: (path) => fs.isSymbolicLink(path),
  };
}

async function seedProposal(
  fs: ReturnType<typeof createMemoryFileSystem>,
  id = "alpha",
): Promise<void> {
  await createSkillProposal(proposalInput(id), { root: "/project" }, fs);
}

async function expectRejectedWithoutSideEffects(
  plan: unknown,
  fs: ReturnType<typeof createMemoryFileSystem>,
  message: string,
): Promise<void> {
  const beforeFiles = [...fs.files.entries()];
  const recording = recordingFileSystem(fs);
  await expect(
    applySkillMutationPlan(plan, { root: "/project" }, recording),
  ).rejects.toThrow(message);
  expect(recording.writes).toEqual([]);
  expect(recording.mkdirs).toEqual([]);
  expect([...fs.files.entries()]).toEqual(beforeFiles);
  expect(
    [...fs.files.keys()].some((path) =>
      path.replaceAll("\\", "/").includes("/.aif/memory/mutations/"),
    ),
  ).toBe(false);
}

describe("Skill mutation plan integrity", () => {
  it("keeps Protocol free of a cryptographic dependency", () => {
    expect(protocolSource).not.toMatch(/node:crypto|from ["']crypto["']/);
    expect(protocolSource).toContain("invalid targetState:");
  });

  it("uses one Application checksum function for prepare and apply", () => {
    expect(mutationSource).toContain("computeSkillMutationPlanChecksum");
    expect(mutationSource).not.toContain("createHash");
    expect(checksumSource).toContain(
      '${plan.id}:${plan.action}:${plan.proposalId}:${plan.targetState}:${plan.approvalEvidence ?? ""}',
    );
  });

  it("applies a valid legacy plan whose checksum matches the independent fixture", async () => {
    const fs = createMemoryFileSystem();
    await seedProposal(fs);
    expect(legacyFixture.plan.checksum).toBe(legacyFixture.expectedChecksum);
    expect(independentChecksum(legacyFixture.plan)).toBe(
      legacyFixture.expectedChecksum,
    );
    expect(
      `${legacyFixture.plan.id}:${legacyFixture.plan.action}:${legacyFixture.plan.proposalId}:${legacyFixture.plan.targetState}:${legacyFixture.plan.approvalEvidence}`,
    ).toBe(legacyFixture.payload);

    const applied = await applySkillMutationPlan(
      legacyFixture.plan,
      { root: "/project" },
      fs,
    );
    expect(applied.state).toBe("deprecated");
    expect(
      JSON.parse(
        await fs.read(
          resolve("/project", ".aif/memory/mutations/plan-legacy-1.json"),
        ),
      ),
    ).toEqual(legacyFixture.plan);
  });

  it("applies each prepare action mapping when gates pass", async () => {
    const mappings = [
      ["approve", "approved"],
      ["activate", "active"],
      ["deprecate", "deprecated"],
      ["rollback", "rolled-back"],
    ] as const;

    for (const [action, targetState] of mappings) {
      const fs = createMemoryFileSystem();
      await seedProposal(fs, action);
      storeEvaluation(
        fs,
        evaluationRecord(`eval-${action}`, {
          proposalId: action,
          skillId: `${action}-name`,
        }),
      );
      const before = [...fs.files.keys()];
      const plan = await prepareSkillMutationPlan(
        {
          root: "/project",
          action,
          proposalId: action,
          approvalEvidence: "Reviewed",
        },
        fs,
      );
      expect([...fs.files.keys()]).toEqual(before);
      expect(plan.targetState).toBe(targetState);
      expect(plan.checksum).toBe(independentChecksum(plan));
      const applied = await applySkillMutationPlan(
        plan,
        { root: "/project" },
        fs,
      );
      expect(applied.state).toBe(targetState);
    }
  });

  it("rejects tampered covered fields and unknown targetState with zero writes", async () => {
    const fs = createMemoryFileSystem();
    await seedProposal(fs);
    storeEvaluation(fs, evaluationRecord("eval-pass"));
    const plan = await prepareSkillMutationPlan(
      {
        root: "/project",
        action: "approve",
        proposalId: "alpha",
        approvalEvidence: "Reviewed",
      },
      fs,
    );

    await expectRejectedWithoutSideEffects(
      { ...plan, checksum: "tampered" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, approvalEvidence: "Changed" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, proposalId: "other" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, id: "plan-other" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, action: "deprecate" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, targetState: "deprecated" },
      fs,
      "skill mutation plan checksum mismatch",
    );
    await expectRejectedWithoutSideEffects(
      { ...plan, targetState: "not-a-state" },
      fs,
      "invalid targetState: not-a-state",
    );
    expect(
      (await getSkillProposal("alpha", { root: "/project" }, fs))?.state,
    ).toBe("proposed");
  });

  it("rejects an action-to-state mismatch even when the checksum matches", async () => {
    const fs = createMemoryFileSystem();
    await seedProposal(fs);
    storeEvaluation(fs, evaluationRecord("eval-pass"));
    const plan = await prepareSkillMutationPlan(
      {
        root: "/project",
        action: "approve",
        proposalId: "alpha",
        approvalEvidence: "Reviewed",
      },
      fs,
    );
    const mismatched: SkillMutationPlan = {
      ...plan,
      action: "approve",
      targetState: "deprecated",
      checksum: independentChecksum({
        ...plan,
        action: "approve",
        targetState: "deprecated",
      }),
    };
    await expectRejectedWithoutSideEffects(
      mismatched,
      fs,
      "skill mutation plan action approve does not match targetState deprecated",
    );
    expect(
      (await getSkillProposal("alpha", { root: "/project" }, fs))?.state,
    ).toBe("proposed");
  });

  it("still requires approval evidence and a passing evaluation after a matching checksum", async () => {
    const fs = createMemoryFileSystem();
    await seedProposal(fs);
    const withoutEvidence = await prepareSkillMutationPlan(
      { root: "/project", action: "approve", proposalId: "alpha" },
      fs,
    );
    expect(withoutEvidence.checksum).toBe(independentChecksum(withoutEvidence));
    await expectRejectedWithoutSideEffects(
      withoutEvidence,
      fs,
      "Transitioning proposal alpha to approved requires non-empty approvalEvidence",
    );

    const withEvidence = await prepareSkillMutationPlan(
      {
        root: "/project",
        action: "activate",
        proposalId: "alpha",
        approvalEvidence: "Reviewed",
      },
      fs,
    );
    await expectRejectedWithoutSideEffects(
      withEvidence,
      fs,
      "Activation blocked: skill proposal alpha has no evaluation records",
    );
    expect(
      (await getSkillProposal("alpha", { root: "/project" }, fs))?.state,
    ).toBe("proposed");
  });

  it("rejects approve and activate when a valid-checksum plan meets a failed or unsafe evaluation", async () => {
    const cases = [
      {
        action: "approve" as const,
        outcome: "ambiguous" as const,
        passed: false,
        securityPass: true,
      },
      {
        action: "activate" as const,
        outcome: "ambiguous" as const,
        passed: false,
        securityPass: true,
      },
      {
        action: "approve" as const,
        outcome: "unsafe" as const,
        passed: false,
        securityPass: false,
      },
      {
        action: "activate" as const,
        outcome: "unsafe" as const,
        passed: false,
        securityPass: false,
      },
    ];

    for (const testCase of cases) {
      const fs = createMemoryFileSystem();
      await seedProposal(fs);
      storeEvaluation(
        fs,
        evaluationRecord(`eval-${testCase.action}-${testCase.outcome}`, {
          outcome: testCase.outcome,
          passed: testCase.passed,
          securityPass: testCase.securityPass,
        }),
      );
      const plan = await prepareSkillMutationPlan(
        {
          root: "/project",
          action: testCase.action,
          proposalId: "alpha",
          approvalEvidence: "Reviewed",
        },
        fs,
      );
      expect(plan.checksum).toBe(independentChecksum(plan));
      await expectRejectedWithoutSideEffects(
        plan,
        fs,
        `Activation blocked: skill proposal alpha evaluation outcome is ${testCase.outcome}`,
      );
      expect(
        (await getSkillProposal("alpha", { root: "/project" }, fs))?.state,
      ).toBe("proposed");
    }
  });
});
