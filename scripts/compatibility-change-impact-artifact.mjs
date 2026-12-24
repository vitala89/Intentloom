#!/usr/bin/env node
/**
 * Select the change-impact artifact for a Compatibility aggregate.
 * A partial rerun may reuse a successful Change impact job, so the
 * current attempt artifact can be absent. Prior-attempt evidence is
 * accepted only when that job finished before the current attempt
 * started. Missing, expired, future, or ambiguous artifacts fail closed.
 */

import { readFileSync, realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ARTIFACT_NAME = /^change-impact-(\d+)-(\d+)-([0-9a-f]{40})$/iu;

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

function parseTime(value, label) {
  const parsed = Date.parse(value);
  if (!Number.isFinite(parsed)) {
    throw new Error(`${label} is missing or invalid`);
  }
  return parsed;
}

function matchingArtifacts(artifacts, { runId, sha }) {
  const matches = [];
  for (const artifact of artifacts) {
    const name = typeof artifact?.name === "string" ? artifact.name : "";
    const parsed = ARTIFACT_NAME.exec(name);
    if (!parsed) continue;
    if (parsed[1] !== String(runId)) continue;
    if (parsed[3].toLowerCase() !== String(sha).toLowerCase()) continue;
    const attempt = Number(parsed[2]);
    if (!Number.isInteger(attempt) || attempt < 1) {
      throw new Error(`change-impact artifact attempt is invalid: ${name}`);
    }
    matches.push({ name, attempt, expired: artifact.expired === true });
  }
  return matches;
}

function changeImpactJob(jobs) {
  const matches = jobs.filter((job) => job?.name === "Change impact (shadow)");
  if (matches.length !== 1) {
    throw new Error("expected exactly one Change impact (shadow) job");
  }
  return matches[0];
}

/**
 * Return the artifact name and attempt the aggregate may download.
 */
export function selectChangeImpactArtifact({
  artifacts,
  jobs,
  runStartedAt,
  runId,
  runAttempt,
  sha,
}) {
  if (!Array.isArray(artifacts) || !Array.isArray(jobs)) {
    throw new Error("artifacts and jobs must be arrays");
  }
  const currentAttempt = Number(runAttempt);
  if (!Number.isInteger(currentAttempt) || currentAttempt < 1) {
    throw new Error("run attempt must be a positive integer");
  }
  if (!runId || !sha) {
    throw new Error("run id and artifact SHA are required");
  }

  const matches = matchingArtifacts(artifacts, { runId, sha });
  const future = matches.find((item) => item.attempt > currentAttempt);
  if (future) {
    throw new Error(`future-attempt artifact rejected: ${future.name}`);
  }

  const current = matches.filter((item) => item.attempt === currentAttempt);
  if (current.length > 1) {
    throw new Error("contradictory duplicate change-impact artifacts");
  }
  if (current.length === 1) {
    if (current[0].expired) {
      throw new Error(`expired artifact rejected: ${current[0].name}`);
    }
    return { name: current[0].name, attempt: currentAttempt };
  }

  const job = changeImpactJob(jobs);
  if (job.conclusion !== "success" || job.status !== "completed") {
    throw new Error(
      "current change-impact artifact is missing and Change impact did not succeed",
    );
  }
  const completedAt = parseTime(job.completed_at, "Change impact completed_at");
  const startedAt = parseTime(runStartedAt, "current attempt start");
  if (completedAt >= startedAt) {
    throw new Error(
      "current change-impact artifact is missing after Change impact ran in this attempt",
    );
  }

  const prior = matches
    .filter((item) => item.attempt < currentAttempt && !item.expired)
    .sort((left, right) => right.attempt - left.attempt);
  if (prior.length === 0) {
    throw new Error("no reusable change-impact artifact for this run and SHA");
  }
  return { name: prior[0].name, attempt: prior[0].attempt };
}

function readJson(path) {
  return JSON.parse(readFileSync(path, "utf8"));
}

function collection(payload, key) {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload[key])) {
    if (
      Number.isInteger(payload.total_count) &&
      payload[key].length !== payload.total_count
    ) {
      throw new Error(`${key} payload is incomplete`);
    }
    return payload[key];
  }
  throw new Error(`${key} JSON must be an array or a counted collection`);
}

function main(argv = process.argv) {
  const artifactsPath = valueFor("--artifacts", argv);
  const jobsPath = valueFor("--jobs", argv);
  const runPath = valueFor("--run", argv);
  const runId = valueFor("--run-id", argv);
  const runAttempt = valueFor("--run-attempt", argv);
  const sha = valueFor("--sha", argv);
  if (
    !artifactsPath ||
    !jobsPath ||
    !runPath ||
    !runId ||
    !runAttempt ||
    !sha
  ) {
    console.error(
      "Usage: node scripts/compatibility-change-impact-artifact.mjs --artifacts <file> --jobs <file> --run <file> --run-id <id> --run-attempt <n> --sha <sha>",
    );
    process.exit(2);
  }

  const run = readJson(runPath);
  const selected = selectChangeImpactArtifact({
    artifacts: collection(readJson(artifactsPath), "artifacts"),
    jobs: collection(readJson(jobsPath), "jobs"),
    runStartedAt: run.run_started_at,
    runId,
    runAttempt,
    sha,
  });
  process.stdout.write(`name=${selected.name}\nattempt=${selected.attempt}\n`);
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
