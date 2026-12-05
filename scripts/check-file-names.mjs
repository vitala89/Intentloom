import { execFileSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const scope = ["packages", "apps", "tests"];
const exceptionPath = "docs/governance/file-name-exceptions.json";
const milestone =
  /^(?:[cdehlmnqrsuw][0-9]+[a-z]?|p[0-9]+(?:[a-z][0-9]*[a-z]?)?|(?:phase|slice|ticket|pr)[0-9]+[a-z]?|#[0-9]+)$/i;
const technicalSegments = new Set([
  "e2e",
  "l10n",
  "s3",
  "d3",
  "w3c",
  "h264",
  "h265",
  "p256",
  "p384",
  "p521",
]);
const genericBasenames = new Set([
  "utils",
  "util",
  "helpers",
  "helper",
  "common",
  "misc",
  "shared",
  "manager",
  "managers",
  "service",
  "services",
  "processor",
  "processors",
  "handlers",
]);
const restrictedLayer =
  /^packages\/(?:application\/src|protocol|core|validator)\//;

export function collectViolations(paths) {
  const violations = {
    "milestone-code": new Set(),
    "dumping-ground": new Set(),
    "layer-suffix": new Set(),
  };

  for (const path of paths) {
    const parts = path.split("/");
    if (parts.length < 2 || !scope.includes(parts[0])) continue;

    for (const [index, name] of parts.entries()) {
      const segments = name.toLowerCase().split(/[-_.]/);
      if (
        segments.some(
          (segment) =>
            !technicalSegments.has(segment) && milestone.test(segment),
        )
      ) {
        violations["milestone-code"].add(parts.slice(0, index + 1).join("/"));
      }
    }

    const stem = parts.at(-1).split(".")[0].toLowerCase();
    if (genericBasenames.has(stem)) violations["dumping-ground"].add(path);
    if (restrictedLayer.test(path) && /-(?:cli|fixtures)$/.test(stem)) {
      violations["layer-suffix"].add(path);
    }
  }

  return Object.fromEntries(
    Object.entries(violations).map(([rule, matches]) => [
      rule,
      [...matches].toSorted(),
    ]),
  );
}

export function checkExceptions(violations, exceptions, baseline) {
  const errors = [];
  if (
    !exceptions ||
    Object.keys(exceptions).length !== Object.keys(violations).length
  ) {
    return [
      "The file name exception list must contain exactly the expected categories.",
    ];
  }

  for (const [rule, paths] of Object.entries(violations)) {
    const entries = exceptions[rule];
    if (
      !Array.isArray(entries) ||
      entries.some((entry) => typeof entry !== "string") ||
      new Set(entries).size !== entries.length
    ) {
      errors.push(`${rule}: expected a list of unique exception paths.`);
      continue;
    }

    const active = new Set(paths);
    const allowed = new Set(entries);
    const previous = new Set(baseline[rule]);
    for (const path of allowed) {
      if (!active.has(path))
        errors.push(`${rule}: remove stale exception: ${path}`);
      if (!previous.has(path))
        errors.push(`${rule}: new exception is forbidden: ${path}`);
    }
    for (const path of active) {
      if (!allowed.has(path)) errors.push(`${rule}: rename: ${path}`);
    }
  }
  return errors;
}

function git(...args) {
  return execFileSync("git", args, { encoding: "utf8" });
}

function trackedPaths(ref) {
  const args = ref
    ? ["ls-tree", "-r", "--name-only", "-z", ref]
    : ["ls-files", "-z"];
  return git(...args, "--", ...scope)
    .split("\0")
    .filter(Boolean);
}

function baselineExceptions(base) {
  const exceptionsExist = git(
    "ls-tree",
    "--name-only",
    base,
    "--",
    exceptionPath,
  );
  // When this check first lands, only violations already in the base are eligible.
  return exceptionsExist
    ? JSON.parse(git("show", `${base}:${exceptionPath}`))
    : collectViolations(trackedPaths(base));
}

function main(args) {
  if (args.length && (args.length !== 2 || args[0] !== "--base")) {
    throw new Error("Usage: node scripts/check-file-names.mjs [--base <ref>]");
  }
  const base = git(
    "rev-parse",
    "--verify",
    "--end-of-options",
    `${args[1] ?? "HEAD"}^{commit}`,
  ).trim();
  const violations = collectViolations(trackedPaths());
  const exceptions = JSON.parse(git("show", `:${exceptionPath}`));
  const errors = checkExceptions(
    violations,
    exceptions,
    baselineExceptions(base),
  );

  if (errors.length) {
    for (const error of errors) console.error(error);
    process.exitCode = 1;
    return;
  }
  console.log("Tracked file names comply with the naming policy.");
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
