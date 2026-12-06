import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const metrics = ["lines", "statements", "functions", "branches"] as const;

describe("coverage thresholds", () => {
  const thresholds = JSON.parse(
    readFileSync("scripts/coverage-thresholds.json", "utf8"),
  ) as Record<string, Record<(typeof metrics)[number], number>>;

  it("sets an integer floor for every workspace package and Desktop", () => {
    const packages = readdirSync("packages").filter((name) =>
      existsSync(join("packages", name, "src")),
    );
    const keys = packages.map((name) => `packages/${name}/src/**`);
    keys.push("apps/desktop/src/**");
    expect(Object.keys(thresholds).toSorted()).toEqual(keys.toSorted());
    for (const key of keys) {
      for (const metric of metrics) {
        const value = thresholds[key]?.[metric];
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThanOrEqual(100);
      }
    }
  });
});
