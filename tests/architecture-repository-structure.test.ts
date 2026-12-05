import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const ARCHITECTURE = "docs/architecture/ARCHITECTURE.md";
const STRUCTURE_HEADING = "## Current repository structure";

function directChildDirectories(parent: string): string[] {
  return readdirSync(parent, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .toSorted();
}

function currentRepositoryStructure(markdown: string): string {
  const start = markdown.indexOf(STRUCTURE_HEADING);
  if (start < 0) return "";
  const nextHeading = markdown.indexOf(
    "\n## ",
    start + STRUCTURE_HEADING.length,
  );
  return markdown.slice(start, nextHeading === -1 ? undefined : nextHeading);
}

describe("architecture repository structure", () => {
  it("lists every direct child of packages and apps", () => {
    const section = currentRepositoryStructure(
      readFileSync(join(process.cwd(), ARCHITECTURE), "utf8"),
    );
    const directories = [
      ...directChildDirectories("packages"),
      ...directChildDirectories("apps"),
    ];
    const missing = directories.filter((name) => !section.includes(`${name}/`));
    expect(section).toContain(STRUCTURE_HEADING);
    expect(missing).toEqual([]);
  });
});
