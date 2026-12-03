import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import type { ArtifactValidator } from "@intentloom/validator";
import * as application from "@intentloom/application";
import * as leaf from "../packages/application/src/feature-intent/plan-feature.ts";
import { ArtifactValidationFailure as OwnerFailure } from "../packages/application/src/artifact-validation-failure.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import { applicationCycles } from "./application-source-cycles.js";

const sourceRoot = "packages/application/src";
const leafPath = `${sourceRoot}/feature-intent/plan-feature.ts`;
const indexPath = `${sourceRoot}/index.ts`;

const importComponents = [
  [
    "neutron/mutation/apply/neutron-mutation-apply-durable-record.ts",
    "neutron/mutation/apply/neutron-mutation-apply-store.ts",
    "neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts",
  ],
];

const reexportComponents = [
  [
    "apply-extension-update.ts",
    "discover-and-apply-extension-update.ts",
    "extension-update-files.ts",
    "propose-and-apply-extension-adoption.ts",
  ],
  [
    "approved-apply-engine.ts",
    "bounded-execution-apply.ts",
    "bounded-execution-w11.ts",
    "bounded-execution-workspace-cli.ts",
    "bounded-execution-workspace.ts",
    "engineering-quality-entry.ts",
    "engineering-quality/cli-specialized-packs-external.ts",
    "engineering-quality/index.ts",
    "engineering-quality/specialized-pack-external-apply.ts",
    "engineering-quality/specialized-pack-external-viewmodel.ts",
    "existing-project-adoption-apply-gates.ts",
    "existing-project-adoption-apply-health.ts",
    "existing-project-adoption-apply.ts",
    "existing-project-adoption-approval.ts",
    "existing-project-adoption-decisions.ts",
    "existing-project-adoption-plan.ts",
    "existing-project-adoption-prepared-plan-revalidate.ts",
    "existing-project-adoption-prepared-plan.ts",
    "existing-project-w9.ts",
    "existing-project-workspace-cli.ts",
    "existing-project-workspace.ts",
    "foundation-flow.ts",
    "harness/harness-benchmark-sample.ts",
    "harness/harness-benchmark.ts",
    "harness/harness.ts",
    "inception-flow.ts",
    "index.ts",
  ],
  importComponents[0],
];

const packageExports = [
  ".",
  "./model-adapter",
  "./ollama-model-adapter",
  "./neutron-runtime",
  "./neutron-n2",
  "./neutron-context-assembly",
  "./neutron-n4",
  "./neutron-scheduler",
  "./neutron-graph-mutation",
  "./neutron-session",
  "./engineering-assessment",
  "./engineering-quality",
];

type ExpectedPlanFeature = (
  taskId: string,
  validator?: ArtifactValidator,
) => Promise<string>;

function typescriptFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name));
}

function sourceText(path: string): string {
  return readFileSync(path, "utf8");
}

describe("P1K.11 planFeature structure", () => {
  it("keeps one implementation and the public identities", () => {
    const indexSource = sourceText(indexPath);
    const owners = typescriptFiles(sourceRoot).filter((file) =>
      sourceText(file).includes("export async function planFeature"),
    );
    expect(owners.map((file) => file.split(sep).join("/"))).toEqual([leafPath]);
    expect(indexSource).not.toMatch(/function planFeature\b/);
    expect(indexSource).toContain(
      'export { planFeature } from "./feature-intent/plan-feature.js";',
    );
    expect(indexSource).toContain(
      'export { ArtifactValidationFailure } from "./artifact-validation-failure.js";',
    );
    expect(indexSource).not.toContain("task identifier is required");
    const compatible: ExpectedPlanFeature = application.planFeature;
    expect(compatible).toBe(leaf.planFeature);
    expect(application.planFeature.length).toBe(2);
    expect(application.ArtifactValidationFailure).toBe(OwnerFailure);
  });

  it("keeps the leaf dependency direction and package surface", () => {
    const leafSource = sourceText(leafPath);
    const relativeImports = [...leafSource.matchAll(/from "(\.[^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(relativeImports).toEqual(["../artifact-validation-failure.js"]);
    expect(leafSource).toContain(
      'import type { ArtifactValidator } from "@intentloom/validator";',
    );
    expect(leafSource).not.toMatch(/from ["'][^"']*index\.js["']/);
    expect(leafSource).not.toMatch(/@intentloom\/application/);
    expect(leafSource).not.toMatch(/import\(/);
    const applicationPackage = JSON.parse(
      sourceText("packages/application/package.json"),
    ) as { exports: Record<string, string> };
    expect(Object.keys(applicationPackage.exports)).toEqual(packageExports);
    expect(existsSync("packages/application/src/feature-intent/index.ts")).toBe(
      false,
    );
    expect(
      sourceText(
        "packages/application/src/feature-intent/feature-intent-w10.ts",
      ),
    ).not.toContain("planFeature");
    expect(sourceText("docs/governance/quality-exceptions.json")).not.toContain(
      "feature-intent/plan-feature.ts",
    );
  });

  it("keeps section 8.1 cycle membership and leaves the leaf outside it", () => {
    expect(applicationCycles(false)).toEqual(importComponents);
    expect(applicationCycles(true)).toEqual(reexportComponents);
    expect(
      applicationCycles(false).map((component) => component.length),
    ).toEqual([3]);
    expect(
      applicationCycles(true).map((component) => component.length),
    ).toEqual([4, 27, 3]);
    const members = [
      ...applicationCycles(false).flat(),
      ...applicationCycles(true).flat(),
    ];
    expect(members).not.toContain("feature-intent/plan-feature.ts");
  });

  it("records the measured barrel, leaf, and 66-line function", () => {
    const indexSource = sourceText(indexPath);
    const leafSource = sourceText(leafPath);
    const functionSource = leafSource.slice(
      leafSource.indexOf("export async function planFeature"),
    );
    expect(measureProductionSource(indexSource, indexPath)).toMatchObject({
      effectiveCodeLines: 629,
      physicalLines: 659,
    });
    expect(measureProductionSource(leafSource, leafPath)).toMatchObject({
      effectiveCodeLines: 68,
      physicalLines: 69,
    });
    const functionMetrics = measureProductionSource(functionSource, leafPath);
    expect(functionMetrics).toMatchObject({
      effectiveCodeLines: 66,
      physicalLines: 66,
    });
    expect(functionMetrics.effectiveCodeLines).toBeGreaterThan(40);
    expect(functionMetrics.effectiveCodeLines).toBeLessThanOrEqual(80);
  });
});
