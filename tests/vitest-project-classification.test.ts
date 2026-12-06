import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { classifyTests } from "../scripts/vitest-projects.mjs";

function testFiles(directory: string, files: string[] = []): string[] {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) testFiles(path, files);
    else if (name.endsWith(".test.ts")) files.push(path);
  }
  return files;
}

describe("Vitest project classification", () => {
  const projects = classifyTests(process.cwd());
  const all = [...projects.unit, ...projects.integration, ...projects.process];

  it("assigns every test file to one project", () => {
    const discovered = testFiles("tests").map((file) =>
      file.split(/[/\\]/u).join("/"),
    );
    expect(new Set(all).size).toBe(all.length);
    expect(all.slice().sort()).toEqual(discovered.sort());
  });

  it("keeps packed CLI and daemon spawns in the process project", () => {
    expect(projects.process).toEqual([
      "tests/adapter-packed-process.test.ts",
      "tests/adoption-doctor-packed-process.test.ts",
      "tests/cli-schema-process.test.ts",
      "tests/cli-sync-process.test.ts",
      "tests/daemon-bin.test.ts",
      "tests/package-publish-readiness.test.ts",
    ]);
  });

  it("keeps other child processes serial and in-process tests parallel", () => {
    expect(projects.integration).toEqual([
      "tests/check-file-names.test.ts",
      "tests/commit-policy.test.ts",
    ]);
    expect(projects.unit).toContain("tests/stored-path.test.ts");
    expect(projects.unit).toContain("tests/cli-sync.test.ts");
    expect(projects.unit).toContain("tests/daemon.test.ts");
  });
});
