import { describe, expect, it } from "vitest";
import { evaluateAggregateGate } from "../scripts/compatibility-aggregate-gate.mjs";
import { buildChangeImpactDecision } from "../scripts/compatibility-change-impact.mjs";
import { evaluateTrustedCompatibility } from "../scripts/compatibility-trusted-evaluator.mjs";
import {
  DEVELOPMENT_COMPATIBILITY_JOBS,
  REQUIRED_COMPATIBILITY_JOBS,
} from "../scripts/compatibility-verification-policy.mjs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { extractWorkflowCommandContract } from "../scripts/compatibility-command-contract.mjs";
import {
  parseJobMatrix,
  stepApplies,
} from "../scripts/compatibility-trusted-steps.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const workflowYaml = readFileSync(
  `${repoRoot}/.github/workflows/compatibility.yml`,
  "utf8",
);
const packageJson = readFileSync(`${repoRoot}/package.json`, "utf8");
const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const SAMPLE_BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SAMPLE_REPO = "vitala89/Intentloom";

function successfulJobs() {
  return REQUIRED_COMPATIBILITY_JOBS.map((name) => ({
    name,
    status: "completed",
    conclusion: "success",
    run_attempt: 1,
    head_sha: SAMPLE_HEAD,
    run_id: 42,
  }));
}

function developmentImpact(overrides: Record<string, unknown> = {}) {
  return {
    ...buildChangeImpactDecision({
      event: "pull_request",
      baseSha: SAMPLE_BASE,
      headSha: SAMPLE_HEAD,
      runId: "42",
      runAttempt: "1",
      repository: SAMPLE_REPO,
      paths: ["docs/guides/a.md"],
    }),
    ...overrides,
  };
}

function evaluateGate(overrides: Record<string, unknown> = {}) {
  return evaluateAggregateGate({
    jobs: successfulJobs(),
    headSha: SAMPLE_HEAD,
    runId: "42",
    runAttempt: "1",
    repository: SAMPLE_REPO,
    changeImpact: developmentImpact(),
    ...overrides,
  });
}

function configFiles() {
  return {
    "pnpm-lock.yaml": readFileSync(`${repoRoot}/pnpm-lock.yaml`, "utf8"),
    "vitest.config.ts": readFileSync(`${repoRoot}/vitest.config.ts`, "utf8"),
    "scripts/vitest-projects.mjs": readFileSync(
      `${repoRoot}/scripts/vitest-projects.mjs`,
      "utf8",
    ),
    "scripts/workspace-source-aliases.mjs": readFileSync(
      `${repoRoot}/scripts/workspace-source-aliases.mjs`,
      "utf8",
    ),
    "scripts/coverage-thresholds.json": readFileSync(
      `${repoRoot}/scripts/coverage-thresholds.json`,
      "utf8",
    ),
  };
}

function successfulTrustedJobs() {
  return REQUIRED_COMPATIBILITY_JOBS.map((name) => {
    const contract =
      extractWorkflowCommandContract(workflowYaml).byName.get(name);
    const matrix = parseJobMatrix(name);
    return {
      name,
      status: "completed",
      conclusion: "success",
      run_attempt: 1,
      head_sha: SAMPLE_HEAD,
      run_id: 42,
      runner_id: 7,
      labels: [parseJobMatrix(name)?.os],
      steps: (contract?.steps ?? []).map(
        (step: { name: string; uses: string; run: string; if: string }) => ({
          name:
            step.name || (step.uses ? `Run ${step.uses}` : `Run ${step.run}`),
          status: "completed",
          conclusion: stepApplies(step.if, matrix) ? "success" : "skipped",
        }),
      ),
    };
  });
}

function evaluateTrusted(overrides: Record<string, unknown> = {}) {
  const files = configFiles();
  return evaluateTrustedCompatibility({
    event: "push",
    repository: SAMPLE_REPO,
    headRepository: SAMPLE_REPO,
    runId: "42",
    runAttempt: "1",
    workflowId: 313016448,
    workflowRun: {
      id: 42,
      name: "Compatibility",
      path: ".github/workflows/compatibility.yml",
      event: "push",
      run_attempt: 1,
      conclusion: "success",
      workflow_id: 313016448,
      repository: { full_name: SAMPLE_REPO },
      head_repository: { full_name: SAMPLE_REPO },
    },
    headSha: SAMPLE_HEAD,
    baseSha: SAMPLE_BASE,
    mergeSha: SAMPLE_HEAD,
    mergeParents: [],
    jobs: successfulTrustedJobs(),
    classification: developmentImpact({ event: "push" }),
    trustedWorkflowYaml: workflowYaml,
    testedWorkflowYaml: workflowYaml,
    trustedPackageJson: packageJson,
    testedPackageJson: packageJson,
    trustedConfigFiles: files,
    testedConfigFiles: files,
    checkRuns: [],
    statuses: [],
    artifactEvidence: { ok: true, verified: true, errors: [] },
    ...overrides,
  });
}

describe("shadow classification cannot bypass required jobs", () => {
  it("still requires all six jobs when the shadow class is development", () => {
    const result = evaluateGate();
    expect(result.ok).toBe(true);
    expect(result.eventClass).toBe("development");
    expect(result.proposedCompatibilityJobs).toEqual([
      ...DEVELOPMENT_COMPATIBILITY_JOBS,
    ]);
    expect(result.enforcedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
    expect(result.jobResults).toHaveLength(6);
    expect(result.twoCellExecutionActive).toBe(false);
  });

  it("fails a development shadow class when a Windows or macOS job is missing", () => {
    for (const missing of [
      "windows-latest / Node 22",
      "windows-latest / Node 24",
      "macos-latest / Node 22",
      "macos-latest / Node 24",
    ]) {
      const result = evaluateGate({
        jobs: successfulJobs().filter((job) => job.name !== missing),
      });
      expect(result.ok).toBe(false);
      expect(result.errors.join("\n")).toMatch(/missing required/i);
    }
  });

  it("rejects evidence that copies the proposed development set into enforcement", () => {
    const result = evaluateGate({
      changeImpact: developmentImpact({
        expectedCompatibilityJobs: [...DEVELOPMENT_COMPATIBILITY_JOBS],
        enforcedCompatibilityJobs: [...DEVELOPMENT_COMPATIBILITY_JOBS],
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/canonical|six/i);
  });

  it("rejects an activated two-cell flag even when all six jobs succeeded", () => {
    const result = evaluateGate({
      changeImpact: developmentImpact({ twoCellExecutionActive: true }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/two-cell/i);
  });

  it("still fails a cancelled macOS job on a development shadow class", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "cancelled", runner_id: 0 }
        : job,
    );
    const result = evaluateGate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/cancelled/i);
  });
});

describe("trusted evaluator shadow recording", () => {
  it("records the development proposal and still enforces six jobs", () => {
    const result = evaluateTrusted();
    expect(result.ok).toBe(true);
    expect(result.eventClass).toBe("development");
    expect(result.proposedCompatibilityJobs).toEqual([
      ...DEVELOPMENT_COMPATIBILITY_JOBS,
    ]);
    expect(result.expectedJobs).toEqual([...REQUIRED_COMPATIBILITY_JOBS]);
    expect(result.enforcedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
    expect(result.twoCellExecutionActive).toBe(false);
    expect(result.required).toBe(false);
  });

  it("rejects a development verdict that omits a required Windows job", () => {
    const result = evaluateTrusted({
      jobs: successfulTrustedJobs().filter(
        (job) => job.name !== "windows-latest / Node 24",
      ),
    });
    expect(result.ok).toBe(false);
  });

  it("rejects pull-request shadow output that tries to authorize cheaper jobs", () => {
    const result = evaluateTrusted({
      classification: developmentImpact({
        event: "push",
        expectedCompatibilityJobs: [...DEVELOPMENT_COMPATIBILITY_JOBS],
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /canonical|missing canonical|six/i,
    );
  });

  it("rejects two-cell activation in trusted classification", () => {
    const result = evaluateTrusted({
      classification: developmentImpact({
        event: "push",
        twoCellExecutionActive: true,
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/two-cell/i);
  });

  it("rejects contradictory development evidence through shared schema validation", () => {
    const forged = developmentImpact({
      event: "push",
      changedPaths: ["tests/example.test.ts"],
      reducedPaths: ["docs/guides/a.md"],
      fullPaths: [],
    });
    const result = evaluateTrusted({ classification: forged });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /tests or non-allowlisted|docs-only/i,
    );
  });

  it("rejects a platform-sensitive tests change recorded as development", () => {
    const testsImpact = buildChangeImpactDecision({
      event: "push",
      baseSha: SAMPLE_BASE,
      headSha: SAMPLE_HEAD,
      runId: "42",
      runAttempt: "1",
      repository: SAMPLE_REPO,
      paths: ["tests/example.test.ts"],
    });
    expect(testsImpact.eventClass).toBe("platform_sensitive");
    const forged = {
      ...testsImpact,
      eventClass: "development",
      riskClass: "reduced_candidate",
      proposedCompatibilityJobs: [...DEVELOPMENT_COMPATIBILITY_JOBS],
    };
    const result = evaluateTrusted({ classification: forged });
    expect(result.ok).toBe(false);
  });
});
