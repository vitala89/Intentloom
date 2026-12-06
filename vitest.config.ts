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

function desktopPackage(path: string) {
  return fileURLToPath(
    new URL(`./apps/desktop/node_modules/${path}`, import.meta.url),
  );
}

function desktopTestAliases() {
  const pins: Record<string, string> = {
    ...workspaceViteAliases(root),
    react: desktopPackage("react"),
    "react/jsx-runtime": desktopPackage("react/jsx-runtime.js"),
    "react/jsx-dev-runtime": desktopPackage("react/jsx-dev-runtime.js"),
    "react-dom": desktopPackage("react-dom"),
    "react-dom/client": desktopPackage("react-dom/client.js"),
    "react-dom/server": desktopPackage("react-dom/server.node.js"),
    "@testing-library/react": desktopPackage(
      "@testing-library/react/dist/@testing-library/react.esm.js",
    ),
    "@testing-library/user-event": desktopPackage(
      "@testing-library/user-event/dist/esm/index.js",
    ),
    "@testing-library/jest-dom/vitest": desktopPackage(
      "@testing-library/jest-dom/dist/vitest.mjs",
    ),
    "vitest-axe": desktopPackage("vitest-axe/dist/index.js"),
    "vitest-axe/matchers": desktopPackage("vitest-axe/dist/matchers.js"),
    "@tauri-apps/api/mocks": desktopPackage("@tauri-apps/api/mocks.js"),
    "@tauri-apps/api/core": desktopPackage("@tauri-apps/api/core.js"),
  };
  return Object.entries(pins).map(([find, replacement]) => ({
    find: new RegExp(`^${find.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}$`, "u"),
    replacement,
  }));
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
          alias: desktopTestAliases(),
          fileParallelism: true,
          isolate: true,
          sequence: { groupOrder: 0 },
        },
      },
    ],
  },
});
