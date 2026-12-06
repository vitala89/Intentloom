import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

export default defineConfig(async () => {
  const aliases = await import(
    new URL("../../scripts/workspace-source-aliases.mjs", import.meta.url).href
  );
  return {
    plugins: [react()],
    resolve: {
      alias: aliases.workspaceViteAliases(repoRoot),
    },
    clearScreen: false,
    server: {
      strictPort: true,
    },
  };
});
