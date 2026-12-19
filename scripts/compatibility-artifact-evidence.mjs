/**
 * Inspect Compatibility artifact metadata only. Artifact names, downloads,
 * and pull-request merge SHAs are not independent merge provenance.
 */

const TESTED_MERGE_ARTIFACT =
  /^(change-impact|compatibility-aggregate)-(\d+)-(\d+)-([0-9a-f]{40})$/iu;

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
  if (attempt < Number(context.runAttempt)) return { skip: true };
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
      sha: parsed[4].toLowerCase(),
    },
  };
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

/**
 * Select current-attempt artifact metadata. The name SHA is diagnostic only.
 */
export function resolveTestedMergeSha({
  artifacts,
  runId,
  runAttempt,
  headSha,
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
  const current = [];
  for (const artifact of artifacts) {
    const inspected = inspectMergeArtifact(artifact, {
      runId,
      runAttempt,
      headSha,
      now,
    });
    if (inspected.skip) continue;
    if (inspected.error) {
      errors.push(inspected.error);
      continue;
    }
    current.push(inspected.accepted);
  }
  errors.push(...contradictoryCurrentArtifacts(current));
  const kinds = new Set(current.map((item) => item.kind));
  if (!kinds.has("change-impact") || !kinds.has("compatibility-aggregate")) {
    errors.push(
      "tested merge commit cannot be resolved from current-attempt artifacts",
    );
  }
  const sha = current.length > 0 && errors.length === 0 ? current[0].sha : null;
  return {
    ok: errors.length === 0,
    sha,
    artifacts: current,
    errors,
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
