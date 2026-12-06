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
const forbiddenDirectories = new Set([
  "utils",
  "util",
  "helpers",
  "helper",
  "common",
  "misc",
  "lib",
  "managers",
  "services",
  "types",
  "components",
  "views",
  "shared",
]);
const allowedSharedDirectory = "apps/desktop/src/shared";
const looseFileLimit = 8;
const sourceDepthLimit = 3;
const testKinds = new Set([
  "characterization",
  "architecture",
  "structure",
  "topology",
  "process",
]);
const restrictedLayer =
  /^packages\/(?:application\/src|protocol|core|validator)\//;
const testFileName = /\.test\.tsx?$/i;

export function collectViolations(paths) {
  const violations = {
    "milestone-code": new Set(),
    "dumping-ground": new Set(),
    "layer-suffix": new Set(),
    "forbidden-directory": new Set(),
    "loose-file": new Set(),
    "source-depth": new Set(),
    "test-kind-suffix": new Set(),
  };
  const looseByRoot = new Map();

  for (const path of paths) {
    const parts = path.split("/");
    if (parts.length < 2 || !scope.includes(parts[0])) continue;
    recordPathSegments(violations, parts);
    recordSourceLayout(violations, looseByRoot, parts);
  }

  for (const files of looseByRoot.values()) {
    if (files.length > looseFileLimit) {
      for (const file of files) violations["loose-file"].add(file);
    }
  }

  return Object.fromEntries(
    Object.entries(violations).map(([rule, matches]) => [
      rule,
      [...matches].toSorted(),
    ]),
  );
}

function recordPathSegments(violations, parts) {
  for (const [index, name] of parts.entries()) {
    const segments = name.toLowerCase().split(/[-_.]/);
    if (
      segments.some(
        (segment) => !technicalSegments.has(segment) && milestone.test(segment),
      )
    ) {
      violations["milestone-code"].add(parts.slice(0, index + 1).join("/"));
    }
    if (index < parts.length - 1 && forbiddenDirectory(parts, index)) {
      violations["forbidden-directory"].add(parts.slice(0, index + 1).join("/"));
    }
  }

  const filename = parts.at(-1);
  const stem = filename.split(".")[0].toLowerCase();
  const path = parts.join("/");
  if (genericBasenames.has(stem)) violations["dumping-ground"].add(path);
  if (restrictedLayer.test(path) && /-(?:cli|fixtures)$/.test(stem)) {
    violations["layer-suffix"].add(path);
  }
  if (testKindViolation(filename)) violations["test-kind-suffix"].add(path);
}

function recordSourceLayout(violations, looseByRoot, parts) {
  const srcIndex = packageSourceRootIndex(parts);
  if (srcIndex === -1) return;
  const directoryDepth = parts.length - srcIndex - 2;
  if (directoryDepth > sourceDepthLimit) {
    violations["source-depth"].add(
      parts.slice(0, srcIndex + sourceDepthLimit + 2).join("/"),
    );
  }
  if (directoryDepth === 0 && parts.at(-1) !== "index.ts") {
    const root = parts.slice(0, srcIndex + 1).join("/");
    const files = looseByRoot.get(root);
    if (files) files.push(parts.join("/"));
    else looseByRoot.set(root, [parts.join("/")]);
  }
}

function forbiddenDirectory(parts, index) {
  const name = parts[index].toLowerCase();
  if (!forbiddenDirectories.has(name)) return false;
  const directory = parts.slice(0, index + 1).join("/");
  return !(name === "shared" && directory === allowedSharedDirectory);
}

function packageSourceRootIndex(parts) {
  if (
    parts.length >= 3 &&
    (parts[0] === "packages" || parts[0] === "apps") &&
    parts[2] === "src"
  ) {
    return 2;
  }
  return -1;
}

function testKindViolation(filename) {
  if (!testFileName.test(filename)) return false;
  const kinds = filename
    .toLowerCase()
    .split(/[-_.]/)
    .filter((segment) => testKinds.has(segment));
  if (kinds.length === 0) return false;
  const lower = filename.toLowerCase();
  return !kinds.some(
    (kind) =>
      lower.endsWith(`.${kind}.test.ts`) || lower.endsWith(`.${kind}.test.tsx`),
  );
}

export function exceptionsBaseline(recorded, discovered) {
  if (!recorded) return discovered;
  return { ...discovered, ...recorded };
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
  if (!exceptionsExist) return collectViolations(trackedPaths(base));
  const recorded = JSON.parse(git("show", `${base}:${exceptionPath}`));
  const rules = Object.keys(collectViolations([]));
  if (rules.every((rule) => Object.hasOwn(recorded, rule))) return recorded;
  // A rule that is new in this change grandfathers violations already in the base.
  return exceptionsBaseline(recorded, collectViolations(trackedPaths(base)));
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
