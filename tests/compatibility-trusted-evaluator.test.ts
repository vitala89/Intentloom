import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { REQUIRED_COMPATIBILITY_JOBS } from "../scripts/compatibility-verification-policy.mjs";
import { fetchAllWorkflowJobs } from "../scripts/compatibility-github-pagination.mjs";
import { extractWorkflowCommandContract } from "../scripts/compatibility-command-contract.mjs";
import {
  detectSpoofedAggregate,
  evaluateTrustedCompatibility,
} from "../scripts/compatibility-trusted-evaluator.mjs";
import { evaluateLatestRequiredJobs } from "../scripts/compatibility-trusted-jobs.mjs";
import {
  parseJobMatrix,
  stepApplies,
} from "../scripts/compatibility-trusted-steps.mjs";
import { verifyShaBinding } from "../scripts/compatibility-trusted-binding.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const workflowYaml = readFileSync(
  `${repoRoot}/.github/workflows/compatibility.yml`,
  "utf8",
);
const packageJson = readFileSync(`${repoRoot}/package.json`, "utf8");
const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const SAMPLE_BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SAMPLE_MERGE = "dddddddddddddddddddddddddddddddddddddddd";
const SAMPLE_REPO = "vitala89/Intentloom";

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

function successfulSteps(jobName: string) {
  const contract =
    extractWorkflowCommandContract(workflowYaml).byName.get(jobName);
  const matrix = parseJobMatrix(jobName);
  return (contract?.steps ?? []).map(
    (step: { name: string; uses: string; run: string; if: string }) => ({
      name: step.name || (step.uses ? `Run ${step.uses}` : `Run ${step.run}`),
      status: "completed",
      conclusion: stepApplies(step.if, matrix) ? "success" : "skipped",
    }),
  );
}

function successfulJobs(runAttempt: number | string = 1) {
  return REQUIRED_COMPATIBILITY_JOBS.map((name) => ({
    name,
    status: "completed",
    conclusion: "success",
    run_attempt: runAttempt,
    head_sha: SAMPLE_HEAD,
    run_id: 42,
    runner_id: 7,
    labels: [parseJobMatrix(name)?.os],
    steps: successfulSteps(name),
  }));
}

function workflowRun(overrides: Record<string, unknown> = {}) {
  return {
    id: 42,
    name: "Compatibility",
    path: ".github/workflows/compatibility.yml",
    event: "pull_request",
    run_attempt: 1,
    conclusion: "success",
    workflow_id: 313016448,
    repository: { full_name: SAMPLE_REPO },
    head_repository: { full_name: SAMPLE_REPO },
    ...overrides,
  };
}

function evaluate(overrides: Record<string, unknown> = {}) {
  const files = configFiles();
  return evaluateTrustedCompatibility({
    event: "pull_request",
    repository: SAMPLE_REPO,
    headRepository: SAMPLE_REPO,
    runId: "42",
    runAttempt: "1",
    workflowId: 313016448,
    workflowRun: workflowRun(),
    headSha: SAMPLE_HEAD,
    baseSha: SAMPLE_BASE,
    mergeSha: SAMPLE_MERGE,
    mergeParents: [SAMPLE_BASE, SAMPLE_HEAD],
    currentPullHeadSha: SAMPLE_HEAD,
    currentPullBaseSha: SAMPLE_BASE,
    currentPullMergeSha: SAMPLE_MERGE,
    jobs: successfulJobs(),
    classification: {
      executionPolicy: "full",
      reducedModeActive: false,
      twoCellExecutionActive: false,
      eventClass: "platform_sensitive",
      expectedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
      enforcedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
      proposedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    },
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

describe("evaluateTrustedCompatibility", () => {
  it("keeps a pull-request run diagnostic-only without independent merge provenance", () => {
    const result = evaluate();
    expect(result.ok).toBe(false);
    expect(result.verified).toBe(false);
    expect(result.diagnosticOnly).toBe(true);
    expect(result.required).toBe(false);
    expect(result.reducedModeActive).toBe(false);
    expect(result.errors).toContain(
      "pull request merge provenance lacks independent authoritative evidence",
    );
  });

  it("accepts a bound successful push evaluation with matching commands", () => {
    const result = evaluate({
      event: "push",
      workflowRun: workflowRun({ event: "push" }),
      mergeSha: SAMPLE_HEAD,
      mergeParents: [],
      currentPullHeadSha: undefined,
      currentPullBaseSha: undefined,
      currentPullMergeSha: undefined,
    });
    expect(result.ok).toBe(true);
    expect(result.verified).toBe(true);
    expect(result.diagnosticOnly).toBe(false);
  });

  it("rejects a Compatibility run from another workflow path", () => {
    const result = evaluate({
      workflowRun: workflowRun({ path: ".github/workflows/codeql.yml" }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors).toContain("workflow path mismatch");
  });

  it("rejects skipped required jobs even when GitHub reports Success", () => {
    const jobs = successfulJobs();
    jobs[0] = { ...jobs[0], conclusion: "skipped" };
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(
      result.errors.some((error) => error.includes("unexpectedly skipped")),
    ).toBe(true);
  });

  it("rejects stale job evidence from another head or run", () => {
    const jobs = successfulJobs();
    jobs[1] = { ...jobs[1], head_sha: SAMPLE_BASE };
    expect(evaluate({ jobs }).ok).toBe(false);
    const otherRun = successfulJobs();
    otherRun[2] = { ...otherRun[2], run_id: 99 };
    expect(evaluate({ jobs: otherRun }).ok).toBe(false);
  });

  it("accepts a partial rerun whose latest snapshot keeps earlier successful cells", () => {
    const jobs = successfulJobs(1);
    jobs[5] = { ...jobs[5], run_attempt: 2 };
    const result = evaluate({
      runAttempt: "2",
      workflowRun: workflowRun({ run_attempt: 2 }),
      jobs,
    });
    expect(result.errors.some((error) => error.includes("stale"))).toBe(false);
    expect(
      result.errors.filter(
        (error) =>
          error !==
          "pull request merge provenance lacks independent authoritative evidence",
      ),
    ).toEqual([]);
  });

  it("rejects cancelled Compatibility conclusions and runner_id 0 jobs", () => {
    expect(
      evaluate({ workflowRun: workflowRun({ conclusion: "cancelled" }) }).ok,
    ).toBe(false);
    const jobs = successfulJobs();
    jobs[0] = { ...jobs[0], runner_id: 0 };
    expect(evaluate({ jobs }).ok).toBe(false);
  });

  it("rejects a merge commit whose parents are not the bound base and head", () => {
    const result = evaluate({
      mergeParents: [SAMPLE_BASE, SAMPLE_MERGE],
    });
    expect(result.ok).toBe(false);
  });

  it("rejects a moved pull-request head", () => {
    expect(
      evaluate({
        currentPullHeadSha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      }).ok,
    ).toBe(false);
  });

  it("rejects stale evidence after the base or current merge commit moved", () => {
    expect(
      evaluate({
        currentPullBaseSha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
      }).ok,
    ).toBe(false);
    expect(
      evaluate({
        currentPullMergeSha: "ffffffffffffffffffffffffffffffffffffffff",
      }).ok,
    ).toBe(false);
  });

  it("rejects continue-on-error, checkout ref, action input, env, or runner changes", () => {
    expect(
      evaluate({
        testedWorkflowYaml: workflowYaml.replace(
          "      - name: Test\n        if: matrix.os != 'ubuntu-latest' || matrix.node != 22\n        run: pnpm test",
          "      - name: Test\n        if: matrix.os != 'ubuntu-latest' || matrix.node != 22\n        continue-on-error: true\n        run: pnpm test",
        ),
      }).ok,
    ).toBe(false);
    expect(
      evaluate({
        testedWorkflowYaml: workflowYaml.replace(
          "      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n      - uses: pnpm/action-setup@ea17c68df8912ef543352723c149a84f56e3d413 # v6.1.0\n        with:\n          version: 10.12.4\n      - uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n        with:\n          node-version: ${{ matrix.node }}",
          "      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1\n        with:\n          ref: ${{ github.event.pull_request.head.sha }}\n      - uses: pnpm/action-setup@ea17c68df8912ef543352723c149a84f56e3d413 # v6.1.0\n        with:\n          version: 10.12.4\n      - uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n        with:\n          node-version: ${{ matrix.node }}",
        ),
      }).ok,
    ).toBe(false);
    expect(
      evaluate({
        testedWorkflowYaml: workflowYaml.replace(
          "          cache: pnpm\n      - run: pnpm install --frozen-lockfile\n      - run: pnpm typecheck\n      # CI-O1",
          "          cache: pnpm\n      - run: pnpm install --frozen-lockfile\n        env:\n          npm_config_ignore_scripts: true\n      - run: pnpm typecheck\n      # CI-O1",
        ),
      }).ok,
    ).toBe(false);
    expect(
      evaluate({
        testedWorkflowYaml: workflowYaml.replace(
          "        os: [ubuntu-latest, windows-latest]",
          "        os: [ubuntu-latest, ubuntu-latest]",
        ),
      }).ok,
    ).toBe(false);
  });

  it("rejects a successful job whose mandatory step is missing, failed, or skipped", () => {
    const missing = successfulJobs();
    missing[0] = { ...missing[0], steps: missing[0].steps.slice(1) };
    expect(evaluate({ jobs: missing }).ok).toBe(false);

    const failed = successfulJobs();
    const failedSteps = [...failed[2].steps];
    const testIndex = failedSteps.findIndex((step) => step.name === "Test");
    failedSteps[testIndex] = {
      ...failedSteps[testIndex],
      conclusion: "failure",
    };
    failed[2] = { ...failed[2], steps: failedSteps };
    expect(evaluate({ jobs: failed }).ok).toBe(false);

    const skipped = successfulJobs();
    const skippedSteps = [...skipped[2].steps];
    const skippedIndex = skippedSteps.findIndex((step) => step.name === "Test");
    skippedSteps[skippedIndex] = {
      ...skippedSteps[skippedIndex],
      conclusion: "skipped",
    };
    skipped[2] = { ...skipped[2], steps: skippedSteps };
    expect(evaluate({ jobs: skipped }).ok).toBe(false);
  });

  it("rejects a missing required Compatibility job", () => {
    expect(evaluate({ jobs: successfulJobs().slice(1) }).ok).toBe(false);
  });

  it("rejects no-op workflow commands behind preserved names", () => {
    const weakened = workflowYaml.replace(
      "      - run: pnpm test\n",
      "      - run: true\n",
    );
    expect(evaluate({ testedWorkflowYaml: weakened }).ok).toBe(false);
  });

  it("reports unverified when artifact evidence is missing", () => {
    const result = evaluate({ artifactEvidence: undefined });
    expect(result.ok).toBe(false);
    expect(result.verified).toBe(false);
    expect(result.errors).toContain("artifact evidence is unverified");
  });
});

describe("evaluateLatestRequiredJobs", () => {
  it("rejects an observed unnamed command that is not in the contract", () => {
    const jobs = successfulJobs();
    jobs[4] = {
      ...jobs[4],
      steps: [{ name: "Run true" }],
    };
    const result = evaluateLatestRequiredJobs({
      jobs,
      headSha: SAMPLE_HEAD,
      runId: 42,
      runAttempt: 1,
      commandContracts: new Map([
        [
          "macos-latest / Node 22",
          { steps: [{ uses: "", run: "pnpm test", if: "" }] },
        ],
      ]),
    });
    expect(result.ok).toBe(false);
  });
});

describe("verifyShaBinding", () => {
  it("requires two merge parents for pull-request evaluation", () => {
    expect(
      verifyShaBinding({
        event: "pull_request",
        headSha: SAMPLE_HEAD,
        baseSha: SAMPLE_BASE,
        mergeSha: SAMPLE_MERGE,
        mergeParents: [SAMPLE_BASE],
      }).ok,
    ).toBe(false);
  });
});

describe("detectSpoofedAggregate", () => {
  it("rejects a same-named Compatibility aggregate check run on the evaluation commit", () => {
    expect(
      detectSpoofedAggregate({
        checkRuns: [
          { name: "Compatibility aggregate", app: { slug: "github-actions" } },
        ],
      }).ok,
    ).toBe(false);
  });

  it("rejects a Compatibility aggregate status from a non-Actions creator", () => {
    expect(
      detectSpoofedAggregate({
        statuses: [
          {
            context: "Compatibility aggregate",
            creator: { login: "attacker" },
          },
        ],
      }).ok,
    ).toBe(false);
  });
});

async function emptyJobsPage() {
  return {
    ok: true,
    json: async () => ({ total_count: 4, jobs: [] }),
  };
}

describe("fetchAllWorkflowJobs", () => {
  it("pages until total_count is complete", async () => {
    const pages = [
      { total_count: 3, jobs: [{ name: "a" }, { name: "b" }] },
      { total_count: 3, jobs: [{ name: "c" }] },
    ];
    const fetchImpl = async (url: string) => {
      const page = Number(new URL(url).searchParams.get("page"));
      return {
        ok: true,
        json: async () => pages[page - 1],
      };
    };
    const result = await fetchAllWorkflowJobs({
      fetchImpl: fetchImpl as unknown as typeof fetch,
      apiUrl: "https://api.github.com",
      repository: SAMPLE_REPO,
      runId: "42",
      token: "token",
      perPage: 2,
    });
    expect(result.jobs).toHaveLength(3);
    expect(result.pages).toBe(2);
  });

  it("fails closed when pagination ends before total_count", async () => {
    await expect(
      fetchAllWorkflowJobs({
        fetchImpl: emptyJobsPage as unknown as typeof fetch,
        repository: SAMPLE_REPO,
        runId: "42",
        token: "token",
      }),
    ).rejects.toThrow(/pagination ended before total_count/u);
  });
});
