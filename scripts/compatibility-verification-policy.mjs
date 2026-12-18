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

export const POLICY_VERSION = "ci-o3-shadow-2";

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

const GIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;
const NULL_GIT_SHA = "0".repeat(40);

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
  "docs/governance/quality-exceptions.json",
  "docs/governance/dependency-exceptions.json",
  "docs/governance/file-name-exceptions.json",
]);

function extensionOf(path) {
  const base = path.split("/").at(-1) ?? "";
  const dot = base.lastIndexOf(".");
  if (dot <= 0) return "";
  return base.slice(dot).toLowerCase();
}

/**
 * Proven low-risk paths for a reduced *candidate* classification.
 * Narrow docs allowlist only. Governance exceptions, VitePress build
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
