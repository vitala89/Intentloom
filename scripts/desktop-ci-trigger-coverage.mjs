/**
 * Desktop CI trigger coverage helpers for CI-O4B.
 * Native GitHub path filters decide whether a workflow starts.
 * Simulated fixtures are not hosted workflow execution evidence.
 * A workflow that did not start is never a passed check.
 */

import { readFileSync } from "node:fs";
import { parse } from "yaml";

export const DESKTOP_SEA_WORKFLOW =
  ".github/workflows/desktop-sea-feasibility.yml";
export const DESKTOP_RUST_WORKFLOW = ".github/workflows/desktop-rust.yml";
export const DEPENDENCY_REVIEW_WORKFLOW =
  ".github/workflows/dependency-review.yml";

export const EXISTING_SEA_PATHS = Object.freeze([
  ".github/workflows/desktop-sea-feasibility.yml",
  "packages/application/**",
  "packages/daemon/**",
  "packages/protocol/**",
  "scripts/desktop/**",
  "scripts/build-daemon.mjs",
  "apps/desktop/**",
  "pnpm-lock.yaml",
  "package.json",
]);

export const EXISTING_RUST_PATHS = Object.freeze([
  "apps/desktop/**",
  "packages/daemon/**",
  "scripts/build-daemon.mjs",
  ".github/workflows/desktop-rust.yml",
]);

export const EXISTING_DEPENDENCY_REVIEW_PATHS = Object.freeze([
  "package.json",
  "pnpm-lock.yaml",
  "packages/**/package.json",
  "apps/**/package.json",
  "apps/desktop/src-tauri/Cargo.toml",
  "apps/desktop/src-tauri/Cargo.lock",
  ".github/workflows/dependency-review.yml",
]);

const NON_PASSING_CONCLUSIONS = Object.freeze([
  "cancelled",
  "skipped",
  "failure",
  "timed_out",
  "action_required",
  "neutral",
  "stale",
]);

export function githubGlobToRegExp(pattern) {
  let index = 0;
  let source = "^";
  while (index < pattern.length) {
    const char = pattern[index];
    if (char === "*") {
      if (pattern[index + 1] === "*") {
        if (pattern[index + 2] === "/") {
          source += "(?:.*/)?";
          index += 3;
        } else {
          source += ".*";
          index += 2;
        }
      } else {
        source += "[^/]*";
        index += 1;
      }
      continue;
    }
    if (char === "?") {
      source += "[^/]";
      index += 1;
      continue;
    }
    if ("\\.()+|^$[]{}".includes(char)) {
      source += `\\${char}`;
    } else {
      source += char;
    }
    index += 1;
  }
  return new RegExp(`${source}$`);
}

export function pathMatchesFilter(pattern, filePath) {
  return githubGlobToRegExp(pattern).test(filePath);
}

export function anyPathMatchesFilters(filePaths, filters) {
  return filePaths.some((filePath) =>
    filters.some((pattern) => pathMatchesFilter(pattern, filePath)),
  );
}

export function readWorkflowDocument(repoRoot, relativePath) {
  return parse(readFileSync(`${repoRoot}/${relativePath}`, "utf8"));
}

export function readEventPaths(document, eventName) {
  const event = document?.on?.[eventName];
  if (!event || typeof event !== "object") return null;
  return Array.isArray(event.paths) ? event.paths : null;
}

export function readWorkflowEvents(document) {
  const on = document?.on;
  if (on == null) return [];
  if (typeof on === "string") return [on];
  if (Array.isArray(on)) return on.filter((event) => typeof event === "string");
  if (typeof on === "object") return Object.keys(on);
  return [];
}

export function nativeWorkflowStarts(changedPaths, filters) {
  if (!Array.isArray(filters) || filters.length === 0) return true;
  if (!Array.isArray(changedPaths) || changedPaths.length === 0) return false;
  return anyPathMatchesFilters(changedPaths, filters);
}

/**
 * Documented GitHub native trigger behavior for path-filtered workflows.
 * A diff-generation timeout starts the workflow. A truncated returned
 * file list is matched only against the files GitHub actually returned.
 */
export function nativeGithubTriggerDecision(observation) {
  const event = observation?.event;
  const subscribedEvents = observation?.subscribedEvents;
  if (
    typeof event === "string" &&
    Array.isArray(subscribedEvents) &&
    !subscribedEvents.includes(event)
  ) {
    return { starts: false, reason: "event-not-subscribed" };
  }
  const filters = observation?.filters;
  if (!Array.isArray(filters) || filters.length === 0) {
    return { starts: true, reason: "unfiltered" };
  }
  if (event === "push" && Number(observation?.commitCount) > 1000) {
    return { starts: true, reason: "push-over-1000-commits" };
  }
  if (observation?.diffTimedOut === true) {
    return { starts: true, reason: "diff-generation-timeout" };
  }
  const returnedPaths = observation?.returnedPaths;
  if (!Array.isArray(returnedPaths) || returnedPaths.length === 0) {
    return { starts: false, reason: "empty-or-missing-base" };
  }
  if (anyPathMatchesFilters(returnedPaths, filters)) {
    return { starts: true, reason: "path-match" };
  }
  return { starts: false, reason: "no-path-match" };
}

export function classifyApplicableJobResult(observation) {
  const started = observation?.started === true;
  const conclusion = observation?.conclusion ?? null;
  if (!started) {
    return {
      started: false,
      conclusion,
      passed: false,
      status: "unproven",
      reason: "workflow-did-not-start",
    };
  }
  if (conclusion === "success") {
    return {
      started: true,
      conclusion,
      passed: true,
      status: "passed",
      reason: "started-and-succeeded",
    };
  }
  if (conclusion == null || NON_PASSING_CONCLUSIONS.includes(conclusion)) {
    return {
      started: true,
      conclusion,
      passed: false,
      status: conclusion === "cancelled" ? "cancelled" : "not-passed",
      reason:
        conclusion == null ? "missing-conclusion" : `conclusion-${conclusion}`,
    };
  }
  return {
    started: true,
    conclusion,
    passed: false,
    status: "not-passed",
    reason: "unknown-conclusion",
  };
}

/** Desired fail-closed policy. This is not native GitHub behavior. */
export function desiredFailClosedRequiresStart(detection) {
  return detection !== "complete";
}

export function incompleteDetectionRequiresFullCoverage(detection) {
  return desiredFailClosedRequiresStart(detection);
}

export function truncatedListOmitsMatch(exactPaths, returnedPaths, filters) {
  const exactWouldStart = nativeWorkflowStarts(exactPaths, filters);
  const returnedWouldStart = nativeWorkflowStarts(returnedPaths, filters);
  return exactWouldStart && !returnedWouldStart;
}
