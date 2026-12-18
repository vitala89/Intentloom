#!/usr/bin/env node
/**
 * Deterministic Compatibility change-impact classifier (CI-O3 shadow).
 * Uses exact base/head SHAs. Never trusts PR body, labels, or agent claims.
 */

import { execFileSync } from "node:child_process";
import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  isNullGitSha,
  isReducedCandidatePath,
  normalizeGitSha,
} from "./compatibility-verification-policy.mjs";

const RISK_FULL = "full";
const RISK_REDUCED_CANDIDATE = "reduced_candidate";

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

function gitExecFile(args, { cwd } = {}) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * List changed paths between two commits, including rename targets and
 * deleted paths. Uses argv-safe git invocation only.
 */
export function listChangedPaths({
  baseSha,
  headSha,
  cwd,
  gitExec = gitExecFile,
}) {
  const base = normalizeGitSha(baseSha, "base");
  const head = normalizeGitSha(headSha, "head");
  if (!base.ok) {
    return { ok: false, reason: base.reason, paths: [] };
  }
  if (!head.ok) {
    return { ok: false, reason: head.reason, paths: [] };
  }

  try {
    gitExec(["cat-file", "-e", `${base.sha}^{commit}`], { cwd });
  } catch {
    return {
      ok: false,
      reason: "base commit is missing from the local repository",
      paths: [],
    };
  }
  try {
    gitExec(["cat-file", "-e", `${head.sha}^{commit}`], { cwd });
  } catch {
    return {
      ok: false,
      reason: "head commit is missing from the local repository",
      paths: [],
    };
  }

  const output = gitExec(
    ["diff", "--name-status", "--find-renames", "-z", base.sha, head.sha],
    { cwd },
  );
  const paths = parseNameStatusNullSeparated(output);
  return { ok: true, paths, baseSha: base.sha, headSha: head.sha };
}

export function parseNameStatusNullSeparated(output) {
  const parts = output.split("\0").filter((part) => part.length > 0);
  const paths = [];
  for (let index = 0; index < parts.length;) {
    const status = parts[index];
    if (!status) break;
    const code = status[0];
    if (code === "R" || code === "C") {
      const fromPath = parts[index + 1];
      const toPath = parts[index + 2];
      if (fromPath) paths.push(fromPath);
      if (toPath) paths.push(toPath);
      index += 3;
      continue;
    }
    const path = parts[index + 1];
    if (path) paths.push(path);
    index += 2;
  }
  return [...new Set(paths)];
}

/**
 * Classify an explicit path list. Fail closed to full on any uncertainty.
 */
export function classifyChangedPaths(paths) {
  if (!Array.isArray(paths)) {
    return {
      riskClass: RISK_FULL,
      reasons: ["changed path list is unreliable"],
      reducedPaths: [],
      fullPaths: [],
    };
  }

  const reducedPaths = [];
  const fullPaths = [];
  for (const path of paths) {
    if (typeof path !== "string" || path.length === 0) {
      return {
        riskClass: RISK_FULL,
        reasons: ["encountered an empty or non-string path"],
        reducedPaths,
        fullPaths: [...fullPaths, String(path)],
      };
    }
    if (isReducedCandidatePath(path)) reducedPaths.push(path);
    else fullPaths.push(path);
  }

  if (paths.length === 0) {
    return {
      riskClass: RISK_FULL,
      reasons: ["no changed paths were observed; defaulting to full"],
      reducedPaths,
      fullPaths,
    };
  }
  if (fullPaths.length > 0 && reducedPaths.length > 0) {
    return {
      riskClass: RISK_FULL,
      reasons: [
        "mixed reduced-candidate and sensitive or unknown paths; defaulting to full",
      ],
      reducedPaths,
      fullPaths,
    };
  }
  if (fullPaths.length > 0) {
    return {
      riskClass: RISK_FULL,
      reasons: [
        "sensitive, unknown, or non-allowlisted paths require full verification",
      ],
      reducedPaths,
      fullPaths,
    };
  }
  return {
    riskClass: RISK_REDUCED_CANDIDATE,
    reasons: [
      "all changed paths match the reviewed docs-only reduced allowlist",
    ],
    reducedPaths,
    fullPaths,
  };
}

export function buildChangeImpactDecision(input) {
  const {
    event = "unknown",
    baseSha,
    headSha,
    runId,
    runAttempt,
    repository,
    paths,
    pathListOk = true,
    pathListReason,
    mode = "shadow",
  } = input;

  const head = normalizeGitSha(headSha, "head");
  if (!head.ok) {
    throw new Error(head.reason);
  }

  const reasons = [];
  let riskClass = RISK_FULL;
  let reducedPaths = [];
  let fullPaths = [];
  let resolvedBaseSha = null;
  let baseReliable = true;

  if (baseSha === undefined || baseSha === null || baseSha === "") {
    baseReliable = false;
    reasons.push("base SHA is missing; defaulting to full");
  } else if (isNullGitSha(baseSha)) {
    baseReliable = false;
    reasons.push("base SHA is a null Git object; defaulting to full");
  } else {
    const base = normalizeGitSha(baseSha, "base");
    if (!base.ok) {
      baseReliable = false;
      reasons.push(`${base.reason}; defaulting to full`);
    } else {
      resolvedBaseSha = base.sha;
    }
  }

  if (!pathListOk) {
    baseReliable = false;
    reasons.push(pathListReason ?? "changed path discovery failed");
  }

  if (baseReliable && pathListOk) {
    const classified = classifyChangedPaths(paths);
    riskClass = classified.riskClass;
    reducedPaths = classified.reducedPaths;
    fullPaths = classified.fullPaths;
    reasons.push(...classified.reasons);
  } else {
    const classified = classifyChangedPaths(Array.isArray(paths) ? paths : []);
    reducedPaths = classified.reducedPaths;
    fullPaths = classified.fullPaths;
    riskClass = RISK_FULL;
  }

  // Shadow mode always expects and runs the full six-job matrix.
  const expectedCompatibilityJobs = [...REQUIRED_COMPATIBILITY_JOBS];
  const executionPolicy = "full";

  if (
    repository === undefined ||
    repository === null ||
    String(repository).length === 0
  ) {
    reasons.push("repository binding is missing; defaulting to full");
    riskClass = RISK_FULL;
  }

  return {
    policyVersion: POLICY_VERSION,
    mode,
    event,
    baseSha: resolvedBaseSha,
    headSha: head.sha,
    baseReliable,
    riskClass,
    reasons,
    changedPaths: Array.isArray(paths) ? [...paths] : [],
    reducedPaths,
    fullPaths,
    expectedCompatibilityJobs,
    executionPolicy,
    reducedModeActive: false,
    runId: runId ?? null,
    runAttempt:
      runAttempt === undefined || runAttempt === null
        ? null
        : String(runAttempt),
    repository: repository ?? null,
  };
}

export function classifyRepositoryChange(options) {
  const {
    baseSha,
    headSha,
    cwd,
    event,
    runId,
    runAttempt,
    repository,
    gitExec,
  } = options;

  if (baseSha === undefined || baseSha === null || baseSha === "") {
    return buildChangeImpactDecision({
      event,
      baseSha,
      headSha,
      runId,
      runAttempt,
      repository,
      paths: [],
      pathListOk: false,
      pathListReason: "base SHA is missing",
    });
  }
  if (isNullGitSha(baseSha)) {
    return buildChangeImpactDecision({
      event,
      baseSha,
      headSha,
      runId,
      runAttempt,
      repository,
      paths: [],
      pathListOk: false,
      pathListReason: "base SHA is a null Git object",
    });
  }

  const listed = listChangedPaths({ baseSha, headSha, cwd, gitExec });
  return buildChangeImpactDecision({
    event,
    baseSha: listed.baseSha ?? baseSha,
    headSha: listed.headSha ?? headSha,
    runId,
    runAttempt,
    repository,
    paths: listed.paths,
    pathListOk: listed.ok,
    pathListReason: listed.reason,
  });
}

function main(argv = process.argv) {
  const baseSha = valueFor("--base", argv);
  const headSha = valueFor("--head", argv);
  const event = valueFor("--event", argv) ?? "unknown";
  const runId = valueFor("--run-id", argv);
  const runAttempt = valueFor("--run-attempt", argv);
  const repository = valueFor("--repository", argv);
  const outputPath = valueFor("--output", argv);
  const cwd = valueFor("--cwd", argv) ?? process.cwd();

  if (!baseSha || !headSha || !repository || !runId) {
    console.error(
      "Usage: node scripts/compatibility-change-impact.mjs --base <sha> --head <sha> --run-id <id> --repository <owner/repo> [--run-attempt <n>] [--event <name>] [--output <file>] [--cwd <dir>]",
    );
    process.exit(2);
  }

  const decision = classifyRepositoryChange({
    baseSha,
    headSha,
    cwd,
    event,
    runId,
    runAttempt,
    repository,
  });
  const json = `${JSON.stringify(decision, null, 2)}\n`;
  if (outputPath) writeFileSync(outputPath, json, "utf8");
  else process.stdout.write(json);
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
