import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  cyclesForRoot,
  parseModuleSpecifiers,
} from "../scripts/check-dependencies.mjs";

const sourceRoot = "packages/application/src";

function loadApplicationSources(): Map<string, string> {
  const sources = new Map<string, string>();
  const walk = (directory: string): void => {
    for (const name of readdirSync(directory)) {
      const path = join(directory, name);
      if (statSync(path).isDirectory()) walk(path);
      else if (name.endsWith(".ts") && !name.endsWith(".d.ts")) {
        const repoPath = relative(".", path).split("\\").join("/");
        sources.set(repoPath, readFileSync(path, "utf8"));
      }
    }
  };
  walk(sourceRoot);
  return sources;
}

export function relativeSpecifiers(
  file: string,
  includeReexports: boolean,
): string[] {
  const fullPath = `${sourceRoot}/${file}`;
  const parsed = parseModuleSpecifiers(
    readFileSync(join(sourceRoot, file), "utf8"),
    fullPath,
  );
  return includeReexports
    ? [...parsed.imports, ...parsed.reexports]
    : parsed.imports;
}

export function applicationCycles(includeReexports: boolean): string[][] {
  return cyclesForRoot(loadApplicationSources(), sourceRoot, {
    includeReexports,
  }).map((component) => component.files);
}
