import { readFileSync } from "node:fs";
import { grandfatheredBaselines } from "../scripts/quality-exceptions.mjs";

type PathEntry = { path: string };

const exceptionPaths = (
  JSON.parse(
    readFileSync("docs/governance/quality-exceptions.json", "utf8"),
  ) as { exceptions: PathEntry[] }
).exceptions.map((entry) => entry.path);

const baselinePaths = (grandfatheredBaselines as PathEntry[]).map(
  (entry) => entry.path,
);

export function qualityExceptionPathsFor(
  ownedPaths: readonly string[],
): string[] {
  const owned = new Set(ownedPaths);
  return [
    ...exceptionPaths.filter((path) => owned.has(path)),
    ...baselinePaths.filter((path) => owned.has(path)),
  ];
}
