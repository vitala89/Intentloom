import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  collectDependencyReport,
  loadTrackedSources,
  parseModuleSpecifiers,
  validateDependencyExceptions,
} from "../scripts/check-dependencies.mjs";

describe("parseModuleSpecifiers", () => {
  it("extracts value, type, side-effect, dynamic imports, and re-exports", () => {
    const source = [
      'import "./polyfill.js";',
      'import { a } from "./alpha.js";',
      'import type { B } from "@intentloom/protocol";',
      'export { c } from "./gamma.js";',
      'export type { D } from "./delta.js";',
      'export * from "./omega.js";',
      'const lazy = () => import("./dynamic.js");',
    ].join("\n");

    expect(parseModuleSpecifiers(source, "packages/core/src/index.ts")).toEqual(
      {
        imports: [
          "./polyfill.js",
          "./alpha.js",
          "@intentloom/protocol",
          "./dynamic.js",
        ],
        reexports: ["./gamma.js", "./delta.js", "./omega.js"],
      },
    );
  });

  it("scans past regex literals containing hashes, quotes, and template tokens", () => {
    const source = [
      'import { head } from "./head.js";',
      "const headings = [",
      '  ["trigger", /^## Trigger\\s*$/mu],',
      '  ["quote", /from "fake\\.js"/gu],',
      "];",
      "const label = `${headings.length}`;",
      'export * from "./tail.js";',
    ].join("\n");

    expect(
      parseModuleSpecifiers(source, "packages/validator/src/index.ts"),
    ).toEqual({
      imports: ["./head.js"],
      reexports: ["./tail.js"],
    });
  });

  it("handles JSX syntax in tsx modules without confusing tags with generics", () => {
    const source = [
      'import type { WorkspaceView } from "@intentloom/protocol";',
      'import { Card } from "./Card.js";',
      "export function Panel({ view }: { view: WorkspaceView }) {",
      '  return <Card title="from \\"./ignored.js\\""}>{view}</Card>;',
      "}",
    ].join("\n");

    expect(parseModuleSpecifiers(source, "apps/desktop/src/Panel.tsx")).toEqual(
      {
        imports: ["@intentloom/protocol", "./Card.js"],
        reexports: [],
      },
    );
  });
});

describe("collectDependencyReport cycle detection", () => {
  it("reports import and re-export edges in strongly connected components", () => {
    const report = collectDependencyReport({
      "packages/validator/src/index.ts": 'export * from "./extension.js";',
      "packages/validator/src/extension.ts":
        'import type { V } from "./index.js";\nexport const x = 1;',
      "packages/validator/src/leaf.ts": "export const leaf = true;",
    });

    expect(report.cycles).toEqual([
      {
        root: "packages/validator/src",
        files: ["extension.ts", "index.ts"],
        edges: [
          "extension.ts --import--> index.ts",
          "index.ts --re-export--> extension.ts",
        ],
      },
    ]);
  });

  it("detects cycles in apps/desktop/src including tsx files", () => {
    const report = collectDependencyReport({
      "apps/desktop/src/a.ts":
        'import { B } from "./B.js"; export const a = B;',
      "apps/desktop/src/B.tsx":
        'import { a } from "./a.js"; export function B() { return <span>{a}</span>; }',
    });

    expect(report.cycles).toEqual([
      {
        root: "apps/desktop/src",
        files: ["B.tsx", "a.ts"],
        edges: ["B.tsx --import--> a.ts", "a.ts --import--> B.tsx"],
      },
    ]);
  });

  it("detects cross-package cycles across @intentloom/* specifiers", () => {
    const report = collectDependencyReport({
      "packages/evidence-git/src/index.ts":
        'import { fetchLiveProviderEvidence } from "@intentloom/evidence-provider"; export { fetchLiveProviderEvidence };',
      "packages/evidence-provider/src/index.ts":
        'export * from "@intentloom/evidence-git";',
    });

    expect(report.cycles).toEqual([
      {
        root: "workspace",
        files: ["packages/evidence-git/src", "packages/evidence-provider/src"],
        edges: [
          "packages/evidence-git/src --import--> packages/evidence-provider/src",
          "packages/evidence-provider/src --re-export--> packages/evidence-git/src",
        ],
      },
    ]);
  });
});

describe("CLI import boundaries", () => {
  const cli = "packages/cli/src/";

  it("allows same-command imports and use of shared contexts", () => {
    const report = collectDependencyReport({
      [cli + "commands/adopt/adopt-command.ts"]: [
        'import { parse } from "./adopt-parse.js";',
        'import type { CliIo } from "../../dispatch/dispatch-contracts.js";',
      ].join("\n"),
      [cli + "commands/adopt/adopt-parse.ts"]:
        'export { parse } from "../../arguments/arguments-workspace-flags.js";',
      [cli + "dispatch/dispatch-contracts.ts"]: "export type CliIo = {};",
      [cli + "arguments/arguments-workspace-flags.ts"]:
        "export const parse = () => {};",
    });

    expect(report.layerViolations).toEqual([]);
  });

  it.each([
    [
      "commands/adopt/adopt-command.ts",
      'import type { Diff } from "../diff/../diff/diff-command.js";',
      "commands/diff/diff-command.ts",
    ],
    [
      "commands/adopt/adopt-command.ts",
      'const dispatch = () => import("../../dispatch/dispatch-command.js");',
      "dispatch/dispatch-command.ts",
    ],
    ["commands/adopt/adopt-command.ts", 'import "../../bin.js";', "bin.ts"],
    [
      "commands/adopt/adopt-parse.ts",
      'import "./adopt-command.js";',
      "commands/adopt/adopt-command.ts",
    ],
    [
      "project/project-metadata.ts",
      'export { adopt } from "../commands/adopt/adopt-command.js";',
      "commands/adopt/adopt-command.ts",
    ],
    [
      "project/project-metadata.ts",
      'import "../cli-entry.js";',
      "cli-entry.ts",
    ],
    [
      "dispatch/dispatch-usage.ts",
      'import "../commands/adopt/adopt-command.js";',
      "commands/adopt/adopt-command.ts",
    ],
    [
      "cli-entry.ts",
      'import "./commands/adopt/adopt-parse.js";',
      "commands/adopt/adopt-parse.ts",
    ],
  ])("rejects imports from %s to %s", (source, specifiers, target) => {
    const report = collectDependencyReport({
      [cli + source]: specifiers,
      [cli + target]: "export {};",
    });

    expect(report.layerViolations).toEqual([
      `cli-import-boundary: ${cli + source} -> ${cli + target}`,
    ]);
  });

  it("allows both dispatchers to import command entry modules", () => {
    const report = collectDependencyReport({
      [cli + "bin.ts"]: 'import "./cli-entry.js";',
      [cli + "cli-entry.ts"]:
        'import "./commands/blueprint/blueprint-command.js";\nimport "./dispatch/dispatch-command.js";',
      [cli + "dispatch/dispatch-command.ts"]:
        'import "../commands/adopt/adopt-command.js";',
      [cli + "commands/blueprint/blueprint-command.ts"]: "export {};",
      [cli + "commands/adopt/adopt-command.ts"]: "export {};",
    });

    expect(report.layerViolations).toEqual([]);
  });
});

describe("collectDependencyReport layer rules", () => {
  it("allows desktop to import @intentloom/protocol, its own code, and npm deps, and rejects other workspace packages", () => {
    const clean = collectDependencyReport({
      "apps/desktop/src/App.tsx": [
        'import { useState } from "react";',
        'import { invoke } from "@tauri-apps/api/core";',
        'import type { DoctorResult } from "@intentloom/protocol";',
        'import type { Session } from "@intentloom/protocol/neutron-session";',
        'import { client } from "./desktop-client.js";',
      ].join("\n"),
      "apps/desktop/src/desktop-client.ts": "export const client = {};",
    });
    expect(clean.layerViolations).toEqual([]);

    const broken = collectDependencyReport({
      "apps/desktop/src/bad-pkg.ts":
        'import { doctorProject } from "@intentloom/application";',
      "apps/desktop/src/bad-cli.ts": 'import { run } from "intentloom";',
      "apps/desktop/src/bad-rel.ts":
        'import { x } from "../../../packages/core/src/index.js";',
    });
    expect(broken.layerViolations).toHaveLength(3);
    expect(
      broken.layerViolations.every((v) => v.startsWith("desktop-layer:")),
    ).toBe(true);
  });

  it("forbids protocol and core from importing any workspace package", () => {
    const clean = collectDependencyReport({
      "packages/protocol/src/index.ts": 'export * from "./rpc.js";',
      "packages/protocol/src/rpc.ts": "export type Id = string;",
      "packages/core/src/index.ts":
        'import { parseDocument } from "yaml";\nimport { join } from "node:path";\nexport { parseDocument, join };',
    });
    expect(clean.layerViolations).toEqual([]);

    const broken = collectDependencyReport({
      "packages/protocol/src/bad.ts":
        'import type { X } from "@intentloom/core";',
      "packages/core/src/bad.ts":
        'import type { Y } from "@intentloom/protocol";',
      "packages/core/src/bad-rel.ts":
        'import { z } from "../../validator/src/index.js";',
    });
    expect(broken.layerViolations).toEqual([
      "core-no-workspace-imports: packages/core/src/bad-rel.ts -> ../../validator/src/index.js",
      "core-no-workspace-imports: packages/core/src/bad.ts -> @intentloom/protocol",
      "protocol-no-workspace-imports: packages/protocol/src/bad.ts -> @intentloom/core",
    ]);
  });

  it("allows validator to import only core and protocol among workspace packages", () => {
    const clean = collectDependencyReport({
      "packages/validator/src/index.ts": [
        'import { Ajv2020 } from "ajv/dist/2020.js";',
        'import { checksum } from "@intentloom/core";',
        'import type { AdoptionPlan } from "@intentloom/core/adoption";',
        'import type { DoctorResult } from "@intentloom/protocol";',
        'import type { S } from "../../protocol/src/neutron/runtime/neutron-runtime.js";',
      ].join("\n"),
    });
    expect(clean.layerViolations).toEqual([]);

    const broken = collectDependencyReport({
      "packages/validator/src/bad-app.ts":
        'import { initProject } from "@intentloom/application";',
      "packages/validator/src/bad-adapter.ts":
        'import { render } from "@intentloom/adapters";',
    });
    expect(broken.layerViolations).toEqual([
      "validator-layer: packages/validator/src/bad-adapter.ts -> @intentloom/adapters",
      "validator-layer: packages/validator/src/bad-app.ts -> @intentloom/application",
    ]);
  });

  it("forbids application from importing cli, daemon, mcp-server, or desktop", () => {
    const clean = collectDependencyReport({
      "packages/application/src/index.ts": [
        'import { checksum } from "@intentloom/core";',
        'import { render } from "@intentloom/adapters";',
        'import { validate } from "@intentloom/validator";',
        'import type { R } from "@intentloom/protocol";',
        'import { analyze } from "@intentloom/evidence-analysis";',
      ].join("\n"),
    });
    expect(clean.layerViolations).toEqual([]);

    const broken = collectDependencyReport({
      "packages/application/src/a.ts": 'import { x } from "intentloom";',
      "packages/application/src/b.ts": 'import { x } from "@intentloom/cli";',
      "packages/application/src/c.ts":
        'import { x } from "@intentloom/daemon";',
      "packages/application/src/d.ts":
        'import { x } from "@intentloom/mcp-server";',
      "packages/application/src/e.ts":
        'import { x } from "@intentloom/desktop";',
      "packages/application/src/f.ts":
        'import { x } from "../../../apps/desktop/src/desktop-client.js";',
    });
    expect(broken.layerViolations).toHaveLength(6);
    expect(
      broken.layerViolations.every((v) => v.startsWith("application-layer:")),
    ).toBe(true);
  });

  it("forbids non-test files from importing tests/ while allowing imports within tests/", () => {
    const report = collectDependencyReport({
      "tests/support.ts": "export const fixture = 1;",
      "tests/feature.test.ts": 'import { fixture } from "./support.js";',
      "packages/application/src/leak.ts":
        'import { fixture } from "../../../tests/support.js";',
      "scripts/leak.mjs": 'import { fixture } from "../tests/support.js";',
    });

    expect(report.layerViolations).toEqual([
      "no-imports-from-tests: packages/application/src/leak.ts -> ../../../tests/support.js",
      "no-imports-from-tests: scripts/leak.mjs -> ../tests/support.js",
    ]);
  });
});

describe("validateDependencyExceptions shrink-only ratchet", () => {
  const followUp =
    "docs/architecture/packages-stabilization/audit-follow-up-slices.md";
  const baseDoc = {
    cycles: [
      {
        name: "cli-alpha-beta-gamma",
        root: "packages/cli/src",
        followUp,
        files: ["alpha.ts", "beta.ts", "gamma.ts"],
      },
      {
        name: "validator-harness",
        root: "packages/validator/src",
        followUp,
        files: ["harness-scenarios.ts", "harness.ts"],
      },
    ],
  };

  it("accepts matching baseline exceptions, shrunk files, and removed exceptions", () => {
    const matchingReport = {
      cycles: [
        {
          root: "packages/cli/src",
          files: ["alpha.ts", "beta.ts", "gamma.ts"],
          edges: ["alpha.ts --import--> beta.ts"],
        },
        {
          root: "packages/validator/src",
          files: ["harness-scenarios.ts", "harness.ts"],
          edges: ["harness.ts --re-export--> harness-scenarios.ts"],
        },
      ],
      layerViolations: [],
    };
    expect(
      validateDependencyExceptions(matchingReport, baseDoc, baseDoc, {
        fileExists: () => true,
      }),
    ).toEqual([]);

    const shrunkDoc = {
      cycles: [
        {
          name: "cli-alpha-beta-gamma",
          root: "packages/cli/src",
          followUp,
          files: ["alpha.ts", "beta.ts"],
        },
      ],
    };
    const shrunkReport = {
      cycles: [
        {
          root: "packages/cli/src",
          files: ["alpha.ts", "beta.ts"],
          edges: ["alpha.ts --import--> beta.ts"],
        },
      ],
      layerViolations: [],
    };
    expect(
      validateDependencyExceptions(shrunkReport, shrunkDoc, baseDoc, {
        fileExists: () => true,
      }),
    ).toEqual([]);
  });

  it("rejects stale exceptions, new exceptions, expanded file lists, and missing followUp docs", () => {
    const emptyReport = { cycles: [], layerViolations: [] };
    expect(
      validateDependencyExceptions(emptyReport, baseDoc, baseDoc, {
        fileExists: () => true,
      }),
    ).toEqual([
      'cycle-exception: remove or shrink stale exception "cli-alpha-beta-gamma" in packages/cli/src',
      'cycle-exception: remove or shrink stale exception "validator-harness" in packages/validator/src',
    ]);

    const addedDoc = {
      cycles: [
        ...baseDoc.cycles,
        {
          name: "desktop-new-cycle",
          root: "apps/desktop/src",
          followUp,
          files: ["one.ts", "two.ts"],
        },
      ],
    };
    const addedReport = {
      cycles: addedDoc.cycles.map((c) => ({
        root: c.root,
        files: c.files,
        edges: [],
      })),
      layerViolations: [],
    };
    expect(
      validateDependencyExceptions(addedReport, addedDoc, baseDoc, {
        fileExists: () => true,
      }),
    ).toEqual([
      'cycle-exception: new exception is forbidden: "desktop-new-cycle"',
    ]);

    const expandedDoc = {
      cycles: [
        {
          ...baseDoc.cycles[0],
          files: ["alpha.ts", "beta.ts", "delta.ts", "gamma.ts"],
        },
        baseDoc.cycles[1],
      ],
    };
    const expandedReport = {
      cycles: expandedDoc.cycles.map((c) => ({
        root: c.root,
        files: c.files,
        edges: [],
      })),
      layerViolations: [],
    };
    expect(
      validateDependencyExceptions(expandedReport, expandedDoc, baseDoc, {
        fileExists: () => true,
      }),
    ).toEqual([
      'cycle-exception: adding file to exception "cli-alpha-beta-gamma" is forbidden: delta.ts',
    ]);

    expect(
      validateDependencyExceptions(
        {
          cycles: [
            {
              root: "packages/validator/src",
              files: ["harness-scenarios.ts", "harness.ts"],
              edges: [],
            },
          ],
          layerViolations: [],
        },
        { cycles: [baseDoc.cycles[1]] },
        baseDoc,
        { fileExists: () => false },
      ),
    ).toEqual([
      `cycle-exception: followUp target does not exist for "validator-harness": ${followUp}`,
    ]);
  });
});

describe("repository dependency and cycle policy", () => {
  it("matches tracked repository sources against docs/governance/dependency-exceptions.json with zero violations", () => {
    const sources = loadTrackedSources();
    const report = collectDependencyReport(sources);
    const exceptions = JSON.parse(
      readFileSync("docs/governance/dependency-exceptions.json", "utf8"),
    );

    expect(report.layerViolations).toEqual([]);
    expect(report.cycles).toHaveLength(1);
    expect(
      exceptions.cycles.map((cycle: { name: string }) => cycle.name),
    ).toEqual(["application-neutron-mutation-apply-verification"]);
    expect(report.cycles[0].files).toEqual(exceptions.cycles[0].files);
    expect(
      validateDependencyExceptions(report, exceptions, exceptions, {
        fileExists: (path) => existsSync(path),
      }),
    ).toEqual([]);
  });
});
