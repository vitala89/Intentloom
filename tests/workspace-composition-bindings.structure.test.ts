import { existsSync, readFileSync } from "node:fs";
import {
  getInteractiveWorkspaceState,
  syncLocalWorkspaceState,
} from "@intentloom/application";
import { describe, expect, it } from "vitest";
import { getInteractiveWorkspaceState as getInteractiveWorkspaceStateFromOwner } from "../packages/application/src/workspace/workspace-interactive-composition.js";
import { syncLocalWorkspaceState as syncLocalWorkspaceStateFromOwner } from "../packages/application/src/workspace/workspace-local-sync.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import {
  applicationCycles,
  relativeSpecifiers,
} from "./application-source-cycles.js";

const sourceRoot = "packages/application/src";
const interactivePath = "workspace/workspace-interactive-composition.ts";
const syncPath = "workspace/workspace-local-sync.ts";
const readModelPath = "workspace/interactive-workspace-read-model.ts";

const expectedExports = [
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

describe("Workspace composition bindings structure", () => {
  it("directly re-exports the canonical declarations through the existing root", () => {
    const barrel = readFileSync(`${sourceRoot}/index.ts`, "utf8");
    const interactive = readFileSync(
      `${sourceRoot}/${interactivePath}`,
      "utf8",
    );
    const sync = readFileSync(`${sourceRoot}/${syncPath}`, "utf8");
    const readModel = readFileSync(`${sourceRoot}/${readModelPath}`, "utf8");

    expect(barrel).not.toMatch(
      /(?:function (?:getInteractiveWorkspaceState|syncLocalWorkspaceState)|interface InteractiveWorkspaceState)\b/,
    );
    expect(interactive).toContain("export interface InteractiveWorkspaceState");
    expect(interactive).toContain(
      "export async function getInteractiveWorkspaceState(",
    );
    expect(sync).toContain("export async function syncLocalWorkspaceState(");
    expect(readModel).toContain("export interface LocalWorkspaceSyncState");
    expect(barrel).toMatch(
      /export \{\s*getInteractiveWorkspaceState,\s*type InteractiveWorkspaceState,\s*\} from "\.\/workspace\/workspace-interactive-composition\.js";/,
    );
    expect(barrel).toContain(
      'export { syncLocalWorkspaceState } from "./workspace/workspace-local-sync.js";',
    );
    expect(barrel).toContain(
      'export type { LocalWorkspaceSyncState } from "./workspace/interactive-workspace-read-model.js";',
    );
    expect(getInteractiveWorkspaceState).toBe(
      getInteractiveWorkspaceStateFromOwner,
    );
    expect(syncLocalWorkspaceState).toBe(syncLocalWorkspaceStateFromOwner);
    expect(existsSync(`${sourceRoot}/workspace/index.ts`)).toBe(false);

    const manifest = JSON.parse(
      readFileSync("packages/application/package.json", "utf8"),
    ) as {
      exports: Record<string, string>;
    };
    expect(Object.entries(manifest.exports)).toEqual(expectedExports);
  });

  it("binds direct owners and stays outside both cycle graphs", () => {
    expect(relativeSpecifiers(interactivePath, true)).toEqual([
      "@intentloom/protocol",
      "../host-file-system.js",
      "../project-change.js",
      "../project-lifecycle/doctor-project.js",
      "../project-lifecycle/project-inspection.js",
      "../project-lifecycle/project-lifecycle-contracts.js",
      "../project-lifecycle/project-plan.js",
      "../project-lifecycle/project-root.js",
      "./interactive-workspace-read-model.js",
    ]);
    expect(relativeSpecifiers(syncPath, true)).toEqual([
      "../host-file-system.js",
      "../project-lifecycle/doctor-project.js",
      "../project-lifecycle/project-inspection.js",
      "./interactive-workspace-read-model.js",
      "./legacy-subagent-task-record.js",
      "./workspace-conversation-store.js",
    ]);

    const recorded = JSON.parse(
      readFileSync("docs/governance/dependency-exceptions.json", "utf8"),
    ) as { cycles: { name: string; root: string; files: string[] }[] };
    const components = recorded.cycles.filter(
      ({ root }) => root === sourceRoot,
    );
    expect(components.map(({ name }) => name)).toEqual([
      "application-root-barrel",
      "application-neutron-mutation-apply-verification",
    ]);
    const reexportComponents = applicationCycles(true);
    const importComponents = applicationCycles(false);
    expect(reexportComponents).toEqual(components.map(({ files }) => files));
    expect(importComponents).toEqual(
      components.slice(1).map(({ files }) => files),
    );
    for (const members of [
      importComponents.flat(),
      reexportComponents.flat(),
    ]) {
      expect(members).not.toContain(interactivePath);
      expect(members).not.toContain(syncPath);
      expect(members).not.toContain(readModelPath);
    }
  });

  it("keeps the two leaves within the source budgets", () => {
    for (const path of [interactivePath, syncPath]) {
      const file = `${sourceRoot}/${path}`;
      const metrics = measureProductionSource(readFileSync(file, "utf8"), file);
      expect(metrics.effectiveCodeLines).toBeLessThanOrEqual(250);
      expect(metrics.physicalLines).toBeLessThanOrEqual(700);
    }
  });
});
