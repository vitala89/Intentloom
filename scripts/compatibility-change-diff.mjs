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

  let output;
  try {
    output = gitExec(
      ["diff", "--raw", "--find-renames", "-z", base.sha, head.sha],
      { cwd },
    );
  } catch {
    return {
      ok: false,
      reason: "changed path discovery failed",
      paths: [],
      entries: [],
    };
  }
  const inspected = inspectRawDiff(output);
  if (!inspected.ok) {
    return {
      ok: false,
      reason: inspected.reason,
      paths: [],
      entries: inspected.entries,
    };
  }
  const paths = [...new Set(inspected.entries.flatMap((entry) => entry.paths))];
  return {
    ok: true,
    paths,
    entries: inspected.entries,
    baseSha: base.sha,
    headSha: head.sha,
  };
}

/**
 * Parse `git diff --raw -z` output. Incomplete or truncated records fail closed.
 * Format: `:srcMode dstMode srcSha dstSha status\0path[\0path2]\0`
 */
export function inspectRawDiff(output) {
  if (typeof output !== "string") {
    return {
      ok: false,
      reason: "raw diff output is not a string",
      entries: [],
    };
  }
  if (output.length === 0) return { ok: true, entries: [] };

  const parts = output.split("\0");
  if (parts.at(-1) === "") parts.pop();
  const entries = [];
  for (let index = 0; index < parts.length;) {
    const meta = parts[index];
    if (!meta || !meta.startsWith(":")) {
      return {
        ok: false,
        reason: "raw diff is incomplete or truncated",
        entries,
      };
    }
    const fields = meta.slice(1).split(" ");
    if (fields.length < 5 || !fields[4]) {
      return {
        ok: false,
        reason: "raw diff record is truncated",
        entries,
      };
    }
    const [srcMode, dstMode, , , statusToken] = fields;
    const status = statusToken[0];
    if (status === "R" || status === "C") {
      const fromPath = parts[index + 1];
      const toPath = parts[index + 2];
      if (!fromPath || !toPath) {
        return {
          ok: false,
          reason: "raw rename or copy record is truncated",
          entries,
        };
      }
      entries.push({ status, srcMode, dstMode, paths: [fromPath, toPath] });
      index += 3;
      continue;
    }
    const path = parts[index + 1];
    if (!path) {
      return {
        ok: false,
        reason: "raw diff path is missing",
        entries,
      };
    }
    entries.push({ status, srcMode, dstMode, paths: [path] });
    index += 2;
  }
  return { ok: true, entries };
}

export function parseRawDiffNullSeparated(output) {
  return inspectRawDiff(output).entries;
}
