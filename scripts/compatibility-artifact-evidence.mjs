/**
 * Inspect Compatibility artifact metadata only. Artifact names, downloads,
 * and pull-request merge SHAs are not independent merge provenance.
 * A partial rerun may reuse a successful producer job, so a prior-attempt
 * artifact is accepted only when that producer finished before this attempt.
 */

const TESTED_MERGE_ARTIFACT =
  /^(change-impact|compatibility-aggregate)-(\d+)-(\d+)-([0-9a-f]{40})$/iu;

const PRODUCER_JOBS = Object.freeze({
  "change-impact": "Change impact (shadow)",
  "compatibility-aggregate": "Compatibility aggregate (shadow)",
});

function artifactExpired(artifact, now) {
  if (artifact.expired === true) return "expired";
  if (artifact.expired !== false) return "unverified";
  if (
    typeof artifact.expires_at === "string" &&
    artifact.expires_at.length > 0
  ) {
    const expiresAt = Date.parse(artifact.expires_at);
    if (!Number.isFinite(expiresAt) || expiresAt <= now) return "expired";
  }
  return null;
}

function boundMetadata(artifact, context, parsed) {
  const name = typeof artifact?.name === "string" ? artifact.name : "";
  const expiry = artifactExpired(artifact, context.now);
  if (expiry === "expired") {
    return { error: `expired artifact rejected: ${name}` };
  }
  if (expiry === "unverified") {
    return { error: `artifact expiry is unverified: ${name}` };
  }
  if (String(artifact.workflow_run?.id ?? "") !== String(context.runId)) {
    return { error: `contradictory artifact workflow run: ${name}` };
  }
  if (
    context.headSha &&
    String(artifact.workflow_run?.head_sha ?? "").toLowerCase() !==
      String(context.headSha).toLowerCase()
  ) {
    return { error: `contradictory artifact head SHA: ${name}` };
  }
  if (!artifact.id) {
    return { error: `artifact id is missing: ${name}` };
  }
  return {
    accepted: {
      id: artifact.id,
      name,
      kind: parsed[1],
      attempt: Number(parsed[3]),
      sha: parsed[4].toLowerCase(),
    },
  };
}

function inspectMergeArtifact(artifact, context) {
  const name = typeof artifact?.name === "string" ? artifact.name : "";
  const parsed = TESTED_MERGE_ARTIFACT.exec(name);
  if (!parsed) return { skip: true };
  if (parsed[2] !== String(context.runId)) {
    return { error: `contradictory artifact run id: ${name}` };
  }
  const attempt = Number(parsed[3]);
  if (!Number.isInteger(attempt) || attempt < 1) {
    return { error: `artifact attempt is invalid: ${name}` };
  }
  if (attempt > Number(context.runAttempt)) {
    return { error: `future-attempt artifact rejected: ${name}` };
  }
  if (attempt < Number(context.runAttempt)) {
    return {
      prior: {
        artifact,
        name,
        kind: parsed[1],
        attempt,
        sha: parsed[4].toLowerCase(),
      },
    };
  }
  return boundMetadata(artifact, context, parsed);
}

function contradictoryCurrentArtifacts(current) {
  const errors = [];
  const byKind = new Map();
  for (const artifact of current) {
    const seen = byKind.get(artifact.kind) ?? [];
    seen.push(artifact);
    byKind.set(artifact.kind, seen);
  }
  for (const [kind, items] of byKind) {
    if (items.length > 1) {
      errors.push(`contradictory duplicate ${kind} artifacts`);
    }
  }
  const shas = [...new Set(current.map((item) => item.sha))];
  if (shas.length > 1) {
    errors.push("contradictory artifact merge SHAs");
  }
  return errors;
}

function producerReuse(kind, context) {
  const jobName = PRODUCER_JOBS[kind];
  if (!Array.isArray(context.jobs) || !context.runStartedAt) {
    return { reused: false, unverified: true };
  }
  const matches = context.jobs.filter((job) => job?.name === jobName);
  if (matches.length !== 1) {
    return { error: `expected exactly one ${jobName} job` };
  }
  const job = matches[0];
  if (job.conclusion !== "success" || job.status !== "completed") {
    return { error: `${jobName} did not succeed for artifact reuse` };
  }
  const completedAt = Date.parse(job.completed_at);
  const startedAt = Date.parse(context.runStartedAt);
  if (!Number.isFinite(completedAt) || !Number.isFinite(startedAt)) {
    return { error: `${jobName} reuse timestamps are missing or invalid` };
  }
  return { reused: completedAt < startedAt };
}

function selectPriorArtifact(kind, priors, context) {
  const matches = priors.filter((item) => item.kind === kind);
  const byAttempt = new Map();
  for (const item of matches) {
    const seen = byAttempt.get(item.attempt) ?? [];
    seen.push(item);
    byAttempt.set(item.attempt, seen);
  }
  for (const items of byAttempt.values()) {
    if (items.length > 1) {
      return { error: `contradictory duplicate ${kind} artifacts` };
    }
  }
  const latestAttempt = Math.max(0, ...matches.map((item) => item.attempt));
  const selected = matches.find((item) => item.attempt === latestAttempt);
  if (!selected) {
    return { error: `no reusable ${kind} artifact for this run` };
  }
  const parsed = TESTED_MERGE_ARTIFACT.exec(selected.name);
  const bound = boundMetadata(selected.artifact, context, parsed);
  if (bound.error) return bound;
  return { accepted: [bound.accepted] };
}

function selectKindArtifact(kind, current, priors, context) {
  const present = current.filter((item) => item.kind === kind);
  if (present.length > 0) return { accepted: present };
  const reuse = producerReuse(kind, context);
  if (reuse.error) return { error: reuse.error };
  if (reuse.unverified || !reuse.reused) {
    if (!reuse.unverified) {
      return {
        error: `current ${kind} artifact is missing after ${PRODUCER_JOBS[kind]} ran in this attempt`,
      };
    }
    return { missing: true };
  }
  return selectPriorArtifact(kind, priors, context);
}

function collectBoundArtifacts(artifacts, context, errors) {
  const current = [];
  const priors = [];
  for (const artifact of artifacts) {
    const inspected = inspectMergeArtifact(artifact, context);
    if (inspected.skip) continue;
    if (inspected.error) {
      errors.push(inspected.error);
      continue;
    }
    if (inspected.prior) {
      priors.push(inspected.prior);
      continue;
    }
    current.push(inspected.accepted);
  }
  errors.push(...contradictoryCurrentArtifacts(current));
  return { current, priors };
}

function selectBoundArtifacts({ current, priors }, context, errors) {
  const selected = [];
  for (const kind of Object.keys(PRODUCER_JOBS)) {
    const choice = selectKindArtifact(kind, current, priors, context);
    if (choice.error) errors.push(choice.error);
    else if (choice.accepted) selected.push(...choice.accepted);
  }
  return selected;
}

/**
 * Select bound artifact metadata. Current-attempt evidence is preferred.
 * Prior-attempt evidence is reused only with producer provenance.
 * The name SHA is diagnostic only.
 */
export function resolveTestedMergeSha({
  artifacts,
  runId,
  runAttempt,
  headSha,
  jobs,
  runStartedAt,
  now = Date.now(),
}) {
  const errors = [];
  if (!Array.isArray(artifacts)) {
    return {
      ok: false,
      sha: null,
      artifacts: [],
      errors: ["run artifacts payload is missing"],
    };
  }
  const context = { runId, runAttempt, headSha, jobs, runStartedAt, now };
  const collected = collectBoundArtifacts(artifacts, context, errors);
  const selected = selectBoundArtifacts(collected, context, errors);
  const kinds = new Set(selected.map((item) => item.kind));
  if (!kinds.has("change-impact") || !kinds.has("compatibility-aggregate")) {
    errors.push(
      "tested merge commit cannot be resolved from current-attempt artifacts",
    );
  }
  errors.push(...contradictoryCurrentArtifacts(selected));
  const uniqueErrors = [...new Set(errors)];
  const sha =
    selected.length > 0 && uniqueErrors.length === 0 ? selected[0].sha : null;
  return {
    ok: uniqueErrors.length === 0,
    sha,
    artifacts: selected,
    errors: uniqueErrors,
  };
}

/**
 * Independent merge provenance. Pull-request runs have no GitHub field that
 * names the merge commit the run tested, so they stay unverified.
 */
export function independentMergeProvenance({ event, headSha, candidateSha }) {
  if (event === "push") {
    const head = String(headSha ?? "").toLowerCase();
    if (!/^[0-9a-f]{40}$/u.test(head)) {
      return {
        ok: false,
        verified: false,
        diagnosticOnly: true,
        sha: null,
        errors: ["push evaluation commit cannot be resolved"],
      };
    }
    if (candidateSha && String(candidateSha).toLowerCase() !== head) {
      return {
        ok: false,
        verified: false,
        diagnosticOnly: true,
        sha: null,
        errors: ["contradictory artifact SHA for the push evaluation commit"],
      };
    }
    return {
      ok: true,
      verified: true,
      diagnosticOnly: false,
      sha: head,
      errors: [],
    };
  }
  return {
    ok: false,
    verified: false,
    diagnosticOnly: true,
    sha: candidateSha ? String(candidateSha).toLowerCase() : null,
    errors: [
      "pull request merge provenance lacks independent authoritative evidence",
    ],
  };
}
