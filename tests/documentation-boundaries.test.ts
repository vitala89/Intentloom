import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Limits are canonical in docs/governance/DOCUMENTATION_BOUNDARIES.md.
const DUTY_WATCH_STATUS_MAX_LINES = 40;
const DUTY_WATCH_MAX_ENTRIES = 10;
const DUTY_WATCH_ENTRY_MAX_LINES = 40;
const PROJECT_STATE_MAX_LINES = 250;
const CHANGELOG_UNRELEASED_MAX_LINES = 150;

const ENTRY_HEADING = /^### (\d{4}-\d{2}-\d{2}),/;

function readRoot(file: string): string[] {
  return readFileSync(join(process.cwd(), file), "utf8").split("\n");
}

function sectionRange(lines: string[], heading: string): [number, number] {
  const start = lines.indexOf(heading);
  expect(start, `missing section ${heading}`).toBeGreaterThanOrEqual(0);
  const next = lines.findIndex(
    (line, i) => i > start && line.startsWith("## "),
  );
  return [start + 1, next === -1 ? lines.length : next];
}

function entryStarts(lines: string[], from: number, to: number): number[] {
  const starts: number[] = [];
  for (let i = from; i < to; i += 1) {
    if (ENTRY_HEADING.test(lines[i])) starts.push(i);
  }
  return starts;
}

describe("DUTY_WATCH.md boundaries", () => {
  const lines = readRoot("DUTY_WATCH.md");
  const [statusFrom, statusTo] = sectionRange(lines, "## Current watch status");
  const [entriesFrom, entriesTo] = sectionRange(lines, "## Watch entries");
  const starts = entryStarts(lines, entriesFrom, entriesTo);

  it("keeps the status section short", () => {
    const nonBlank = lines
      .slice(statusFrom, statusTo)
      .filter((line) => line.trim() !== "");
    expect(nonBlank.length).toBeLessThanOrEqual(DUTY_WATCH_STATUS_MAX_LINES);
  });

  it("keeps entries only under Watch entries", () => {
    const outside = lines.filter(
      (line, i) =>
        ENTRY_HEADING.test(line) && (i < entriesFrom || i >= entriesTo),
    );
    expect(outside).toEqual([]);
  });

  it("holds at most ten entries", () => {
    expect(starts.length).toBeGreaterThan(0);
    expect(starts.length).toBeLessThanOrEqual(DUTY_WATCH_MAX_ENTRIES);
  });

  it("keeps each entry within the line limit", () => {
    const tooLong = starts
      .map((start, n) => {
        const end = n + 1 < starts.length ? starts[n + 1] : entriesTo;
        const body = lines.slice(start, end);
        while (body.length > 0 && body[body.length - 1].trim() === "") {
          body.pop();
        }
        return { heading: lines[start], length: body.length };
      })
      .filter((entry) => entry.length > DUTY_WATCH_ENTRY_MAX_LINES);
    expect(tooLong).toEqual([]);
  });

  it("orders entries newest first", () => {
    const dates = starts.map((i) => ENTRY_HEADING.exec(lines[i])?.[1] ?? "");
    expect(dates).toEqual([...dates].sort().reverse());
  });
});

describe("PROJECT_STATE.md boundaries", () => {
  it("stays a short snapshot", () => {
    const lines = readRoot("PROJECT_STATE.md");
    expect(lines.length).toBeLessThanOrEqual(PROJECT_STATE_MAX_LINES);
  });
});

describe("CHANGELOG.md boundaries", () => {
  it("keeps the Unreleased section short", () => {
    const lines = readRoot("CHANGELOG.md");
    const start = lines.indexOf("## [Unreleased]");
    expect(start).toBeGreaterThanOrEqual(0);
    const next = lines.findIndex(
      (line, i) => i > start && line.startsWith("## ["),
    );
    const end = next === -1 ? lines.length : next;
    expect(end - start).toBeLessThanOrEqual(CHANGELOG_UNRELEASED_MAX_LINES);
  });
});
