import { execFileSync } from "node:child_process";

export function parseRenameStatus(output) {
  const parts = output.split("\0");
  const previous = new Map();
  for (let index = 0; index < parts.length;) {
    const status = parts[index++];
    if (!status) break;
    if (status.startsWith("R") || status.startsWith("C")) {
      const from = parts[index++];
      const to = parts[index++];
      if (from && to) previous.set(to, from);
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
      "diff",
      "--name-status",
      "-z",
      "--find-renames",
      "--diff-filter=RC",
      ...gitArgs,
    ],
    { encoding: "utf8", cwd },
  );
  return parseRenameStatus(output);
}

export function previousSourcePath(file, previousPaths) {
  return previousPaths.get(file) ?? file;
}
