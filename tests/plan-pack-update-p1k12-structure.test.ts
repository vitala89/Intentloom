import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, sep } from "node:path";
import { describe, expect, it } from "vitest";
import type { AdoptionPlan } from "@intentloom/core/adoption";
import * as application from "@intentloom/application";
import type { FileSystem } from "../packages/application/src/host-file-system.ts";
import * as delegate from "../packages/application/src/project-adoption/governance-adoption-plan.ts";
import * as leaf from "../packages/application/src/project-adoption/plan-pack-update.ts";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import { applicationCycles } from "./application-source-cycles.js";

const sourceRoot = "packages/application/src";
const leafPath = `${sourceRoot}/project-adoption/plan-pack-update.ts`;
const indexPath = `${sourceRoot}/index.ts`;
const delegatePath = `${sourceRoot}/project-adoption/governance-adoption-plan.ts`;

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

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./ollama-model-adapter": "./src/ollama-model-adapter.ts",
  "./neutron-runtime": "./src/neutron/neutron-runtime-contracts.ts",
  "./neutron-n2": "./src/neutron/neutron-n2-loop.ts",
  "./neutron-context-assembly":
    "./src/neutron/context/neutron-context-assembly.ts",
  "./neutron-n4": "./src/neutron/tools/neutron-tool-router.ts",
  "./neutron-scheduler": "./src/neutron/neutron-scheduler.ts",
  "./neutron-graph-mutation": "./src/neutron/neutron-graph-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-runtime.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
} as const;

type ExpectedPlanPackUpdate = (
  options: leaf.PlanPackUpdateOptions,
  fs?: FileSystem,
) => Promise<AdoptionPlan>;

function typescriptFiles(dir: string): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => join(entry.parentPath ?? entry.path, entry.name));
}

function sourceText(path: string): string {
  return readFileSync(path, "utf8");
}

describe("P1K.12 planPackUpdate structure", () => {
  it("keeps one implementation and the public identities", () => {
    const indexSource = sourceText(indexPath);
    const leafSource = sourceText(leafPath);
    const owners = typescriptFiles(sourceRoot).filter((file) =>
      /export async function planPackUpdate\(/.test(sourceText(file)),
    );
    expect(owners.map((file) => file.split(sep).join("/"))).toEqual([leafPath]);
    expect(leafSource).toMatch(/export async function planPackUpdate\(/);
    expect(leafSource).toMatch(/planProjectAdoption\(/);
    expect(indexSource).not.toMatch(/export async function planPackUpdate\(/);
    expect(indexSource).not.toMatch(/planProjectAdoption\(/);
    expect(indexSource).toContain("export { planProjectAdoption }");
    expect(indexSource).toContain(
      [
        "export {",
        "  planPackUpdate,",
        "  type PlanPackUpdateOptions,",
        '} from "./project-adoption/plan-pack-update.js";',
      ].join("\n"),
    );
    const compatible: ExpectedPlanPackUpdate = application.planPackUpdate;
    expect(compatible).toBe(leaf.planPackUpdate);
    expect(application.planPackUpdate).toBe(leaf.planPackUpdate);
    expect(application.planPackUpdate.length).toBe(1);
    expect(typeof application.planPackUpdate).toBe("function");
    expect(application.planProjectAdoption).toBe(delegate.planProjectAdoption);
  });

  it("keeps the leaf dependency direction and package surface", () => {
    const leafSource = sourceText(leafPath);
    const delegateSource = sourceText(delegatePath);
    const relativeImports = [...leafSource.matchAll(/from "(\.[^"]+)"/g)].map(
      (match) => match[1],
    );
    expect(relativeImports).toEqual([
      "../host-file-system.js",
      "./governance-adoption-plan.js",
    ]);
    expect(leafSource).toContain('import { resolve } from "node:path";');
    expect(leafSource).toContain(
      'import type {\n  AcceptedException,\n  AdoptionPlan,\n  ValidationRequirement,\n} from "@intentloom/core/adoption";',
    );
    expect(leafSource).not.toContain("governance-adoption-contracts");
    expect(leafSource).not.toMatch(/from ["'][^"']*index\.js["']/);
    expect(leafSource).not.toMatch(/@intentloom\/application/);
    expect(leafSource).not.toMatch(/import\(/);
    expect(delegateSource).toContain(
      'import type { PlanProjectAdoptionOptions } from "./governance-adoption-contracts.js";',
    );
    expect(delegateSource).toContain("planGovernanceAdoption");
    const applicationPackage = JSON.parse(
      sourceText("packages/application/package.json"),
    ) as { exports: Record<string, string> };
    expect(JSON.stringify(applicationPackage.exports)).toBe(
      JSON.stringify(packageExports),
    );
    expect(Object.keys(applicationPackage.exports)).toEqual(
      Object.keys(packageExports),
    );
    expect(existsSync(`${sourceRoot}/project-adoption/index.ts`)).toBe(false);
    expect(sourceText("docs/governance/quality-exceptions.json")).not.toContain(
      "project-adoption/plan-pack-update.ts",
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
    expect(members).not.toContain("project-adoption/plan-pack-update.ts");
  });

  it("records the measured barrel, leaf, and 38-line function", () => {
    const indexSource = sourceText(indexPath);
    const leafSource = sourceText(leafPath);
    const functionSource = leafSource.slice(
      leafSource.indexOf("export async function planPackUpdate"),
    );
    expect(measureProductionSource(indexSource, indexPath)).toMatchObject({
      effectiveCodeLines: 629,
      physicalLines: 659,
    });
    expect(measureProductionSource(leafSource, leafPath)).toMatchObject({
      effectiveCodeLines: 52,
      physicalLines: 57,
    });
    const functionMetrics = measureProductionSource(functionSource, leafPath);
    expect(functionMetrics).toMatchObject({
      effectiveCodeLines: 38,
      physicalLines: 41,
    });
    expect(functionMetrics.effectiveCodeLines).toBeLessThanOrEqual(40);
    expect(functionMetrics.effectiveCodeLines).toBeLessThanOrEqual(80);
  });
});
