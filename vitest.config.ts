import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { classifyTests } from "./scripts/vitest-projects.mjs";
import { workspaceViteAliases } from "./scripts/workspace-source-aliases.mjs";

const root = fileURLToPath(new URL(".", import.meta.url));
const projects = classifyTests(root);
const desktopReact = new URL(
  "./apps/desktop/node_modules/react/",
  import.meta.url,
);

function desktopModule(path: string) {
  return fileURLToPath(new URL(path, desktopReact));
}

const serial = { fileParallelism: false } as const;

export default defineConfig({
  resolve: {
    alias: {
      ...workspaceViteAliases(root),
      // Desktop component tests render with the Desktop React copy. These
      // pins are not workspace package exports.
      react: desktopModule("."),
      "react/jsx-runtime": desktopModule("jsx-runtime.js"),
      "react-dom/server": desktopModule("../react-dom/server.node.js"),
    },
  },
  test: {
    testTimeout: 15000,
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
    ],
  },
});
