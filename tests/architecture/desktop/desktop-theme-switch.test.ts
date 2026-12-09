import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";

const roots = ["apps", "packages"];
const themeModule = "apps/desktop/src/app/shell/use-shell-theme.ts";
const skip = new Set(["node_modules", "dist", "target", "coverage"]);
const setsTheme =
  /dataset\.theme\b|dataset\[\s*["']theme["']\s*\]|setAttribute\(\s*["']data-theme["']/u;

describe("desktop theme switch", () => {
  it("keeps .theme-light and data-theme writes in the shell theme module", () => {
    const violations: string[] = [];
    for (const root of roots) {
      for (const file of walk(root)) {
        const rel = relative(process.cwd(), file).split(sep).join("/");
        const text = readFileSync(file, "utf8");
        if (text.includes("theme-light")) {
          violations.push(`${rel} uses .theme-light`);
        }
        if (rel !== themeModule && setsTheme.test(text)) {
          violations.push(`${rel} sets data-theme`);
        }
      }
    }
    expect(readFileSync(themeModule, "utf8")).toContain("dataset.theme");
    expect(violations).toEqual([]);
  });
});

function walk(directory: string): string[] {
  const files: string[] = [];
  for (const name of readdirSync(directory)) {
    if (skip.has(name)) continue;
    const path = join(directory, name);
    if (statSync(path).isDirectory()) files.push(...walk(path));
    else if (/\.(?:ts|tsx|js|jsx|mjs|cjs|css|rs|html)$/u.test(name)) {
      files.push(path);
    }
  }
  return files;
}
