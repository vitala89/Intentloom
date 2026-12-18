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
} from "../scripts/compatibility-aggregate-gate.mjs";
import { buildChangeImpactDecision } from "../scripts/compatibility-change-impact.mjs";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
} from "../scripts/compatibility-verification-policy.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const scriptPath = join(
  repoRoot,
  "scripts",
  "compatibility-aggregate-gate.mjs",
);
const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";

function successfulJobs() {
  return REQUIRED_COMPATIBILITY_JOBS.map((name) => ({
    name,
    status: "completed",
    conclusion: "success",
    run_attempt: 1,
  }));
}

function shadowImpact(overrides: Record<string, unknown> = {}) {
  return buildChangeImpactDecision({
    event: "pull_request",
    baseSha: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    headSha: SAMPLE_HEAD,
    runId: "42",
    paths: ["docs/a.md"],
    ...overrides,
  });
}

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
    expect([...extracted.keys()].toSorted()).toEqual(
      [...REQUIRED_COMPATIBILITY_JOBS].toSorted(),
    );
  });

  it("does not treat Desktop SEA names as Compatibility substitutes", () => {
    const jobs = [
      {
        name: "ubuntu-latest / Node 22",
        status: "completed",
        conclusion: "success",
      },
      {
        name: "Desktop SEA / ubuntu-latest",
        status: "completed",
        conclusion: "success",
      },
    ];
    const extracted = extractCompatibilityJobs(jobs);
    expect(extracted.has("ubuntu-latest / Node 22")).toBe(true);
    expect(extracted.size).toBe(1);
  });
});

describe("evaluateAggregateGate", () => {
  it("passes when all six required jobs succeeded", () => {
    const result = evaluateAggregateGate({
      jobs: successfulJobs(),
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact(),
    });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.jobResults).toHaveLength(6);
    expect(result.policyVersion).toBe(POLICY_VERSION);
  });

  it("rejects a missing required job", () => {
    const jobs = successfulJobs().filter(
      (job) => job.name !== "windows-latest / Node 24",
    );
    const result = evaluateAggregateGate({
      jobs,
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact(),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.some((error) => error.includes("missing"))).toBe(true);
  });

  it("rejects a failed required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "ubuntu-latest / Node 22"
        ? { ...job, conclusion: "failure" }
        : job,
    );
    const result = evaluateAggregateGate({
      jobs,
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact(),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/did not succeed/i);
  });

  it("rejects a cancelled required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 22"
        ? { ...job, conclusion: "cancelled" }
        : job,
    );
    const result = evaluateAggregateGate({
      jobs,
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact(),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/cancelled/i);
  });

  it("rejects an unexpectedly skipped required job", () => {
    const jobs = successfulJobs().map((job) =>
      job.name === "macos-latest / Node 24"
        ? { ...job, conclusion: "skipped" }
        : job,
    );
    const result = evaluateAggregateGate({
      jobs,
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact(),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/unexpectedly skipped/i);
  });

  it("rejects missing change-impact evidence", () => {
    const result = evaluateAggregateGate({
      jobs: successfulJobs(),
      headSha: SAMPLE_HEAD,
      runId: "42",
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/change-impact evidence/i);
  });

  it("rejects change-impact bound to a different head SHA", () => {
    const result = evaluateAggregateGate({
      jobs: successfulJobs(),
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact({
        headSha: "dddddddddddddddddddddddddddddddddddddddd",
      }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/headSha/i);
  });

  it("rejects change-impact bound to a different run id", () => {
    const result = evaluateAggregateGate({
      jobs: successfulJobs(),
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact: shadowImpact({ runId: "99" }),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/runId/i);
  });

  it("rejects when reduced mode is marked active", () => {
    const changeImpact = shadowImpact();
    changeImpact.reducedModeActive = true;
    const result = evaluateAggregateGate({
      jobs: successfulJobs(),
      headSha: SAMPLE_HEAD,
      runId: "42",
      changeImpact,
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/reduced mode/i);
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
