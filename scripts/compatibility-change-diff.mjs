/**
 * Argv-safe Git diff helpers for Compatibility change-impact classification.
 */

import { execFileSync } from "node:child_process";
import { normalizeGitSha } from "./compatibility-verification-policy.mjs";

export function gitExecFile(args, { cwd } = {}) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/**
 * List changed paths and Git modes between two commits, including rename
 * targets and deletions.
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
    return { ok: false, reason: base.reason, paths: [], entries: [] };
  }
  if (!head.ok) {
    return { ok: false, reason: head.reason, paths: [], entries: [] };
  }

  try {
    gitExec(["cat-file", "-e", `${base.sha}^{commit}`], { cwd });
  } catch {
    return {
      ok: false,
      reason: "base commit is missing from the local repository",
      paths: [],
      entries: [],
    };
  }
  try {
    gitExec(["cat-file", "-e", `${head.sha}^{commit}`], { cwd });
  } catch {
    return {
      ok: false,
      reason: "head commit is missing from the local repository",
      paths: [],
      entries: [],
    };
  }

  const output = gitExec(
    ["diff", "--raw", "--find-renames", "-z", base.sha, head.sha],
    { cwd },
  );
  const entries = parseRawDiffNullSeparated(output);
  const paths = [...new Set(entries.flatMap((entry) => entry.paths))];
  return { ok: true, paths, entries, baseSha: base.sha, headSha: head.sha };
}

/**
 * Parse `git diff --raw -z` output into path/mode entries.
 * Format: `:srcMode dstMode srcSha dstSha status\0path[\0path2]\0`
 */
export function parseRawDiffNullSeparated(output) {
  const parts = output.split("\0").filter((part) => part.length > 0);
  const entries = [];
  for (let index = 0; index < parts.length;) {
    const meta = parts[index];
    if (!meta || !meta.startsWith(":")) break;
    const fields = meta.slice(1).split(" ");
    if (fields.length < 5) {
      index += 1;
      continue;
    }
    const [srcMode, dstMode, , , statusToken] = fields;
    const status = statusToken[0];
    if (status === "R" || status === "C") {
      const fromPath = parts[index + 1];
      const toPath = parts[index + 2];
      const paths = [];
      if (fromPath) paths.push(fromPath);
      if (toPath) paths.push(toPath);
      entries.push({ status, srcMode, dstMode, paths });
      index += 3;
      continue;
    }
    const path = parts[index + 1];
    entries.push({
      status,
      srcMode,
      dstMode,
      paths: path ? [path] : [],
    });
    index += 2;
  }
  return entries;
}
