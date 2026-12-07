import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import {
  classifyTests,
  desktopTestInclude,
} from "./scripts/vitest-projects.mjs";
import { workspaceViteAliases } from "./scripts/workspace-source-aliases.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const projects = classifyTests(root);

function desktopPackage(name: string) {
  return fileURLToPath(
    new URL(`./apps/desktop/node_modules/${name}`, import.meta.url),
  );
}

function packageDirectoryAlias(specifier: string, directory: string) {
  const escaped = specifier.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
  return [
    { find: new RegExp(`^${escaped}$`, "u"), replacement: directory },
    {
      find: new RegExp(`^${escaped}/(.*)$`, "u"),
      replacement: `${directory}/$1`,
    },
  ];
}

function desktopRuntimeAliases() {
  // Dedupe resolves from the workspace root. React and the Tauri API are
  // installed only in the Desktop package, so pin those package directories.
  return [
    ...packageDirectoryAlias("react", desktopPackage("react")),
    ...packageDirectoryAlias("react-dom", desktopPackage("react-dom")),
    ...packageDirectoryAlias(
      "@tauri-apps/api",
      desktopPackage("@tauri-apps/api"),
    ),
  ];
}

function coverageThresholds() {
  return JSON.parse(
    readFileSync(
      new URL("./scripts/coverage-thresholds.json", import.meta.url),
      "utf8",
    ),
  );
}

const serial = { fileParallelism: false } as const;

export default defineConfig({
  resolve: {
    alias: workspaceViteAliases(root),
  },
  test: {
    testTimeout: 15000,
    coverage: {
      provider: "v8",
      reporter: ["text-summary", "json-summary", "json", "html"],
      include: [
        "packages/*/src/**/*.{ts,tsx}",
        "apps/desktop/src/**/*.{ts,tsx}",
      ],
      exclude: ["**/*.d.ts"],
      thresholds: coverageThresholds(),
    },
    projects: [
      {
        extends: true,
        test: {
          name: "unit",
          include: projects.unit,
          fileParallelism: true,
          // `vi.mock` of `node:fs/promises` in project-lifecycle tests does not
          // stay per file when workers are shared, so unit keeps isolation.
          isolate: true,
          sequence: { groupOrder: 0 },
        },
      },
      {
        extends: true,
        test: {
          name: "integration",
          include: projects.integration,
          ...serial,
          sequence: { groupOrder: 1 },
        },
      },
      {
        extends: true,
        test: {
          name: "process",
          include: projects.process,
          ...serial,
          sequence: { groupOrder: 2 },
        },
      },
      {
        extends: true,
        test: {
          name: "desktop",
          environment: "jsdom",
          include: desktopTestInclude,
          setupFiles: ["tests/unit/desktop/desktop-test-setup.ts"],
          alias: desktopRuntimeAliases(),
          fileParallelism: true,
          isolate: true,
          sequence: { groupOrder: 0 },
        },
      },
    ],
  },
});
