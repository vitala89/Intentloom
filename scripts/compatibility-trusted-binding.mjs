/**
 * Bind a trusted Compatibility verdict to repository, SHAs, run, and attempt.
 */

import {
  normalizeGitSha,
  normalizeRunAttempt,
} from "./compatibility-verification-policy.mjs";

export const TRUSTED_POLICY_VERSION = "ci-o3b-trusted-1";
export const TRUSTED_CHECK_NAME = "Compatibility aggregate";
export const COMPATIBILITY_WORKFLOW_NAME = "Compatibility";
export const COMPATIBILITY_WORKFLOW_PATH =
  ".github/workflows/compatibility.yml";
export const ALLOWED_COMPATIBILITY_EVENTS = Object.freeze([
  "pull_request",
  "push",
]);

function requireEqual(errors, actual, expected, label) {
  if (actual === undefined || actual === null || String(actual).length === 0) {
    errors.push(`${label} is missing`);
    return;
  }
  if (String(actual) !== String(expected)) {
    errors.push(`${label} mismatch`);
  }
}

export function verifyWorkflowIdentity(run, expected) {
  const errors = [];
  if (!run || typeof run !== "object") {
    return { ok: false, errors: ["triggering workflow run is missing"] };
  }
  requireEqual(errors, run.path, COMPATIBILITY_WORKFLOW_PATH, "workflow path");
  requireEqual(
    errors,
    run.name,
    COMPATIBILITY_WORKFLOW_NAME,
    "workflow name",
  );
  if (
    expected.workflowId !== undefined &&
    expected.workflowId !== null &&
    String(run.workflow_id) !== String(expected.workflowId)
  ) {
    errors.push("workflow id mismatch");
  }
  if (!ALLOWED_COMPATIBILITY_EVENTS.includes(run.event)) {
    errors.push(`workflow event is not eligible: ${run.event ?? "missing"}`);
  }
  requireEqual(errors, run.id, expected.runId, "workflow run id");
  requireEqual(errors, run.run_attempt, expected.runAttempt, "run attempt");
  const repository =
    run.repository?.full_name ?? run.repository ?? expected.repository;
  requireEqual(errors, repository, expected.repository, "repository");
  if (run.head_repository?.full_name) {
    requireEqual(
      errors,
      run.head_repository.full_name,
      expected.headRepository ?? expected.repository,
      "head repository",
    );
  }
  return { ok: errors.length === 0, errors };
}

const TESTED_MERGE_ARTIFACT =
  /^(?:change-impact|compatibility-aggregate)-(\d+)-(\d+)-([0-9a-f]{40})$/iu;

/**
 * Resolve the merge commit GitHub actually checked out for this run.
 * Compatibility artifacts are named with github.sha, which is the tested
 * merge commit on pull_request. The current pull.merge_commit_sha is not
 * evidence for an earlier run.
 */
export function resolveTestedMergeSha({ artifacts, runId, runAttempt }) {
  const errors = [];
  if (!Array.isArray(artifacts)) {
    return {
      ok: false,
      sha: null,
      errors: ["run artifacts payload is missing"],
    };
  }
  const matches = [];
  for (const artifact of artifacts) {
    const name = typeof artifact?.name === "string" ? artifact.name : "";
    const parsed = TESTED_MERGE_ARTIFACT.exec(name);
    if (!parsed) continue;
    if (parsed[1] !== String(runId)) {
      errors.push(`artifact run id mismatch: ${name}`);
      continue;
    }
    matches.push({
      attempt: parsed[2],
      sha: parsed[3].toLowerCase(),
    });
  }
  const attemptMatches = matches.filter(
    (item) => item.attempt === String(runAttempt),
  );
  const pool = attemptMatches.length > 0 ? attemptMatches : matches;
  if (pool.length === 0) {
    errors.push("tested merge commit cannot be resolved from run artifacts");
    return { ok: false, sha: null, errors };
  }
  const shas = [...new Set(pool.map((item) => item.sha))];
  if (shas.length !== 1) {
    errors.push("run artifacts disagree on the tested merge commit");
    return { ok: false, sha: null, errors };
  }
  return { ok: errors.length === 0, sha: shas[0], errors };
}

export function boundBaseFromMergeParents({ mergeParents, headSha }) {
  const head = normalizeGitSha(headSha, "head");
  if (!head.ok) return { ok: false, baseSha: null, errors: [head.reason] };
  const parents = Array.isArray(mergeParents)
    ? mergeParents.map((sha) => String(sha).toLowerCase())
    : [];
  if (parents.length !== 2) {
    return {
      ok: false,
      baseSha: null,
      errors: ["tested merge commit must have exactly two parents"],
    };
  }
  const bases = parents.filter((sha) => sha !== head.sha);
  if (bases.length !== 1) {
    return {
      ok: false,
      baseSha: null,
      errors: ["tested merge commit parents are not the bound base and head"],
    };
  }
  return { ok: true, baseSha: bases[0], errors: [] };
}

export function verifyShaBinding({
  event,
  headSha,
  baseSha,
  mergeSha,
  mergeParents,
  currentPullHeadSha,
  currentPullBaseSha,
  currentPullMergeSha,
}) {
  const errors = [];
  const head = normalizeGitSha(headSha, "head");
  if (!head.ok) errors.push(head.reason);
  const base = normalizeGitSha(baseSha, "base");
  if (!base.ok) errors.push(base.reason);

  if (event === "pull_request") {
    const merge = normalizeGitSha(mergeSha, "tested merge commit");
    if (!merge.ok) {
      errors.push(merge.reason ?? "tested merge commit cannot be resolved");
    } else if (head.ok && base.ok) {
      const parents = Array.isArray(mergeParents) ? mergeParents : [];
      if (parents.length !== 2) {
        errors.push("tested merge commit must have exactly two parents");
      } else {
        const normalized = parents.map((sha) => String(sha).toLowerCase());
        const expected = new Set([base.sha, head.sha]);
        if (
          normalized.length !== 2 ||
          !expected.has(normalized[0]) ||
          !expected.has(normalized[1])
        ) {
          errors.push(
            "tested merge commit parents are not the bound base and head",
          );
        }
      }
    }
    if (currentPullHeadSha) {
      const current = normalizeGitSha(currentPullHeadSha, "current PR head");
      if (!current.ok) errors.push(current.reason);
      else if (head.ok && current.sha !== head.sha) {
        errors.push("pull request head moved after the Compatibility run");
      }
    }
    if (currentPullBaseSha) {
      const current = normalizeGitSha(currentPullBaseSha, "current PR base");
      if (!current.ok) errors.push(current.reason);
      else if (base.ok && current.sha !== base.sha) {
        errors.push("pull request base moved after the Compatibility run");
      }
    }
    if (currentPullMergeSha) {
      const current = normalizeGitSha(
        currentPullMergeSha,
        "current PR merge commit",
      );
      const tested = normalizeGitSha(mergeSha, "tested merge commit");
      if (!current.ok) errors.push(current.reason);
      else if (tested.ok && current.sha !== tested.sha) {
        errors.push(
          "current pull request merge commit is not the tested merge commit for this run",
        );
      }
    }
  } else if (event === "push") {
    if (mergeSha && head.ok) {
      const merge = normalizeGitSha(mergeSha, "tested commit");
      if (!merge.ok) errors.push(merge.reason);
      else if (merge.sha !== head.sha) {
        errors.push("push evaluation commit does not match the main SHA");
      }
    }
  } else {
    errors.push(`unsupported Compatibility event: ${event ?? "missing"}`);
  }

  return {
    ok: errors.length === 0,
    errors,
    headSha: head.ok ? head.sha : null,
    baseSha: base.ok ? base.sha : null,
  };
}

export function verifyAttempt(runAttempt) {
  return normalizeRunAttempt(runAttempt, "runAttempt");
}

export function publicationTargets({ event, headSha, mergeSha }) {
  if (event === "push") return [headSha];
  const targets = [];
  if (mergeSha) targets.push(mergeSha);
  if (headSha && headSha !== mergeSha) targets.push(headSha);
  return targets;
}
