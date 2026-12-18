/**
 * Shared Compatibility verification policy for CI-O3 shadow mode.
 * Reduced execution is not active; classification is evidence only.
 */

export const POLICY_VERSION = "ci-o3-shadow-1";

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

const GIT_SHA_PATTERN = /^[0-9a-f]{40}$/i;
const NULL_GIT_SHA = "0".repeat(40);

/**
 * Proven low-risk paths for a reduced *candidate* classification.
 * Conservative: documentation tree only. Everything else is full.
 */
export function isReducedCandidatePath(path) {
  if (typeof path !== "string" || path.length === 0) return false;
  if (path.includes("\0") || path.includes("\\")) return false;
  if (path.startsWith("/") || path.includes("..")) return false;
  return path === "docs" || path.startsWith("docs/");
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
