#!/usr/bin/env node
/**
 * Aggregate Compatibility gate (CI-O3 shadow).
 * Validates actual job results for the required six Compatibility checks.
 * Rejects missing, failed, cancelled, or unexpectedly skipped jobs.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  normalizeGitSha,
} from "./compatibility-verification-policy.mjs";

const PASSING_CONCLUSION = "success";
const REJECTED_CONCLUSIONS = new Set([
  "failure",
  "cancelled",
  "timed_out",
  "action_required",
  "startup_failure",
  "stale",
]);

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

export function extractCompatibilityJobs(jobs) {
  if (!Array.isArray(jobs)) {
    throw new Error("jobs payload must be an array");
  }
  const byName = new Map();
  for (const job of jobs) {
    if (!job || typeof job !== "object") continue;
    const name = job.name;
    if (typeof name !== "string") continue;
    if (!REQUIRED_COMPATIBILITY_JOBS.includes(name)) continue;
    const existing = byName.get(name);
    if (!existing) {
      byName.set(name, job);
      continue;
    }
    // Prefer the newest attempt when duplicates appear.
    const existingAttempt = Number(existing.run_attempt ?? 0);
    const nextAttempt = Number(job.run_attempt ?? 0);
    if (nextAttempt >= existingAttempt) byName.set(name, job);
  }
  return byName;
}

/**
 * Evaluate whether every expected Compatibility job passed for this run.
 */
export function evaluateAggregateGate({
  expectedJobs = REQUIRED_COMPATIBILITY_JOBS,
  jobs,
  headSha,
  runId,
  changeImpact,
  allowInapplicable = [],
}) {
  const head = normalizeGitSha(headSha, "head");
  if (!head.ok) {
    return {
      ok: false,
      policyVersion: POLICY_VERSION,
      errors: [head.reason],
      jobResults: [],
    };
  }

  const errors = [];
  if (runId === undefined || runId === null || String(runId).length === 0) {
    errors.push("workflow run id is required");
  }

  if (changeImpact) {
    if (changeImpact.policyVersion !== POLICY_VERSION) {
      errors.push(
        `change-impact policyVersion mismatch: expected ${POLICY_VERSION}`,
      );
    }
    if (changeImpact.headSha !== head.sha) {
      errors.push("change-impact headSha does not match the checked commit");
    }
    if (
      changeImpact.runId !== null &&
      changeImpact.runId !== undefined &&
      String(changeImpact.runId) !== String(runId)
    ) {
      errors.push("change-impact runId does not match the workflow run");
    }
    if (changeImpact.reducedModeActive === true) {
      errors.push("reduced mode must not be active during shadow validation");
    }
  } else {
    errors.push("change-impact evidence is required");
  }

  const inapplicable = new Set(allowInapplicable);
  const byName = extractCompatibilityJobs(jobs);
  const jobResults = [];

  for (const expected of expectedJobs) {
    if (inapplicable.has(expected)) {
      jobResults.push({
        name: expected,
        status: "inapplicable",
        conclusion: null,
        ok: true,
      });
      continue;
    }
    const job = byName.get(expected);
    if (!job) {
      errors.push(`missing required Compatibility job: ${expected}`);
      jobResults.push({
        name: expected,
        status: "missing",
        conclusion: null,
        ok: false,
      });
      continue;
    }

    const status = job.status ?? "unknown";
    const conclusion = job.conclusion ?? null;
    let ok = false;
    if (status !== "completed") {
      errors.push(
        `required job not completed: ${expected} (status=${status})`,
      );
    } else if (conclusion === PASSING_CONCLUSION) {
      ok = true;
    } else if (conclusion === "skipped") {
      errors.push(`required job was unexpectedly skipped: ${expected}`);
    } else if (conclusion === "cancelled" || REJECTED_CONCLUSIONS.has(conclusion)) {
      errors.push(
        `required job did not succeed: ${expected} (conclusion=${conclusion})`,
      );
    } else if (conclusion === null) {
      errors.push(`required job has no conclusion: ${expected}`);
    } else {
      errors.push(
        `required job has unacceptable conclusion: ${expected} (${conclusion})`,
      );
    }

    jobResults.push({
      name: expected,
      status,
      conclusion,
      ok,
    });
  }

  // Detect unexpected duplicate required names that could collide.
  const requiredNameCounts = new Map();
  for (const job of Array.isArray(jobs) ? jobs : []) {
    if (!job || typeof job.name !== "string") continue;
    if (!REQUIRED_COMPATIBILITY_JOBS.includes(job.name)) continue;
    requiredNameCounts.set(
      job.name,
      (requiredNameCounts.get(job.name) ?? 0) + 1,
    );
  }

  return {
    ok: errors.length === 0,
    policyVersion: POLICY_VERSION,
    headSha: head.sha,
    runId: runId === undefined || runId === null ? null : String(runId),
    expectedJobs: [...expectedJobs],
    jobResults,
    errors,
    changeImpactRiskClass: changeImpact?.riskClass ?? null,
  };
}

export function parseJobsJson(raw) {
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.jobs)) return parsed.jobs;
  throw new Error("jobs JSON must be an array or an object with a jobs array");
}

function main(argv = process.argv) {
  const headSha = valueFor("--head", argv);
  const runId = valueFor("--run-id", argv);
  const jobsPath = valueFor("--jobs", argv);
  const changeImpactPath = valueFor("--change-impact", argv);
  const outputPath = valueFor("--output", argv);

  if (!headSha || !runId || !jobsPath || !changeImpactPath) {
    console.error(
      "Usage: node scripts/compatibility-aggregate-gate.mjs --head <sha> --run-id <id> --jobs <file> --change-impact <file> [--output <file>]",
    );
    process.exit(2);
  }

  const jobs = parseJobsJson(readFileSync(jobsPath, "utf8"));
  const changeImpact = JSON.parse(readFileSync(changeImpactPath, "utf8"));
  const result = evaluateAggregateGate({
    jobs,
    headSha,
    runId,
    changeImpact,
    expectedJobs: changeImpact.expectedCompatibilityJobs,
  });

  const json = `${JSON.stringify(result, null, 2)}\n`;
  if (outputPath) writeFileSync(outputPath, json, "utf8");
  else process.stdout.write(json);

  if (!result.ok) {
    for (const error of result.errors) console.error(`✗ ${error}`);
    process.exit(1);
  }
  console.error(
    `Compatibility aggregate gate passed for ${result.jobResults.length} required job(s).`,
  );
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main();
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
