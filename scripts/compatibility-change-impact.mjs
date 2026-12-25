#!/usr/bin/env node
/**
 * Deterministic Compatibility change-impact classifier (CI-O7 shadow).
 * Uses exact base/head SHAs. Never trusts PR body, labels, or agent claims.
 */

import { realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  listChangedPaths,
  parseRawDiffNullSeparated,
} from "./compatibility-change-diff.mjs";
import {
  PATH_DERIVED_EVENTS,
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  TWO_CELL_EXECUTION_ACTIVE,
  isFullForceGitMode,
  isNullGitSha,
  isReducedCandidatePath,
  isTestsPath,
  normalizeGitSha,
  normalizeRunAttempt,
  proposedJobsForEventClass,
  resolveEventClass,
} from "./compatibility-verification-policy.mjs";

export { listChangedPaths, parseRawDiffNullSeparated };

const RISK_FULL = "full";
const RISK_REDUCED_CANDIDATE = "reduced_candidate";

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

function isNonEmptyPath(path) {
  return typeof path === "string" && path.length > 0;
}

function toChangeEntries(pathsOrEntries) {
  if (!Array.isArray(pathsOrEntries)) return null;
  const entries = [];
  for (const item of pathsOrEntries) {
    if (typeof item === "string") {
      if (!isNonEmptyPath(item)) return null;
      entries.push({ paths: [item], srcMode: null, dstMode: null });
      continue;
    }
    if (!item || typeof item !== "object" || Array.isArray(item)) return null;
    const paths = Array.isArray(item.paths)
      ? item.paths
      : typeof item.path === "string"
        ? [item.path]
        : null;
    if (!paths || paths.length === 0 || !paths.every(isNonEmptyPath)) {
      return null;
    }
    entries.push({
      paths,
      srcMode: item.srcMode ?? null,
      dstMode: item.dstMode ?? null,
    });
  }
  return entries;
}

/**
 * Classify an explicit path or mode-aware entry list. Fail closed to full.
 */
export function classifyChangedPaths(pathsOrEntries) {
  const entries = toChangeEntries(pathsOrEntries);
  if (entries === null) {
    return {
      riskClass: RISK_FULL,
      reasons: ["changed path list is unreliable"],
      reducedPaths: [],
      fullPaths: [],
    };
  }

  const reducedPaths = [];
  const fullPaths = [];
  const reasons = [];

  for (const entry of entries) {
    if (
      isFullForceGitMode(entry.srcMode) ||
      isFullForceGitMode(entry.dstMode)
    ) {
      reasons.push(
        "executable, symlink, or gitlink Git modes require full verification",
      );
      for (const path of entry.paths) fullPaths.push(path);
      continue;
    }
    for (const path of entry.paths) {
      if (typeof path !== "string" || path.length === 0) {
        return {
          riskClass: RISK_FULL,
          reasons: ["encountered an empty or non-string path"],
          reducedPaths,
          fullPaths: [...fullPaths, String(path)],
        };
      }
      if (isTestsPath(path)) {
        reasons.push("tests/** changes are platform-sensitive");
        fullPaths.push(path);
        continue;
      }
      if (isReducedCandidatePath(path)) reducedPaths.push(path);
      else fullPaths.push(path);
    }
  }

  const uniqueReasons = [...new Set(reasons)];
  if (
    entries.length === 0 ||
    (reducedPaths.length === 0 && fullPaths.length === 0)
  ) {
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
        ...uniqueReasons,
        "mixed reduced-candidate and sensitive or unknown paths; defaulting to full",
      ],
      reducedPaths,
      fullPaths,
    };
  }
  if (fullPaths.length > 0) {
    return {
      riskClass: RISK_FULL,
      reasons:
        uniqueReasons.length > 0
          ? uniqueReasons
          : [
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
    entries,
    pathListOk = true,
    pathListReason,
    mode = "shadow",
  } = input;

  const head = normalizeGitSha(headSha, "head");
  if (!head.ok) throw new Error(head.reason);

  const attempt = normalizeRunAttempt(runAttempt, "runAttempt");
  if (!attempt.ok) throw new Error(attempt.reason);

  if (runId === undefined || runId === null || String(runId).length === 0) {
    throw new Error("runId is required");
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

  const classificationInput = Array.isArray(entries)
    ? entries
    : Array.isArray(paths)
      ? paths
      : [];

  if (baseReliable && pathListOk) {
    const classified = classifyChangedPaths(classificationInput);
    riskClass = classified.riskClass;
    reducedPaths = classified.reducedPaths;
    fullPaths = classified.fullPaths;
    reasons.push(...classified.reasons);
  } else {
    const classified = classifyChangedPaths(classificationInput);
    reducedPaths = classified.reducedPaths;
    fullPaths = classified.fullPaths;
    riskClass = RISK_FULL;
  }

  if (
    repository === undefined ||
    repository === null ||
    String(repository).length === 0
  ) {
    reasons.push("repository binding is missing; defaulting to full");
    riskClass = RISK_FULL;
  }

  const knownEvents = [
    ...PATH_DERIVED_EVENTS,
    "schedule",
    "workflow_dispatch",
    "pre_release",
  ];
  if (!knownEvents.includes(event)) {
    reasons.push("unknown event is fail-closed to platform-sensitive");
    riskClass = RISK_FULL;
  }

  const eventClass = resolveEventClass({
    event,
    riskClass,
    baseReliable,
    pathListOk: pathListOk && baseReliable,
  });
  if (eventClass !== "development") {
    riskClass = eventClass === "platform_sensitive" ? RISK_FULL : riskClass;
  }

  const changedPaths = Array.isArray(paths)
    ? [...paths]
    : Array.isArray(entries)
      ? [...new Set(entries.flatMap((entry) => entry.paths ?? []))]
      : [];

  return {
    policyVersion: POLICY_VERSION,
    mode,
    event,
    baseSha: resolvedBaseSha,
    headSha: head.sha,
    baseReliable,
    riskClass,
    eventClass,
    reasons: reasons.length > 0 ? reasons : ["classification completed"],
    changedPaths,
    reducedPaths,
    fullPaths,
    expectedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    proposedCompatibilityJobs: proposedJobsForEventClass(eventClass),
    enforcedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    executionPolicy: "full",
    reducedModeActive: false,
    twoCellExecutionActive: TWO_CELL_EXECUTION_ACTIVE,
    runId: String(runId),
    runAttempt: attempt.runAttempt,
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
      entries: [],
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
      entries: [],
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
    entries: listed.entries,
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

  if (!baseSha || !headSha || !repository || !runId || !runAttempt) {
    console.error(
      "Usage: node scripts/compatibility-change-impact.mjs --base <sha> --head <sha> --run-id <id> --run-attempt <n> --repository <owner/repo> [--event <name>] [--output <file>] [--cwd <dir>]",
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
