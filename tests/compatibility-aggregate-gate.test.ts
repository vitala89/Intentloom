import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  evaluateAggregateGate,
  extractCompatibilityJobs,
  parseJobsJson,
  validateChangeImpactEvidence,
} from "../scripts/compatibility-aggregate-gate.mjs";
import { buildChangeImpactDecision } from "../scripts/compatibility-change-impact.mjs";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  validateCanonicalExpectedJobs,
} from "../scripts/compatibility-verification-policy.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const scriptPath = join(
  repoRoot,
  "scripts",
  "compatibility-aggregate-gate.mjs",
);
const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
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

function shadowImpact(overrides: Record<string, unknown> = {}) {
  return buildChangeImpactDecision({
    event: "pull_request",
    baseSha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    headSha: SAMPLE_HEAD,
    runId: "42",
    runAttempt: "1",
    repository: SAMPLE_REPO,
    paths: ["docs/guides/a.md"],
    ...overrides,
  });
}

function evaluate(overrides: Record<string, unknown> = {}) {
  return evaluateAggregateGate({
    jobs: successfulJobs(),
    headSha: SAMPLE_HEAD,
    runId: "42",
    runAttempt: "1",
    repository: SAMPLE_REPO,
    changeImpact: shadowImpact(),
    ...overrides,
  });
}

describe("validateCanonicalExpectedJobs", () => {
  it("accepts only the exact canonical six-job set", () => {
    expect(
      validateCanonicalExpectedJobs([...REQUIRED_COMPATIBILITY_JOBS]).ok,
    ).toBe(true);
  });

  it("rejects empty, partial, duplicated, and unknown expected job sets", () => {
    expect(validateCanonicalExpectedJobs([]).ok).toBe(false);
    expect(
      validateCanonicalExpectedJobs(REQUIRED_COMPATIBILITY_JOBS.slice(0, 3)).ok,
    ).toBe(false);
    expect(
      validateCanonicalExpectedJobs([
        ...REQUIRED_COMPATIBILITY_JOBS,
        REQUIRED_COMPATIBILITY_JOBS[0],
      ]).ok,
    ).toBe(false);
    expect(
      validateCanonicalExpectedJobs([
        ...REQUIRED_COMPATIBILITY_JOBS.slice(0, 5),
        "not-a-real-job",
      ]).ok,
    ).toBe(false);
  });
});

describe("extractCompatibilityJobs", () => {
  it("keeps only the six required Compatibility job names", () => {
    const jobs = [
      ...successfulJobs(),
      {
        name: "Change impact (shadow)",
        status: "completed",
        conclusion: "success",
      },
      { name: "Analyze (actions)", status: "completed", conclusion: "success" },
    ];
    const extracted = extractCompatibilityJobs(jobs);
    expect([...extracted.byName.keys()].toSorted()).toEqual(
      [...REQUIRED_COMPATIBILITY_JOBS].toSorted(),
    );
    expect(extracted.errors).toEqual([]);
  });

  it("does not treat Desktop SEA names as Compatibility substitutes", () => {
    const jobs = [
      {
        name: "ubuntu-latest / Node 22",
        status: "completed",
        conclusion: "success",
        head_sha: SAMPLE_HEAD,
        run_id: 42,
      },
      {
        name: "Desktop SEA / ubuntu-latest",
        status: "completed",
        conclusion: "success",
      },
    ];
    const extracted = extractCompatibilityJobs(jobs);
    expect(extracted.byName.has("ubuntu-latest / Node 22")).toBe(true);
    expect(extracted.byName.size).toBe(1);
  });

  it("rejects ambiguous duplicate Compatibility job identities", () => {
    const jobs = [
      ...successfulJobs(),
      {
        name: "ubuntu-latest / Node 22",
        status: "completed",
        conclusion: "failure",
        run_attempt: 1,
        head_sha: SAMPLE_HEAD,
        run_id: 42,
      },
    ];
    const extracted = extractCompatibilityJobs(jobs, { runAttempt: "1" });
    expect(extracted.errors.join("\n")).toMatch(/ambiguous duplicate/i);
  });
});

describe("validateChangeImpactEvidence", () => {
  it("rejects stale or mismatched evidence bindings", () => {
    const mismatchedRun = validateChangeImpactEvidence(
      shadowImpact({ runId: "99" }),
      {
        headSha: SAMPLE_HEAD,
        runId: "42",
        repository: SAMPLE_REPO,
        runAttempt: "1",
      },
    );
    expect(mismatchedRun.ok).toBe(false);
    expect(mismatchedRun.errors.join("\n")).toMatch(/runId/i);

    const mismatchedRepo = validateChangeImpactEvidence(
      shadowImpact({ repository: "other/repo" }),
      {
        headSha: SAMPLE_HEAD,
        runId: "42",
        repository: SAMPLE_REPO,
        runAttempt: "1",
      },
    );
    expect(mismatchedRepo.ok).toBe(false);
    expect(mismatchedRepo.errors.join("\n")).toMatch(/repository/i);
  });
});

describe("evaluateAggregateGate", () => {
  it("passes when all six required jobs succeeded", () => {
    const result = evaluate();
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.jobResults).toHaveLength(6);
    expect(result.policyVersion).toBe(POLICY_VERSION);
  });

  it("rejects a missing required job", () => {
    const jobs = successfulJobs().filter(
      (job) => job.name !== "windows-latest / Node 24",
    );
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("missing"))).toBe(true);
  });

  it("rejects a failed required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "ubuntu-latest / Node 22"
        ? { ...job, conclusion: "failure" }
        : job,
    );
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/did not succeed/i);
  });

  it("rejects a cancelled required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 22"
        ? { ...job, conclusion: "cancelled" }
        : job,
    );
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/cancelled/i);
  });

  it("rejects an unexpectedly skipped required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "skipped" }
        : job,
    );
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/unexpectedly skipped/i);
  });

  it("rejects missing change-impact evidence", () => {
    const result = evaluate({ changeImpact: undefined });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/change-impact evidence/i);
  });

  it("rejects change-impact bound to a different head SHA", () => {
    const result = evaluate({
      changeImpact: shadowImpact({
        headSha: "dddddddddddddddddddddddddddddddddddddddd",
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/headSha/i);
  });

  it("rejects change-impact bound to a different run id", () => {
    const result = evaluate({
      changeImpact: shadowImpact({ runId: "99" }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/runId/i);
  });

  it("rejects when reduced mode is marked active", () => {
    const changeImpact = shadowImpact();
    changeImpact.reducedModeActive = true;
    const result = evaluate({ changeImpact });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/reduced mode/i);
  });

  it("rejects empty expected job sets that would false-pass", () => {
    const changeImpact = shadowImpact();
    changeImpact.expectedCompatibilityJobs = [];
    const result = evaluate({
      changeImpact,
      expectedJobs: [],
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/must not be empty|canonical/i);
  });

  it("rejects partial expected job sets that omit a failing cell", () => {
    const changeImpact = shadowImpact();
    changeImpact.expectedCompatibilityJobs = REQUIRED_COMPATIBILITY_JOBS.slice(
      0,
      4,
    );
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "failure" }
        : job,
    );
    const result = evaluate({
      changeImpact,
      expectedJobs: REQUIRED_COMPATIBILITY_JOBS.slice(0, 4),
      jobs,
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /canonical|missing canonical|did not succeed/i,
    );
  });

  it("still fails a cancelled cell even when evidence claims a reduced expected set", () => {
    const changeImpact = shadowImpact();
    changeImpact.expectedCompatibilityJobs = [
      "ubuntu-latest / Node 22",
      "ubuntu-latest / Node 24",
      "windows-latest / Node 22",
      "windows-latest / Node 24",
      "macos-latest / Node 22",
      "ubuntu-latest / Node 22",
    ];
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "cancelled", runner_id: 0 }
        : job,
    );
    const result = evaluate({ changeImpact, jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /cancelled|duplicated|unknown|canonical/i,
    );
  });

  it("rejects jobs with mismatched head_sha or run_id identities", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "ubuntu-latest / Node 24"
        ? { ...job, head_sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee" }
        : job,
    );
    const result = evaluate({ jobs });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/head_sha mismatch/i);
  });

  it("rejects inapplicable overrides that would false-pass a cancelled cell", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "cancelled" }
        : job,
    );
    const result = evaluate({
      jobs,
      allowInapplicable: ["macos-latest / Node 24"],
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/inapplicable/i);
  });

  it("rejects null runId evidence that previously skipped binding checks", () => {
    const changeImpact = shadowImpact();
    changeImpact.runId = null;
    const result = evaluate({ changeImpact });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/runId is required/i);
  });
});

describe("parseJobsJson", () => {
  it("accepts a bare array or a jobs envelope", () => {
    expect(parseJobsJson("[]")).toEqual([]);
    expect(
      parseJobsJson(JSON.stringify({ jobs: successfulJobs() })),
    ).toHaveLength(6);
  });
});

describe("compatibility-aggregate-gate.mjs CLI", () => {
  it("exits non-zero when a required job failed", () => {
    const dir = mkdtempSync(join(tmpdir(), "intentloom-aggregate-gate-"));
    try {
      const jobs = successfulJobs().map((job) =>
        job.name === "ubuntu-latest / Node 24"
          ? { ...job, conclusion: "failure" }
          : job,
      );
      const jobsPath = join(dir, "jobs.json");
      const impactPath = join(dir, "impact.json");
      writeFileSync(jobsPath, JSON.stringify({ jobs }), "utf8");
      writeFileSync(impactPath, JSON.stringify(shadowImpact()), "utf8");
      let status: number | null = 0;
      let stderr = "";
      try {
        execFileSync(
          process.execPath,
          [
            scriptPath,
            "--head",
            SAMPLE_HEAD,
            "--run-id",
            "42",
            "--run-attempt",
            "1",
            "--repository",
            SAMPLE_REPO,
            "--jobs",
            jobsPath,
            "--change-impact",
            impactPath,
          ],
          { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
        );
      } catch (error) {
        const err = error as { status?: number; stderr?: string };
        status = err.status ?? null;
        stderr = String(err.stderr ?? "");
      }
      expect(status).toBe(1);
      expect(stderr).toMatch(/did not succeed/i);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
