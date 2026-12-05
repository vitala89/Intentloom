import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Limits are canonical in docs/governance/DOCUMENTATION_BOUNDARIES.md.
const DESIGN_MAX_LINES = 1500;
const DESIGN_EXCEPTIONS: Record<string, number> = {
  "p1k-remaining-application-barrel": 1919,
  "p1i3-existing-project-adoption": 1505,
};
const ROADMAP_FILE_MAX_LINES = 650;
const STABILIZATION_PLAN_MAX_LINES = 1500;
const STABILIZATION_STATUS_MAX_LINES = 40;
const DOCS_INDEX_MAX_LINES = 200;
const ROADMAP_STATUS =
  /^Status: (planned|active|complete|superseded|reference)\. \S/;

const root = process.cwd();

function lines(file: string): string[] {
  return readFileSync(join(root, file), "utf8").split("\n");
}

function physicalLines(file: string): number {
  const text = readFileSync(join(root, file), "utf8");
  return text.endsWith("\n")
    ? text.split("\n").length - 1
    : text.split("\n").length;
}

describe("design document boundaries", () => {
  const designs = readdirSync(join(root, "docs/designs")).filter((name) =>
    statSync(join(root, "docs/designs", name)).isDirectory(),
  );

  it("keeps each system design within its limit", () => {
    const tooLong = designs
      .map((name) => {
        const file = `docs/designs/${name}/SYSTEM_DESIGN.md`;
        let length = 0;
        try {
          length = physicalLines(file);
        } catch {
          return null;
        }
        const limit = DESIGN_EXCEPTIONS[name] ?? DESIGN_MAX_LINES;
        return length > limit ? { file, length, limit } : null;
      })
      .filter((entry) => entry !== null);
    expect(tooLong).toEqual([]);
  });

  it("lists only existing folders as exceptions", () => {
    for (const name of Object.keys(DESIGN_EXCEPTIONS)) {
      expect(designs).toContain(name);
    }
  });
});

describe("roadmap boundaries", () => {
  it("gives every roadmap file a status line near the top", () => {
    const missing = readdirSync(join(root, "docs/roadmap"))
      .filter((name) => name.endsWith(".md"))
      .filter(
        (name) =>
          !lines(`docs/roadmap/${name}`)
            .slice(0, 5)
            .some((line) => ROADMAP_STATUS.test(line)),
      );
    expect(missing).toEqual([]);
  });

  it("keeps ROADMAP.md within its limit", () => {
    expect(physicalLines("ROADMAP.md")).toBeLessThanOrEqual(
      ROADMAP_FILE_MAX_LINES,
    );
  });
});

describe("packages stabilization plan boundaries", () => {
  const file = "docs/architecture/PACKAGES_STABILIZATION_PLAN.md";

  it("keeps one short status section", () => {
    const text = lines(file);
    const starts = text.filter((line) => line === "## Status");
    expect(starts).toHaveLength(1);
    const start = text.indexOf("## Status");
    const next = text.findIndex(
      (line, i) => i > start && line.startsWith("## "),
    );
    const nonBlank = text
      .slice(start + 1, next === -1 ? text.length : next)
      .filter((line) => line.trim() !== "");
    expect(nonBlank.length).toBeLessThanOrEqual(STABILIZATION_STATUS_MAX_LINES);
  });

  it("keeps the plan within its limit", () => {
    expect(physicalLines(file)).toBeLessThanOrEqual(
      STABILIZATION_PLAN_MAX_LINES,
    );
  });
});

describe("documentation index boundaries", () => {
  it("keeps docs/README.md an index", () => {
    expect(physicalLines("docs/README.md")).toBeLessThanOrEqual(
      DOCS_INDEX_MAX_LINES,
    );
  });
});
