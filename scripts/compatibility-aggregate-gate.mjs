#!/usr/bin/env node
/**
 * Aggregate Compatibility gate (CI-O3 shadow).
 * Enforces the canonical six-job set independently of classifier artifacts.
 * Rejects missing, failed, cancelled, unexpectedly skipped, stale, or
 * mismatched evidence and job identities. Run attempts are required so
 * reruns cannot accept attempt-scoped stale artifacts.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  normalizeGitSha,
  normalizeRunAttempt,
  validateCanonicalExpectedJobs,
  validateChangeImpactSchema,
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

/**
 * Index required Compatibility jobs for the current run attempt.
 * Missing attempt context, missing job attempts, and duplicates fail closed.
 */
export function extractCompatibilityJobs(jobs, { runAttempt } = {}) {
  if (!Array.isArray(jobs)) {
    throw new Error("jobs payload must be an array");
  }
  const attempt = normalizeRunAttempt(runAttempt, "runAttempt");
  if (!attempt.ok) {
    return { byName: new Map(), errors: [attempt.reason] };
  }

  const byName = new Map();
  const errors = [];
  for (const job of jobs) {
    if (!job || typeof job !== "object") continue;
    const name = job.name;
    if (typeof name !== "string") continue;
    if (!REQUIRED_COMPATIBILITY_JOBS.includes(name)) continue;

    if (job.run_attempt === undefined || job.run_attempt === null) {
      errors.push(`required job missing run_attempt: ${name}`);
      continue;
    }
    if (String(job.run_attempt) !== attempt.runAttempt) {
      // Prior-attempt jobs from the same run id are ignored for this evaluation.
      continue;
    }
    if (byName.has(name)) {
      errors.push(`ambiguous duplicate Compatibility job identity: ${name}`);
      continue;
    }
    byName.set(name, job);
  }
  return { byName, errors };
}

/**
 * Strict schema and binding checks for change-impact evidence.
 */
export function validateChangeImpactEvidence(changeImpact, context) {
  const schema = validateChangeImpactSchema(changeImpact);
  if (!schema.ok) {
    return schema;
  }

  const errors = [];
  const contextAttempt = normalizeRunAttempt(
    context.runAttempt,
    "workflow runAttempt",
  );
  if (!contextAttempt.ok) {
    errors.push(contextAttempt.reason);
  }

  try {
    const evidenceHead = normalizeGitSha(changeImpact.headSha, "evidence head");
    if (!evidenceHead.ok) {
      errors.push(evidenceHead.reason);
    } else if (evidenceHead.sha !== context.headSha) {
      errors.push("change-impact headSha does not match the checked commit");
    }
  } catch (error) {
    errors.push(error instanceof Error ? error.message : String(error));
  }

  if (
    changeImpact.runId === null ||
    changeImpact.runId === undefined ||
    String(changeImpact.runId).length === 0
  ) {
    errors.push("change-impact runId is required");
  } else if (String(changeImpact.runId) !== String(context.runId)) {
    errors.push("change-impact runId does not match the workflow run");
  }

  if (
    typeof changeImpact.repository !== "string" ||
    changeImpact.repository.length === 0
  ) {
    errors.push("change-impact repository is required");
  } else if (
    context.repository &&
    changeImpact.repository !== context.repository
  ) {
    errors.push(
      "change-impact repository does not match the workflow repository",
    );
  }

  if (contextAttempt.ok) {
    const evidenceAttempt = normalizeRunAttempt(
      changeImpact.runAttempt,
      "change-impact runAttempt",
    );
    if (!evidenceAttempt.ok) {
      errors.push(evidenceAttempt.reason);
    } else if (evidenceAttempt.runAttempt !== contextAttempt.runAttempt) {
      const reuse = priorAttemptEvidenceAllowed(context);
      if (!reuse.ok) {
        errors.push(reuse.reason);
      } else if (
        Number(evidenceAttempt.runAttempt) > Number(contextAttempt.runAttempt)
      ) {
        errors.push(
          "change-impact runAttempt is newer than the workflow run attempt",
        );
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * Prior-attempt evidence is usable only when Change impact finished
 * before the current attempt started. A full rerun must supply current
 * attempt evidence.
 */
export function priorAttemptEvidenceAllowed({
  jobs,
  attemptStartedAt,
  headSha,
  runId,
} = {}) {
  if (!attemptStartedAt) {
    return {
      ok: false,
      reason:
        "change-impact runAttempt does not match the workflow run attempt",
    };
  }
  const startedAt = Date.parse(attemptStartedAt);
  if (!Number.isFinite(startedAt)) {
    return { ok: false, reason: "current attempt start time is invalid" };
  }
  if (!Array.isArray(jobs)) {
    return { ok: false, reason: "jobs payload must be an array" };
  }
  const matches = jobs.filter((job) => job?.name === "Change impact (shadow)");
  if (matches.length !== 1) {
    return {
      ok: false,
      reason:
        "prior-attempt change-impact evidence requires one Change impact job",
    };
  }
  const job = matches[0];
  if (job.status !== "completed" || job.conclusion !== "success") {
    return {
      ok: false,
      reason:
        "prior-attempt change-impact evidence requires a successful Change impact job",
    };
  }
  if (String(job.run_id) !== String(runId)) {
    return {
      ok: false,
      reason: "Change impact run_id does not match the workflow run",
    };
  }
  if (
    String(job.head_sha ?? "").toLowerCase() !== String(headSha).toLowerCase()
  ) {
    return {
      ok: false,
      reason: "Change impact head_sha does not match the checked commit",
    };
  }
  const completedAt = Date.parse(job.completed_at);
  if (!Number.isFinite(completedAt) || completedAt >= startedAt) {
    return {
      ok: false,
      reason: "change-impact evidence is stale for this workflow run attempt",
    };
  }
  return { ok: true };
}

/**
 * Evaluate whether every canonical Compatibility job passed for this run.
 * Always enforces REQUIRED_COMPATIBILITY_JOBS; classifier expectedJobs cannot
 * authorize a smaller or different set.
 */
export function evaluateAggregateGate({
  expectedJobs,
  jobs,
  headSha,
  runId,
  runAttempt,
  repository,
  changeImpact,
  attemptStartedAt,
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
  if (
    repository === undefined ||
    repository === null ||
    String(repository).length === 0
  ) {
    errors.push("repository is required");
  }

  const attempt = normalizeRunAttempt(runAttempt, "workflow runAttempt");
  if (!attempt.ok) {
    errors.push(attempt.reason);
  }

  if (Array.isArray(allowInapplicable) && allowInapplicable.length > 0) {
    errors.push(
      "inapplicable Compatibility jobs are not permitted in shadow mode",
    );
  }

  if (expectedJobs !== undefined) {
    const supplied = validateCanonicalExpectedJobs(expectedJobs);
    if (!supplied.ok) {
      errors.push(...supplied.errors.map((error) => `supplied ${error}`));
    }
  }

  const evidence = validateChangeImpactEvidence(changeImpact, {
    headSha: head.sha,
    runId,
    repository,
    runAttempt: attempt.ok ? attempt.runAttempt : runAttempt,
    jobs,
    attemptStartedAt,
  });
  if (!evidence.ok) {
    errors.push(...evidence.errors);
  }

  const { byName, errors: extractErrors } = extractCompatibilityJobs(jobs, {
    runAttempt: attempt.ok ? attempt.runAttempt : runAttempt,
  });
  errors.push(...extractErrors);

  const jobResults = [];
  for (const expected of REQUIRED_COMPATIBILITY_JOBS) {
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

    if (job.head_sha === undefined || job.head_sha === null) {
      errors.push(`required job missing head_sha: ${expected}`);
    } else if (String(job.head_sha).toLowerCase() !== head.sha) {
      errors.push(
        `required job head_sha mismatch: ${expected} (${job.head_sha})`,
      );
    }
    if (job.run_id === undefined || job.run_id === null) {
      errors.push(`required job missing run_id: ${expected}`);
    } else if (String(job.run_id) !== String(runId)) {
      errors.push(`required job run_id mismatch: ${expected} (${job.run_id})`);
    }
    if (job.run_attempt === undefined || job.run_attempt === null) {
      errors.push(`required job missing run_attempt: ${expected}`);
    } else if (attempt.ok && String(job.run_attempt) !== attempt.runAttempt) {
      errors.push(
        `required job run_attempt mismatch: ${expected} (${job.run_attempt})`,
      );
    }

    const status = job.status ?? "unknown";
    const conclusion = job.conclusion ?? null;
    let ok = false;
    if (status !== "completed") {
      errors.push(`required job not completed: ${expected} (status=${status})`);
    } else if (conclusion === PASSING_CONCLUSION) {
      ok = true;
    } else if (conclusion === "skipped") {
      errors.push(`required job was unexpectedly skipped: ${expected}`);
    } else if (
      conclusion === "cancelled" ||
      REJECTED_CONCLUSIONS.has(conclusion)
    ) {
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

  return {
    ok: errors.length === 0,
    policyVersion: POLICY_VERSION,
    headSha: head.sha,
    runId: runId === undefined || runId === null ? null : String(runId),
    runAttempt: attempt.ok ? attempt.runAttempt : null,
    repository: repository ?? null,
    expectedJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    enforcedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    eventClass: changeImpact?.eventClass ?? null,
    proposedCompatibilityJobs: Array.isArray(
      changeImpact?.proposedCompatibilityJobs,
    )
      ? [...changeImpact.proposedCompatibilityJobs]
      : null,
    twoCellExecutionActive: false,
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
  const runAttempt = valueFor("--run-attempt", argv);
  const runPath = valueFor("--run", argv);
  const repository = valueFor("--repository", argv);
  const jobsPath = valueFor("--jobs", argv);
  const changeImpactPath = valueFor("--change-impact", argv);
  const outputPath = valueFor("--output", argv);

  if (
    !headSha ||
    !runId ||
    !runAttempt ||
    !repository ||
    !jobsPath ||
    !changeImpactPath
  ) {
    console.error(
      "Usage: node scripts/compatibility-aggregate-gate.mjs --head <sha> --run-id <id> --run-attempt <n> --repository <owner/repo> --jobs <file> --change-impact <file> [--output <file>]",
    );
    process.exit(2);
  }

  const jobs = parseJobsJson(readFileSync(jobsPath, "utf8"));
  const changeImpact = JSON.parse(readFileSync(changeImpactPath, "utf8"));
  const attemptStartedAt = runPath
    ? JSON.parse(readFileSync(runPath, "utf8")).run_started_at
    : undefined;
  const result = evaluateAggregateGate({
    jobs,
    headSha,
    runId,
    runAttempt,
    attemptStartedAt,
    repository,
    changeImpact,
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
