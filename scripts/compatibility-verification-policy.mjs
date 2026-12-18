/**
 * Shared Compatibility verification policy for CI-O3 shadow mode.
 * Reduced execution is not active; classification is evidence only.
 *
 * Trust boundary: these scripts on the checked-out commit are the only
 * authority for reduced-candidate classification and aggregate validation.
 * Untrusted PR text, labels, and agent claims never authorize reduced
 * verification. The aggregate gate must enforce the canonical six-job set
 * independently of classifier artifacts before any future Ruleset activation.
 */

export const POLICY_VERSION = "ci-o3-shadow-3";

export const REQUIRED_COMPATIBILITY_JOBS = Object.freeze([
  "ubuntu-latest / Node 22",
  "ubuntu-latest / Node 24",
  "windows-latest / Node 22",
  "windows-latest / Node 24",
  "macos-latest / Node 22",
  "macos-latest / Node 24",
]);

/** Future reduced matrix (not executed in shadow mode). */
export const REDUCED_COMPATIBILITY_JOBS = Object.freeze([
  "ubuntu-latest / Node 22",
  "ubuntu-latest / Node 24",
  "windows-latest / Node 22",
  "macos-latest / Node 22",
]);

export const RISK_CLASSES = Object.freeze(["full", "reduced_candidate"]);
export const EXECUTION_POLICIES = Object.freeze(["full"]);
export const POLICY_MODES = Object.freeze(["shadow"]);

/** Git tree modes that always require full verification. */
export const FULL_FORCE_GIT_MODES = Object.freeze([
  "100755", // executable
  "120000", // symlink
  "160000", // gitlink / submodule
]);

const GIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;
const NULL_GIT_SHA = "0".repeat(40);
const RUN_ATTEMPT_PATTERN = /^[1-9][0-9]*$/u;

/** Docs extensions that may be reduced candidates. Unknown extensions → full. */
const REDUCED_DOC_EXTENSIONS = Object.freeze([
  ".md",
  ".mdx",
  ".txt",
  ".svg",
  ".png",
  ".jpg",
  ".jpeg",
  ".gif",
  ".webp",
  ".html",
  ".css",
  ".drawio",
  ".excalidraw",
]);

/** Executable or build-config extensions under docs/ always require full. */
const FULL_FORCE_EXTENSIONS = Object.freeze([
  ".mjs",
  ".cjs",
  ".js",
  ".ts",
  ".mts",
  ".cts",
  ".sh",
  ".bash",
  ".py",
  ".rb",
  ".pl",
  ".ps1",
]);

const FULL_FORCE_PREFIXES = Object.freeze([
  "docs/.vitepress/",
  "docs/governance/",
]);

function extensionOf(path) {
  const base = path.split("/").at(-1) ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot).toLowerCase();
}

/**
 * Proven low-risk paths for a reduced *candidate* classification.
 * Narrow docs allowlist only. Governance policy tree, VitePress build
 * configuration, executables, and unknown extensions require full.
 */
export function isReducedCandidatePath(path) {
  if (typeof path !== "string" || path.length === 0) return false;
  if (path.includes("\0") || path.includes("\\")) return false;
  if (path.startsWith("/") || path.includes("..")) return false;
  if (!(path === "docs" || path.startsWith("docs/"))) return false;
  if (path === "docs" || path.endsWith("/")) return false;

  for (const prefix of FULL_FORCE_PREFIXES) {
    if (path === prefix.replace(/\/$/u, "") || path.startsWith(prefix)) {
      return false;
    }
  }
  if (path.includes("exception")) return false;

  const ext = extensionOf(path);
  if (!ext) return false;
  if (FULL_FORCE_EXTENSIONS.includes(ext)) return false;
  if (ext === ".json") return false;
  if (baseNameLooksLikeConfig(path)) return false;
  return REDUCED_DOC_EXTENSIONS.includes(ext);
}

function baseNameLooksLikeConfig(path) {
  const base = (path.split("/").at(-1) ?? "").toLowerCase();
  return (
    base === "config.mts" ||
    base === "config.ts" ||
    base === "config.js" ||
    base === "config.mjs" ||
    base.endsWith(".config.mts") ||
    base.endsWith(".config.ts") ||
    base.endsWith(".config.js") ||
    base.endsWith(".config.mjs")
  );
}

export function isFullForceGitMode(mode) {
  if (mode === undefined || mode === null) return false;
  const normalized = String(mode).padStart(6, "0");
  return FULL_FORCE_GIT_MODES.includes(normalized);
}

export function normalizeGitSha(value, label = "sha") {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`${label} is required`);
  }
  const trimmed = value.trim();
  if (trimmed === NULL_GIT_SHA) {
    return { ok: false, reason: `${label} is a null Git SHA` };
  }
  if (!GIT_SHA_PATTERN.test(trimmed)) {
    throw new Error(`${label} must be a 40-character hexadecimal Git SHA`);
  }
  return { ok: true, sha: trimmed.toLowerCase() };
}

export function isNullGitSha(value) {
  return typeof value === "string" && value.trim() === NULL_GIT_SHA;
}

/**
 * Run attempts are required for evidence and job binding. Missing values
 * fail closed so a rerun cannot reuse stale attempt-scoped artifacts.
 */
export function normalizeRunAttempt(value, label = "runAttempt") {
  if (value === undefined || value === null || String(value).length === 0) {
    return { ok: false, reason: `${label} is required` };
  }
  const normalized = String(value).trim();
  if (!RUN_ATTEMPT_PATTERN.test(normalized)) {
    return {
      ok: false,
      reason: `${label} must be a positive integer string`,
    };
  }
  return { ok: true, runAttempt: normalized };
}

/**
 * The aggregate gate always enforces this set. Classifier artifacts may not
 * shrink, expand, duplicate, or invent expected jobs.
 */
export function validateCanonicalExpectedJobs(expectedJobs) {
  const errors = [];
  if (!Array.isArray(expectedJobs)) {
    return {
      ok: false,
      errors: ["expectedJobs must be an array of the canonical six job names"],
    };
  }
  if (expectedJobs.length === 0) {
    return { ok: false, errors: ["expectedJobs must not be empty"] };
  }
  if (expectedJobs.length !== REQUIRED_COMPATIBILITY_JOBS.length) {
    errors.push(
      `expectedJobs must contain exactly ${REQUIRED_COMPATIBILITY_JOBS.length} canonical jobs`,
    );
  }
  const seen = new Set();
  for (const name of expectedJobs) {
    if (typeof name !== "string" || name.length === 0) {
      errors.push("expectedJobs contains a non-string or empty job name");
      continue;
    }
    if (!REQUIRED_COMPATIBILITY_JOBS.includes(name)) {
      errors.push(`unknown expected Compatibility job: ${name}`);
    }
    if (seen.has(name)) {
      errors.push(`duplicated expected Compatibility job: ${name}`);
    }
    seen.add(name);
  }
  for (const required of REQUIRED_COMPATIBILITY_JOBS) {
    if (!seen.has(required)) {
      errors.push(`missing canonical Compatibility job: ${required}`);
    }
  }
  return { ok: errors.length === 0, errors };
}

function requireStringArray(value, field, { allowEmpty = true } = {}) {
  if (!Array.isArray(value)) {
    return [`change-impact ${field} must be an array of strings`];
  }
  if (!allowEmpty && value.length === 0) {
    return [`change-impact ${field} must not be empty`];
  }
  const errors = [];
  for (const item of value) {
    if (typeof item !== "string") {
      errors.push(`change-impact ${field} must contain only strings`);
      break;
    }
  }
  return errors;
}

/**
 * Complete change-impact evidence schema used by the aggregate gate.
 * Attempt-scoped binding rejects stale rerun artifacts.
 */
export function validateChangeImpactSchema(changeImpact) {
  const errors = [];
  if (
    changeImpact === null ||
    typeof changeImpact !== "object" ||
    Array.isArray(changeImpact)
  ) {
    return {
      ok: false,
      errors: ["change-impact evidence must be a JSON object"],
    };
  }

  const requiredFields = [
    "policyVersion",
    "mode",
    "event",
    "baseSha",
    "headSha",
    "baseReliable",
    "riskClass",
    "reasons",
    "changedPaths",
    "reducedPaths",
    "fullPaths",
    "executionPolicy",
    "reducedModeActive",
    "expectedCompatibilityJobs",
    "runId",
    "runAttempt",
    "repository",
  ];
  for (const field of requiredFields) {
    if (!(field in changeImpact) || changeImpact[field] === undefined) {
      errors.push(`change-impact evidence missing required field: ${field}`);
    }
  }

  if (changeImpact.policyVersion !== POLICY_VERSION) {
    errors.push(
      `change-impact policyVersion mismatch: expected ${POLICY_VERSION}`,
    );
  }
  if (!POLICY_MODES.includes(changeImpact.mode)) {
    errors.push(
      `change-impact mode must be one of: ${POLICY_MODES.join(", ")}`,
    );
  }
  if (
    typeof changeImpact.event !== "string" ||
    changeImpact.event.length === 0
  ) {
    errors.push("change-impact event must be a non-empty string");
  }
  if (!RISK_CLASSES.includes(changeImpact.riskClass)) {
    errors.push(
      `change-impact riskClass must be one of: ${RISK_CLASSES.join(", ")}`,
    );
  }
  if (!EXECUTION_POLICIES.includes(changeImpact.executionPolicy)) {
    errors.push(
      `change-impact executionPolicy must be one of: ${EXECUTION_POLICIES.join(", ")}`,
    );
  }
  if (changeImpact.reducedModeActive !== false) {
    errors.push("reduced mode must not be active during shadow validation");
  }
  if (typeof changeImpact.baseReliable !== "boolean") {
    errors.push("change-impact baseReliable must be a boolean");
  }

  errors.push(
    ...requireStringArray(changeImpact.reasons, "reasons", {
      allowEmpty: false,
    }),
  );
  errors.push(...requireStringArray(changeImpact.changedPaths, "changedPaths"));
  errors.push(...requireStringArray(changeImpact.reducedPaths, "reducedPaths"));
  errors.push(...requireStringArray(changeImpact.fullPaths, "fullPaths"));

  if (changeImpact.baseReliable === true) {
    try {
      const base = normalizeGitSha(changeImpact.baseSha, "evidence base");
      if (!base.ok) errors.push(base.reason);
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  } else if (
    changeImpact.baseSha !== null &&
    changeImpact.baseSha !== undefined
  ) {
    if (typeof changeImpact.baseSha !== "string") {
      errors.push("change-impact baseSha must be a string or null");
    } else if (!isNullGitSha(changeImpact.baseSha)) {
      try {
        const base = normalizeGitSha(changeImpact.baseSha, "evidence base");
        if (!base.ok) errors.push(base.reason);
      } catch (error) {
        errors.push(error instanceof Error ? error.message : String(error));
      }
    }
  }

  const attempt = normalizeRunAttempt(
    changeImpact.runAttempt,
    "change-impact runAttempt",
  );
  if (!attempt.ok) errors.push(attempt.reason);

  const expectedCheck = validateCanonicalExpectedJobs(
    changeImpact.expectedCompatibilityJobs,
  );
  if (!expectedCheck.ok) errors.push(...expectedCheck.errors);

  return { ok: errors.length === 0, errors };
}
