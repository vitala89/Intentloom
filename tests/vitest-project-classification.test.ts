import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  classifyTests,
  desktopTestInclude,
  desktopUnitRoot,
} from "../scripts/vitest-projects.mjs";

function testFiles(directory: string, files: string[] = []): string[] {
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) testFiles(path, files);
    else if (name.endsWith(".test.ts") || name.endsWith(".test.tsx")) {
      files.push(path);
    }
  }
  return files;
}

describe("Vitest project classification", () => {
  const projects = classifyTests(process.cwd());
  const discovered = testFiles("tests").map((file) =>
    file.split(/[/\\]/u).join("/"),
  );
  const classified = [
    ...projects.unit,
    ...projects.integration,
    ...projects.process,
  ];
  const desktop = discovered.filter((file) =>
    file.startsWith(`${desktopUnitRoot}/`),
  );

  it("assigns every test file to exactly one Vitest project", () => {
    expect(desktopTestInclude).toEqual([
      `${desktopUnitRoot}/**/*.test.ts`,
      `${desktopUnitRoot}/**/*.test.tsx`,
    ]);
    expect(
      classified.filter((file) => file.startsWith(`${desktopUnitRoot}/`)),
    ).toEqual([]);
    expect(
      discovered.filter(
        (file) =>
          file.endsWith(".test.tsx") && !file.startsWith(`${desktopUnitRoot}/`),
      ),
    ).toEqual([]);
    const owned = [...classified, ...desktop];
    expect(new Set(owned).size).toBe(owned.length);
    expect(owned.toSorted()).toEqual(discovered.toSorted());
    const config = readFileSync("vitest.config.ts", "utf8");
    expect(config).toContain("include: projects.unit");
    expect(config).toContain("include: projects.integration");
    expect(config).toContain("include: projects.process");
    expect(config).toContain("include: desktopTestInclude");
    expect(config).toContain('name: "desktop"');
    expect(config.match(/environment: "jsdom"/gu)).toHaveLength(1);
    expect(config.match(/alias: workspaceViteAliases\(root\),/gu)).toHaveLength(
      1,
    );
    expect(config).toContain("alias: desktopRuntimeAliases()");
    expect(config).not.toContain("/dist/");
    expect(projects.unit).toContain(
      "tests/architecture/desktop/desktop-feature-boundaries.test.ts",
    );
    expect(projects.unit).toContain(
      "tests/architecture/desktop/desktop-neutron-boundaries.test.ts",
    );
  });

  it("keeps packed CLI and daemon spawns in the process project", () => {
    expect(projects.process).toEqual([
      "tests/adapter-packed.process.test.ts",
      "tests/adoption-doctor-packed.process.test.ts",
      "tests/cli-contracts.process.test.ts",
      "tests/cli-schema.process.test.ts",
      "tests/cli-sync.process.test.ts",
      "tests/daemon-bin.test.ts",
      "tests/package-publish-readiness.test.ts",
    ]);
  });

  it("keeps other child processes serial and in-process tests parallel", () => {
    expect(projects.integration).toEqual([
      "tests/architecture/desktop/desktop-renderer-node-types.test.ts",
      "tests/check-file-names.test.ts",
      "tests/commit-policy.test.ts",
      "tests/compatibility-aggregate-gate.test.ts",
      "tests/compatibility-change-impact.test.ts",
      "tests/previous-source-path.test.ts",
    ]);
    expect(projects.unit).toContain("tests/stored-path.test.ts");
    expect(projects.unit).toContain("tests/cli-sync.test.ts");
    expect(projects.unit).toContain("tests/daemon.test.ts");
  });
});
