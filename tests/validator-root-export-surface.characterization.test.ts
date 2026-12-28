import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import {
  HARD_EFFECTIVE_CODE_LINES,
  PHYSICAL_SAFETY_LINES,
  measureProductionSource,
} from "../scripts/production-file-metrics.mjs";
import { grandfatheredBaselines } from "../scripts/quality-exceptions.mjs";

const indexPath = "packages/validator/src/index.ts";
const validatorRoot = "packages/validator/src";
const extractedModules = [
  "packages/validator/src/artifact-validation/artifact-validation-issue.ts",
  "packages/validator/src/artifact-validation/artifact-validation-parse.ts",
  "packages/validator/src/artifact-validation/artifact-validation-schema-catalog.ts",
  "packages/validator/src/artifact-validation/artifact-validation-factory.ts",
  "packages/validator/src/artifact-validation/artifact-validation-semantic.ts",
  "packages/validator/src/artifact-validation/artifact-validation-diagnostics.ts",
  "packages/validator/src/artifact-validation/markdown-links.ts",
] as const;
const privateHelpers = [
  "collectArtifactSemanticErrors",
  "documentDepth",
  "fieldPath",
  "findMarkdownLinkTargets",
  "invalidResult",
  "issue",
  "loadSchemaCatalog",
  "parseYaml",
  "ParserFailure",
  "safeParse",
  "schemaFiles",
  "schemaIds",
  "schemaIssue",
  "schemaVersion",
  "skillParts",
  "validateAgentSkillSemantics",
  "validateAifConfigSemantics",
  "validateContextPackSemantics",
  "validateFeatureBriefReferenceSemantics",
  "validateLifecycleTransitionSemantics",
  "validateManifestDuplicateSemantics",
  "validateMetadataDestinationSemantics",
  "validateRelatedFeatureSemantics",
  "validateRelatedFilesSemantics",
] as const;
const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-runtime-ollama-capability":
    "./src/neutron/runtime/neutron-runtime-ollama-capability.ts",
  "./neutron-runtime-context-request":
    "./src/neutron/runtime/neutron-runtime-context-request.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
} as const;

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL(
      "./fixtures/validator-root-public-export-names.json",
      import.meta.url,
    ),
    "utf8",
  ),
) as string[];

describe("validator root export surface", () => {
  it("locks the 229-name baseline, package exports, and private helpers", async () => {
    const source = readFileSync(indexPath, "utf8");
    const metrics = measureProductionSource(source, indexPath);
    expect(metrics.effectiveCodeLines).toBeLessThanOrEqual(
      HARD_EFFECTIVE_CODE_LINES,
    );
    expect(metrics.physicalLines).toBeLessThanOrEqual(PHYSICAL_SAFETY_LINES);
    expect(
      grandfatheredBaselines.some(
        (entry: { path: string }) => entry.path === indexPath,
      ),
    ).toBe(false);

    const packageJson = JSON.parse(
      readFileSync("packages/validator/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./markdown-links");
    expect(source).toContain(
      'export { createArtifactValidator } from "./artifact-validation/artifact-validation-factory.js"',
    );
    expect(source).toContain(
      'export { SchemaCatalogError } from "./artifact-validation/artifact-validation-schema-catalog.js"',
    );
    expect(source).toContain(
      'from "./artifact-validation/artifact-validation-diagnostics.js"',
    );
    expect(source).not.toMatch(/\bfunction validateSkillSet\b/u);
    expect(source).not.toMatch(/\bclass ArtifactValidationError\b/u);
    for (const modulePath of extractedModules) {
      const moduleSource = readFileSync(modulePath, "utf8");
      expect(moduleSource).not.toMatch(/from ["']\.\.\/index\.js["']/u);
      expect(moduleSource).not.toMatch(/from ["']\.\.\/index\.ts["']/u);
    }

    const validator = await import("@intentloom/validator");
    const names = Object.keys(validator).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(229);
    for (const helper of privateHelpers) {
      expect(names).not.toContain(helper);
    }
  });

  it("records zero validator SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, validatorRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, validatorRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === validatorRoot ||
          cycle.files.some((file) => file.includes("packages/validator/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("validator"),
      ),
    ).toEqual([]);
  });
});
