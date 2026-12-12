import { existsSync, readFileSync } from "node:fs";
import { synchronizeGeneratedFiles as synchronizeGeneratedFilesFromPackage } from "@intentloom/application";
import { describe, expect, it } from "vitest";
import { synchronizeGeneratedFiles as synchronizeGeneratedFilesFromLeaf } from "../packages/application/src/generated-file/generated-file-synchronization.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import {
  applicationCycles,
  relativeSpecifiers,
} from "./application-source-cycles.js";

const sourceRoot = "packages/application/src";
const leaf = "generated-file/generated-file-synchronization.ts";
const engine = "approved-apply-engine.ts";
const sample = "harness/harness-benchmark-sample.ts";

const importComponents = [
  [
    "neutron/mutation/apply/neutron-mutation-apply-durable-record.ts",
    "neutron/mutation/apply/neutron-mutation-apply-store.ts",
    "neutron/mutation/verification/neutron-mutation-verification-retry-eligibility.ts",
  ],
];

const barrelComponent = [
  "existing-project-adoption-apply-gates.ts",
  "existing-project-adoption-apply-health.ts",
  "existing-project-adoption-apply.ts",
  "existing-project-adoption-approval.ts",
  "existing-project-adoption-decisions.ts",
  "existing-project-adoption-plan.ts",
  "existing-project-adoption-prepared-plan-revalidate.ts",
  "existing-project-adoption-prepared-plan.ts",
  "existing-project-workspace.ts",
  "foundation-flow.ts",
  "inception-flow.ts",
  "index.ts",
];

const packageExports = [
  [".", "./src/index.ts"],
  ["./model-adapter", "./src/model-adapter.ts"],
  ["./ollama-model-adapter", "./src/ollama-model-adapter.ts"],
  ["./neutron-runtime", "./src/neutron/neutron-runtime-contracts.ts"],
  ["./neutron-read-only-loop", "./src/neutron/neutron-read-only-loop.ts"],
  [
    "./neutron-context-assembly",
    "./src/neutron/context/neutron-context-assembly.ts",
  ],
  ["./neutron-tool-router", "./src/neutron/tools/neutron-tool-router.ts"],
  ["./neutron-scheduler", "./src/neutron/neutron-scheduler.ts"],
  ["./neutron-graph-mutation", "./src/neutron/neutron-graph-mutation.ts"],
  ["./neutron-session", "./src/neutron/session/neutron-session-runtime.ts"],
  ["./engineering-assessment", "./src/engineering-assessment.ts"],
  ["./engineering-quality", "./src/engineering-quality.ts"],
];

describe("Approved Apply dispatcher structure", () => {
  it("keeps the direct re-export, private metadata, and four-argument declared dispatch", () => {
    const barrel = readFileSync(`${sourceRoot}/index.ts`, "utf8");
    const leafSource = readFileSync(`${sourceRoot}/${leaf}`, "utf8");
    expect(barrel).toContain("export { synchronizeGeneratedFiles };");
    expect(barrel).toContain(
      'from "./generated-file/generated-file-synchronization.js"',
    );
    expect(barrel).not.toContain("function synchronizeGeneratedFiles");
    expect(barrel).not.toContain("interface TransactionMetadata");
    expect(leafSource).toMatch(/^interface TransactionMetadata \{/m);
    expect(leafSource).not.toMatch(/export interface TransactionMetadata/);
    expect(leafSource).toContain(
      "return synchronizeDeclaredProjectPaths(root, files, fs, options);",
    );
    expect(leafSource).toContain(
      "return commitOwnedGeneratedFiles(root, files, fs, options, validatedMetadata);",
    );
    expect(synchronizeGeneratedFilesFromPackage).toBe(
      synchronizeGeneratedFilesFromLeaf,
    );
    expect(existsSync(`${sourceRoot}/generated-file/index.ts`)).toBe(false);
  });

  it("retargets the engine and harness sample to the canonical leaf owners", () => {
    expect(relativeSpecifiers(leaf, true)).toEqual([
      "@intentloom/core",
      "../generated-file-sync-declared.js",
      "../host-file-system.js",
      "./generated-file-transaction.js",
      "./sync-mode.js",
      "./transaction-contracts.js",
    ]);
    expect(relativeSpecifiers(engine, true)).toEqual([
      "@intentloom/protocol",
      "@intentloom/validator",
      "@intentloom/core",
      "./approved-apply-gate.js",
      "./generated-file-sync-declared.js",
      "./generated-file-sync-declared.js",
      "./generated-file/generated-file-synchronization.js",
      "./generated-file/transaction-contracts.js",
      "./host-file-system.js",
      "../../validator/src/neutron/mutation/neutron-mutation-path-set.js",
      "./approved-apply-baseline.js",
    ]);
    expect(relativeSpecifiers(sample, true)).toEqual([
      "node:crypto",
      "@intentloom/protocol",
      "./harness-adoption-gate.js",
      "./harness-state.js",
      "../host-file-system.js",
      "../generated-file/generated-file-synchronization.js",
      "./harness-benchmark-drill.js",
    ]);
    for (const file of [leaf, engine, sample]) {
      const source = readFileSync(`${sourceRoot}/${file}`, "utf8");
      expect(source).not.toMatch(/from ["'][^"']*index\.js["']/);
    }
    const engineSource = readFileSync(`${sourceRoot}/${engine}`, "utf8");
    expect(engineSource).not.toContain("synchronizeGeneratedFiles?:");
    expect(engineSource).toContain("readonly now?: () => number;");
    expect(engineSource).toContain(
      "readonly currentProjectStateDigest?: string;",
    );
    expect(engineSource).toContain("readonly fs?: FileSystem;");
    expect(engineSource).toContain(
      "readonly syncMode?: GeneratedFileSyncMode;",
    );
    expect(engineSource).toContain(
      'readonly failAt?: TransactionOptions["failAt"];',
    );
    expect(engineSource).toContain(
      "readonly rollbackFailPaths?: readonly string[];",
    );
    expect(engineSource).toContain(
      "readonly baseline?: readonly ApprovedApplyRollbackFile[];",
    );
  });

  it("shrinks the barrel component to the exact predicted arrays", () => {
    const imports = applicationCycles(false);
    const reexports = applicationCycles(true);
    expect(imports).toEqual(importComponents);
    expect(reexports).toEqual([barrelComponent, importComponents[0]]);
    expect(imports.map((component) => component.length)).toEqual([3]);
    expect(reexports.map((component) => component.length)).toEqual([12, 3]);
    const recorded = JSON.parse(
      readFileSync("docs/governance/dependency-exceptions.json", "utf8"),
    ) as { cycles: { name: string; files: string[] }[] };
    expect(recorded.cycles.map((cycle) => cycle.files)).toEqual([
      barrelComponent,
      importComponents[0],
    ]);
    for (const departed of [
      engine,
      "bounded-execution-apply.ts",
      "bounded-execution-workspace.ts",
      sample,
      "harness/harness-benchmark.ts",
      "harness/harness.ts",
      leaf,
    ]) {
      expect(reexports.flat()).not.toContain(departed);
      expect(imports.flat()).not.toContain(departed);
    }
  });

  it("keeps the package surface and records the remeasured source budgets", () => {
    const manifest = JSON.parse(
      readFileSync("packages/application/package.json", "utf8"),
    ) as {
      dependencies: Record<string, string>;
      exports: Record<string, string>;
    };
    expect(Object.entries(manifest.exports)).toEqual(packageExports);
    expect(manifest.dependencies).toEqual({
      "@intentloom/adapters": "workspace:*",
      "@intentloom/core": "workspace:*",
      "@intentloom/evidence-analysis": "workspace:*",
      "@intentloom/evidence-checker": "workspace:*",
      "@intentloom/evidence-git": "workspace:*",
      "@intentloom/protocol": "workspace:*",
      "@intentloom/validator": "workspace:*",
      yaml: "^2.9.0",
    });
    const measured = {
      "index.ts": { effectiveCodeLines: 556, physicalLines: 584 },
      [engine]: { effectiveCodeLines: 143, physicalLines: 157 },
      [sample]: { effectiveCodeLines: 199, physicalLines: 211 },
      [leaf]: { effectiveCodeLines: 25, physicalLines: 27 },
    };
    for (const [file, expected] of Object.entries(measured)) {
      const metrics = measureProductionSource(
        readFileSync(`${sourceRoot}/${file}`, "utf8"),
        `${sourceRoot}/${file}`,
      );
      expect(metrics).toMatchObject(expected);
    }
    const baselines = JSON.parse(
      readFileSync("docs/governance/quality-exceptions.json", "utf8"),
    ) as {
      grandfatheredBaselines: {
        path: string;
        effectiveCodeLines: number;
        physicalLines: number;
      }[];
    };
    expect(
      baselines.grandfatheredBaselines.find(
        (entry) => entry.path === "packages/application/src/index.ts",
      ),
    ).toMatchObject({ effectiveCodeLines: 556, physicalLines: 584 });
  });
});
