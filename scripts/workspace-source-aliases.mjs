import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Package exports are the only alias source. They already point at TypeScript
// source, so a custom "source" condition would repeat the same path.
// Vitest uses the full derived map. The Desktop Vite config uses only the
// `@intentloom/protocol` entries, because Desktop may import that package
// and not the others. tsc keeps paths only for the entry specifiers it
// resolves that way; every path value still has to match this map.
// tests/workspace-source-aliases.test.ts fails when a path disagrees with
// its export.

const workspaceRoots = ["packages", "apps"];
const skippedExportKeys = new Set(["./package.json"]);

function exportTarget(value) {
  if (typeof value === "string") return value;
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  if (typeof value.source === "string") return value.source;
  if (typeof value.import === "string") return value.import;
  if (typeof value.default === "string") return value.default;
}

function specifierFor(packageName, exportKey) {
  if (exportKey === ".") return packageName;
  return `${packageName}${exportKey.slice(1)}`;
}

function relativeTarget(directory, packageDirectory, target) {
  const cleaned = target.replace(/^\.\//u, "");
  return `${directory}/${packageDirectory}/${cleaned}`;
}

export function workspaceSourceAliases(root) {
  const aliases = {};
  for (const directory of workspaceRoots) {
    const parent = join(root, directory);
    for (const packageDirectory of readdirSync(parent)) {
      let manifest;
      try {
        manifest = JSON.parse(
          readFileSync(join(parent, packageDirectory, "package.json"), "utf8"),
        );
      } catch {
        continue;
      }
      if (!manifest.exports || typeof manifest.exports !== "object") continue;
      for (const [exportKey, value] of Object.entries(manifest.exports)) {
        if (skippedExportKeys.has(exportKey)) continue;
        const target = exportTarget(value);
        if (!target?.endsWith(".ts") && !target?.endsWith(".tsx")) continue;
        const specifier = specifierFor(manifest.name, exportKey);
        aliases[specifier] = relativeTarget(
          directory,
          packageDirectory,
          target,
        );
      }
    }
  }
  return Object.fromEntries(
    Object.entries(aliases).toSorted(([left], [right]) =>
      left.localeCompare(right),
    ),
  );
}

export function workspaceViteAliases(root) {
  return Object.fromEntries(
    Object.entries(workspaceSourceAliases(root))
      .toSorted(
        ([left], [right]) =>
          right.length - left.length || left.localeCompare(right),
      )
      .map(([specifier, relativePath]) => [
        specifier,
        join(root, relativePath),
      ]),
  );
}

export function desktopViteAliases(root) {
  return Object.fromEntries(
    Object.entries(workspaceViteAliases(root)).filter(
      ([specifier]) =>
        specifier === "@intentloom/protocol" ||
        specifier.startsWith("@intentloom/protocol/"),
    ),
  );
}
