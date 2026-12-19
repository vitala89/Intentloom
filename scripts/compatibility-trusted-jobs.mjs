/**
 * Latest-job evaluation for the trusted Compatibility evaluator.
 * Partial reruns keep earlier successful cells. Name and conclusion alone
 * are not sufficient; callers still verify command provenance.
 */

import { evaluateMandatorySteps } from "./compatibility-trusted-steps.mjs";
import { REQUIRED_COMPATIBILITY_JOBS } from "./compatibility-verification-policy.mjs";

const PASSING_CONCLUSION = "success";
const REJECTED_CONCLUSIONS = new Set([
  "failure",
  "cancelled",
  "timed_out",
  "action_required",
  "startup_failure",
  "stale",
]);

export function extractLatestRequiredJobs(jobs) {
  if (!Array.isArray(jobs)) {
    return { byName: new Map(), errors: ["jobs payload must be an array"] };
  }
  const byName = new Map();
  const errors = [];
  for (const job of jobs) {
    if (!job || typeof job !== "object") continue;
    const name = job.name;
    if (typeof name !== "string") continue;
    if (!REQUIRED_COMPATIBILITY_JOBS.includes(name)) continue;
    if (byName.has(name)) {
      errors.push(`ambiguous duplicate Compatibility job identity: ${name}`);
      continue;
    }
    byName.set(name, job);
  }
  return { byName, errors };
}

/**
 * When GitHub exposes an unnamed `run` command as `Run <command>`, require
 * that command to appear in the trusted contract. Named steps are ignored
 * here because display names are not commands.
 */
export function verifyObservedJobCommands(jobs, contractsByName) {
  const errors = [];
  if (!contractsByName) return errors;
  for (const job of jobs ?? []) {
    const contract = contractsByName.get?.(job?.name);
    if (!contract || !Array.isArray(job.steps)) continue;
    const allowed = new Set(
      contract.steps.map((step) => step.run).filter((run) => run.length > 0),
    );
    for (const step of job.steps) {
      const name = typeof step?.name === "string" ? step.name : "";
      if (!name.startsWith("Run ")) continue;
      const observed = name.slice(4).trim();
      if (observed.startsWith("actions/") || observed.includes("@")) continue;
      if (!allowed.has(observed)) {
        errors.push(
          `observed job command is not in the trusted contract: ${job.name} (${observed})`,
        );
      }
    }
  }
  return errors;
}

export function evaluateLatestRequiredJobs({
  jobs,
  headSha,
  runId,
  runAttempt,
  commandContracts,
}) {
  const errors = [];
  const { byName, errors: extractErrors } = extractLatestRequiredJobs(jobs);
  errors.push(...extractErrors);
  errors.push(...verifyObservedJobCommands(jobs, commandContracts));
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
    } else if (String(job.head_sha).toLowerCase() !== String(headSha)) {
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
    } else if (Number(job.run_attempt) > Number(runAttempt)) {
      errors.push(
        `required job run_attempt is newer than the evaluated attempt: ${expected}`,
      );
    }
    if (job.runner_id === 0) {
      errors.push(`required job has runner_id 0: ${expected}`);
    }

    const status = job.status ?? "unknown";
    const conclusion = job.conclusion ?? null;
    let ok = false;
    if (status !== "completed") {
      errors.push(`required job not completed: ${expected} (status=${status})`);
    } else if (conclusion === PASSING_CONCLUSION && job.runner_id !== 0) {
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
    } else if (conclusion !== PASSING_CONCLUSION) {
      errors.push(
        `required job has unacceptable conclusion: ${expected} (${conclusion})`,
      );
    }

    if (commandContracts) {
      const stepErrors = evaluateMandatorySteps({
        job,
        contract: commandContracts.get(expected),
      });
      if (stepErrors.length > 0) {
        ok = false;
        errors.push(...stepErrors);
      }
    } else {
      ok = false;
      errors.push(`missing step contract for ${expected}`);
    }

    jobResults.push({ name: expected, status, conclusion, ok });
  }

  return { ok: errors.length === 0, errors, jobResults };
}
