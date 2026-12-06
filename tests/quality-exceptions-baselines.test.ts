import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";
import {
  GRANDFATHER_BASELINE_SLACK_LINES,
  grandfatherBaselineViolations,
  grandfatheredBaselines,
} from "../scripts/quality-exceptions.mjs";

const overLimit = {
  path: "packages/example/src/oversized.ts",
  effectiveCodeLines: 410,
  physicalLines: 710,
};

function measurements(
  path: string,
  effectiveCodeLines: number,
  physicalLines: number,
) {
  return new Map([[path, { effectiveCodeLines, physicalLines }]]);
}

describe("grandfathered baseline ratchet", () => {
  it("accepts a baseline equal to the measurement", () => {
    expect(
      grandfatherBaselineViolations({
        baselines: [overLimit],
        measurements: measurements(overLimit.path, 410, 710),
      }),
    ).toEqual([]);
  });

  it("accepts a baseline at the slack ceiling", () => {
    expect(
      grandfatherBaselineViolations({
        baselines: [
          {
            ...overLimit,
            effectiveCodeLines: 410 + GRANDFATHER_BASELINE_SLACK_LINES,
            physicalLines: 710 + GRANDFATHER_BASELINE_SLACK_LINES,
          },
        ],
        measurements: measurements(overLimit.path, 410, 710),
      }),
    ).toEqual([]);
  });

  it("rejects an effective baseline above the measurement plus slack", () => {
    const errors = grandfatherBaselineViolations({
      baselines: [
        {
          ...overLimit,
          effectiveCodeLines: 410 + GRANDFATHER_BASELINE_SLACK_LINES + 1,
        },
      ],
      measurements: measurements(overLimit.path, 410, 710),
    });
    expect(errors).toEqual([
      `packages/example/src/oversized.ts: effectiveCodeLines baseline ${410 + GRANDFATHER_BASELINE_SLACK_LINES + 1} exceeds measured 410 by more than ${GRANDFATHER_BASELINE_SLACK_LINES}`,
    ]);
  });

  it("rejects a physical baseline above the measurement plus slack", () => {
    const errors = grandfatherBaselineViolations({
      baselines: [
        {
          ...overLimit,
          physicalLines: 710 + GRANDFATHER_BASELINE_SLACK_LINES + 1,
        },
      ],
      measurements: measurements(overLimit.path, 410, 710),
    });
    expect(errors).toEqual([
      `packages/example/src/oversized.ts: physicalLines baseline ${710 + GRANDFATHER_BASELINE_SLACK_LINES + 1} exceeds measured 710 by more than ${GRANDFATHER_BASELINE_SLACK_LINES}`,
    ]);
  });

  it("keeps a file that exceeds only one hard limit", () => {
    expect(
      grandfatherBaselineViolations({
        baselines: [
          {
            path: "packages/example/src/code-heavy.ts",
            effectiveCodeLines: 401,
            physicalLines: 100,
          },
        ],
        measurements: measurements(
          "packages/example/src/code-heavy.ts",
          401,
          100,
        ),
      }),
    ).toEqual([]);
  });

  it("requires removal when both metrics are within the hard limits", () => {
    const errors = grandfatherBaselineViolations({
      baselines: [
        {
          path: "packages/example/src/small.ts",
          effectiveCodeLines: 400,
          physicalLines: 700,
        },
      ],
      measurements: measurements("packages/example/src/small.ts", 400, 700),
    });
    expect(errors).toEqual([
      "packages/example/src/small.ts: remove grandfathered baseline; effective 400 and physical 700 are within the normal limits",
    ]);
  });

  it("rejects a missing file and a duplicate path", () => {
    const errors = grandfatherBaselineViolations({
      baselines: [overLimit, overLimit],
      measurements: new Map(),
    });
    expect(errors).toEqual([
      "packages/example/src/oversized.ts: grandfathered file is missing",
      "packages/example/src/oversized.ts: duplicate grandfathered baseline",
    ]);
  });

  it("documents the slack used by the check", () => {
    const standards = readFileSync(
      "docs/governance/CODE_QUALITY_STANDARDS.md",
      "utf8",
    );
    expect(standards).toContain(
      `${GRANDFATHER_BASELINE_SLACK_LINES} lines above the current measurement`,
    );
  });

  // v8 coverage instruments the TypeScript scanner. On the Ubuntu coverage
  // job this pass of the grandfathered files exceeds the 15s default.
  it("matches the recorded baselines to the measured files", () => {
    const measured = new Map(
      grandfatheredBaselines.map((entry) => [
        entry.path,
        measureProductionSource(readFileSync(entry.path, "utf8"), entry.path),
      ]),
    );
    expect(
      grandfatherBaselineViolations({
        baselines: grandfatheredBaselines,
        measurements: measured,
      }),
    ).toEqual([]);
  }, 60_000);
});
