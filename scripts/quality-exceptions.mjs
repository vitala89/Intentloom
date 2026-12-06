import { readFileSync } from "node:fs";
import {
  HARD_EFFECTIVE_CODE_LINES,
  PHYSICAL_SAFETY_LINES,
} from "./production-file-metrics.mjs";

const document = JSON.parse(
  readFileSync(
    new URL("../docs/governance/quality-exceptions.json", import.meta.url),
    "utf8",
  ),
);

// A recorded baseline may exceed the current measurement by this many lines.
// A larger gap must be lowered in the same change that shrinks the file.
export const GRANDFATHER_BASELINE_SLACK_LINES = 5;

export const grandfatheredBaselines = document.grandfatheredBaselines;

export function hasQualityException({ path, baseMetrics, headMetrics }) {
  return document.exceptions.some((exception) => {
    if (
      exception.path !== path ||
      exception.rule !== "existing-oversized-growth"
    ) {
      return false;
    }
    if (
      exception.baseEffectiveCodeLines !== undefined &&
      exception.headEffectiveCodeLines !== undefined
    ) {
      const basePhysical =
        exception.basePhysicalLines ??
        exception.baseLines ??
        baseMetrics.physicalLines;
      const headPhysical =
        exception.headPhysicalLines ??
        exception.headLines ??
        headMetrics.physicalLines;
      return (
        exception.baseEffectiveCodeLines === baseMetrics.effectiveCodeLines &&
        exception.headEffectiveCodeLines === headMetrics.effectiveCodeLines &&
        basePhysical === baseMetrics.physicalLines &&
        headPhysical === headMetrics.physicalLines
      );
    }
    return (
      exception.baseLines === baseMetrics.physicalLines &&
      exception.headLines === headMetrics.physicalLines
    );
  });
}

function withinNormalLimits(measured, limits) {
  return (
    measured.effectiveCodeLines <= limits.hardEffectiveCodeLines &&
    measured.physicalLines <= limits.physicalSafetyLines
  );
}

function metricDrift(entry, measured, metric, slackLines) {
  if (entry[metric] <= measured[metric] + slackLines) return [];
  return [
    `${entry.path}: ${metric} baseline ${entry[metric]} exceeds measured ${measured[metric]} by more than ${slackLines}`,
  ];
}

function baselineEntryViolations(entry, measured, limits) {
  if (!measured) return [`${entry.path}: grandfathered file is missing`];
  if (withinNormalLimits(measured, limits)) {
    return [
      `${entry.path}: remove grandfathered baseline; effective ${measured.effectiveCodeLines} and physical ${measured.physicalLines} are within the normal limits`,
    ];
  }
  return [
    ...metricDrift(entry, measured, "effectiveCodeLines", limits.slackLines),
    ...metricDrift(entry, measured, "physicalLines", limits.slackLines),
  ];
}

export function grandfatherBaselineViolations({
  baselines,
  measurements,
  slackLines = GRANDFATHER_BASELINE_SLACK_LINES,
  hardEffectiveCodeLines = HARD_EFFECTIVE_CODE_LINES,
  physicalSafetyLines = PHYSICAL_SAFETY_LINES,
}) {
  const limits = { slackLines, hardEffectiveCodeLines, physicalSafetyLines };
  const errors = [];
  const seen = new Set();
  for (const entry of baselines) {
    if (seen.has(entry.path)) {
      errors.push(`${entry.path}: duplicate grandfathered baseline`);
      continue;
    }
    seen.add(entry.path);
    errors.push(
      ...baselineEntryViolations(entry, measurements.get(entry.path), limits),
    );
  }
  return errors;
}
