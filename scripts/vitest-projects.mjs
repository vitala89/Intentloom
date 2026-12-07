import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

// Classification follows what the file executes.
// process: spawns the packed CLI or the daemon executable. Those files run
// `pnpm build` or `pnpm pack` against one shared artifact.
// integration: spawns any other child process. Ordered before process so git
// and repository-script runs do not overlap that build.
// unit: in-process tests, including imports of more than one workspace
// package. They do not build or pack the CLI, so files run in parallel.
// tests/unit/desktop is not classified. The Desktop jsdom project owns it.

export const desktopUnitRoot = "tests/unit/desktop";

export const desktopTestInclude = [
  `${desktopUnitRoot}/**/*.test.ts`,
  `${desktopUnitRoot}/**/*.test.tsx`,
];

const packedCliImport = /from ["'][^"']*packed-cli\.js["']/u;
const builtExecutable =
  /packages\/(?:cli\/dist\/intentloom\.cjs|daemon\/dist\/intentloomd\.cjs)/u;
const childProcessImport =
  /from ["'](?:node:)?child_process["']|import\(["'](?:node:)?child_process["']\)/u;
function isDesktopUnitPath(root, path) {
  const rel = toPosix(root, path);
  return rel === desktopUnitRoot || rel.startsWith(`${desktopUnitRoot}/`);
}

function walkTests(directory, files, root) {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (isDesktopUnitPath(root, path)) continue;
    if (statSync(path).isDirectory()) walkTests(path, files, root);
    else if (name.endsWith(".test.ts")) files.push(path);
  }
  return files;
}

function resolveLocalImport(fromFile, specifier, testsDirectory) {
  if (!specifier.startsWith(".")) return;
  const base = resolve(dirname(fromFile), specifier);
  const candidates = [
    base,
    `${base}.ts`,
    base.replace(/\.js$/u, ".ts"),
    base.replace(/\.mjs$/u, ".ts"),
  ];
  for (const candidate of candidates) {
    try {
      if (!statSync(candidate).isFile()) continue;
    } catch {
      continue;
    }
    if (
      candidate === testsDirectory ||
      candidate.startsWith(`${testsDirectory}${sep}`)
    ) {
      return candidate;
    }
  }
}

function localSources(file, testsDirectory, seen) {
  if (seen.has(file)) return [];
  seen.add(file);
  const text = readFileSync(file, "utf8");
  const sources = [text];
  const imports = /from ["'](\.[^"']+)["']/gu;
  for (const match of text.matchAll(imports)) {
    const resolved = resolveLocalImport(file, match[1], testsDirectory);
    if (!resolved) continue;
    sources.push(...localSources(resolved, testsDirectory, seen));
  }
  return sources;
}

function kindFor(fileText, relatedText) {
  const combined = `${fileText}\n${relatedText}`;
  const spawnsChild = childProcessImport.test(combined);
  const spawnsPackedCli =
    packedCliImport.test(combined) ||
    (builtExecutable.test(combined) && spawnsChild);
  if (spawnsPackedCli) return "process";
  if (spawnsChild) return "integration";
  return "unit";
}

function toPosix(root, file) {
  return relative(root, file).split(sep).join("/");
}

export function classifyTests(root) {
  const testsDirectory = join(root, "tests");
  const projects = { unit: [], integration: [], process: [] };
  for (const file of walkTests(testsDirectory, [], root)) {
    const seen = new Set();
    const sources = localSources(file, testsDirectory, seen);
    const kind = kindFor(sources[0], sources.slice(1).join("\n"));
    projects[kind].push(toPosix(root, file));
  }
  for (const name of Object.keys(projects)) {
    projects[name] = projects[name].toSorted();
  }
  return projects;
}
