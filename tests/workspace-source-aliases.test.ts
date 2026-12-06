import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  workspaceSourceAliases,
  workspaceViteAliases,
} from "../scripts/workspace-source-aliases.mjs";

const root = process.cwd();

describe("workspace source aliases", () => {
  const aliases = workspaceSourceAliases(root);

  it("points every derived alias at a source file", () => {
    expect(Object.keys(aliases).length).toBeGreaterThan(0);
    for (const [specifier, relativePath] of Object.entries(aliases)) {
      expect(specifier.startsWith("@intentloom/"), specifier).toBe(true);
      expect(existsSync(join(root, relativePath)), relativePath).toBe(true);
    }
  });

  it("keeps tsconfig paths equal to the derived map for the composite subset", () => {
    const tsconfig = JSON.parse(readFileSync("tsconfig.base.json", "utf8"));
    const paths = tsconfig.compilerOptions.paths;
    // Every export as a path pulls source files into one program and breaks
    // composite rootDir. These entry specifiers are the subset tsc needs.
    const compositeEntries = [
      "@intentloom/adapters",
      "@intentloom/core",
      "@intentloom/core/adoption",
      "@intentloom/daemon",
      "@intentloom/protocol",
      "@intentloom/validator",
    ];
    expect(Object.keys(paths).sort()).toEqual(compositeEntries);
    for (const specifier of compositeEntries) {
      expect(paths[specifier]).toEqual([`./${aliases[specifier]}`]);
    }
    expect(Object.keys(workspaceViteAliases(root)).sort()).toEqual(
      Object.keys(aliases),
    );
  });

  it("includes subpaths that used to live only on one of the three configs", () => {
    expect(aliases["@intentloom/application/neutron-session"]).toBe(
      "packages/application/src/neutron/session/neutron-session-runtime.ts",
    );
    expect(aliases["@intentloom/validator/neutron-runtime-n2"]).toBe(
      "packages/validator/src/neutron/runtime/neutron-runtime-n2.ts",
    );
    expect(aliases["@intentloom/daemon"]).toBe("packages/daemon/src/index.ts");
    expect(aliases["@intentloom/cli"]).toBeUndefined();
  });
});
