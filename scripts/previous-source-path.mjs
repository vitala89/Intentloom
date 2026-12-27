import { execFileSync } from "node:child_process";
import { isGovernedProductionSource } from "./production-file-metrics.mjs";

export function parseRenameStatus(output) {
  const parts = output.split("\0");
  const previous = new Map();
  for (let index = 0; index < parts.length;) {
    const status = parts[index++];
    if (!status) break;
    if (status.startsWith("R") || status.startsWith("C")) {
      const from = parts[index++];
      const to = parts[index++];
      // Copies and moves from outside production scope are new files, not baselines.
      if (
        status.startsWith("R") &&
        from &&
        to &&
        isGovernedProductionSource(from) &&
        isGovernedProductionSource(to)
      ) {
        previous.set(to, from);
      }
      continue;
    }
    index += 1;
  }
  return previous;
}

export function renamedPreviousPaths(gitArgs, cwd) {
  const output = execFileSync(
    "git",
    [
      "-c",
      "diff.renames=true",
      "diff",
      "--name-status",
      "-z",
      "--find-renames",
      "--diff-filter=R",
      ...gitArgs,
    ],
    { encoding: "utf8", cwd },
  );
  return parseRenameStatus(output);
}

export function previousSourcePath(file, previousPaths) {
  return previousPaths.get(file) ?? file;
}
