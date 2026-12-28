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
  "./neutron-mutation-canonical":
    "./src/neutron/mutation/neutron-mutation-canonical.ts",
  "./neutron-mutation-digest":
    "./src/neutron/mutation/neutron-mutation-digest.ts",
  "./neutron-mutation-path-set":
    "./src/neutron/mutation/neutron-mutation-path-set.ts",
  "./neutron-mutation-transaction-record":
    "./src/neutron/mutation/neutron-mutation-transaction-record.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-digest":
    "./src/neutron/mutation/review/neutron-mutation-review-digest.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-digest":
    "./src/neutron/mutation/verification/neutron-mutation-verification-digest.ts",
} as const;
const unpublishedExportKeys = [
  "./markdown-links",
  "./neutron-runtime-helpers",
  "./checker-execution",
  "./artifact-validation-diagnostics",
  "./artifact-validation-factory",
  "./artifact-validation-semantic",
] as const;
const unpublishedSpecifiers = [
  "@intentloom/validator/markdown-links",
  "@intentloom/validator/neutron-runtime-helpers",
  "@intentloom/validator/checker-execution",
  "@intentloom/validator/artifact-validation-diagnostics",
  "@intentloom/validator/artifact-validation-factory",
  "@intentloom/validator/artifact-validation-semantic",
] as const;
const publicSubpathSymbols = {
  ".": "createArtifactValidator",
  "./model-adapter": "validateModelAdapterConfig",
  "./neutron-runtime": "validateNeutronRuntimeSession",
  "./neutron-mutation": "validateNeutronMutationProposal",
  "./neutron-session": "validateNeutronSessionViewmodel",
  "./neutron-graph": "validateNeutronGraphSnapshot",
  "./neutron-runtime-ollama-capability": "NeutronN2Error",
  "./neutron-runtime-context-request": "validateAssembleNeutronContextRequest",
  "./engineering-assessment": "isObject",
  "./engineering-quality": "validateCheckerExecutionRequest",
  "./neutron-mutation-canonical": "canonicalNeutronMutationJson",
  "./neutron-mutation-digest": "digestNeutronMutationProposal",
  "./neutron-mutation-path-set": "exactNeutronMutationPathSetsEqual",
  "./neutron-mutation-transaction-record":
    "validateNeutronMutationDurableTransactionRecord",
  "./neutron-mutation-proposal-candidate":
    "parseNeutronMutationProposalCandidate",
  "./neutron-mutation-review-artifact": "validateNeutronMutationReviewArtifact",
  "./neutron-mutation-review-digest": "digestNeutronMutationReviewArtifact",
  "./neutron-mutation-approval": "validateNeutronMutationApproval",
  "./neutron-mutation-approval-intent": "validateNeutronMutationApprovalIntent",
  "./neutron-mutation-apply": "validateNeutronMutationApplyResult",
  "./neutron-mutation-verification":
    "validateNeutronMutationVerificationEvidence",
  "./neutron-mutation-verification-digest":
    "digestNeutronMutationVerificationEvidence",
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
    expect(Object.keys(packageJson.exports)).toHaveLength(22);
    for (const key of unpublishedExportKeys) {
      expect(packageJson.exports).not.toHaveProperty(key);
    }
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

  it("resolves every package subpath to its public symbol", async () => {
    expect(Object.keys(publicSubpathSymbols)).toEqual(
      Object.keys(packageExports),
    );
    for (const [subpath, symbol] of Object.entries(publicSubpathSymbols)) {
      const specifier =
        subpath === "."
          ? "@intentloom/validator"
          : `@intentloom/validator/${subpath.slice(2)}`;
      const moduleExports = (await import(specifier)) as Record<
        string,
        unknown
      >;
      expect(Object.hasOwn(moduleExports, symbol)).toBe(true);
    }
    await expect(import(unpublishedSpecifiers[0])).rejects.toThrow(
      /Cannot find package/,
    );
    await expect(import(unpublishedSpecifiers[1])).rejects.toThrow(
      /Cannot find package/,
    );
    await expect(import(unpublishedSpecifiers[2])).rejects.toThrow(
      /Cannot find package/,
    );
    await expect(import(unpublishedSpecifiers[3])).rejects.toThrow(
      /Cannot find package/,
    );
    await expect(import(unpublishedSpecifiers[4])).rejects.toThrow(
      /Cannot find package/,
    );
    await expect(import(unpublishedSpecifiers[5])).rejects.toThrow(
      /Cannot find package/,
    );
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
