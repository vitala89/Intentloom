import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DEPENDENCY_REVIEW_WORKFLOW,
  DESKTOP_RUST_WORKFLOW,
  DESKTOP_SEA_WORKFLOW,
  classifyApplicableJobResult,
  desiredFailClosedRequiresStart,
  nativeGithubTriggerDecision,
  nativeWorkflowStarts,
  readEventPaths,
  readWorkflowDocument,
  readWorkflowEvents,
  truncatedListOmitsMatch,
} from "../scripts/desktop-ci-trigger-coverage.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

type WorkflowName = "sea" | "rust" | "dependencyReview";

const seaDoc = readWorkflowDocument(repoRoot, DESKTOP_SEA_WORKFLOW);
const rustDoc = readWorkflowDocument(repoRoot, DESKTOP_RUST_WORKFLOW);
const reviewDoc = readWorkflowDocument(repoRoot, DEPENDENCY_REVIEW_WORKFLOW);

const workflowDocuments = {
  sea: seaDoc,
  rust: rustDoc,
  dependencyReview: reviewDoc,
} as const;

const workflowFilters: Record<WorkflowName, string[]> = {
  sea: readEventPaths(seaDoc, "pull_request") ?? [],
  rust: readEventPaths(rustDoc, "pull_request") ?? [],
  dependencyReview: readEventPaths(reviewDoc, "pull_request") ?? [],
};

const workflowSubscriptions: Record<WorkflowName, string[]> = {
  sea: readWorkflowEvents(seaDoc),
  rust: readWorkflowEvents(rustDoc),
  dependencyReview: readWorkflowEvents(reviewDoc),
};

const workflowNames = Object.keys(workflowFilters) as WorkflowName[];
const pushSubscribedWorkflows = workflowNames.filter((workflow) =>
  workflowSubscriptions[workflow].includes("push"),
);
const pushUnsubscribedWorkflows = workflowNames.filter(
  (workflow) => !workflowSubscriptions[workflow].includes("push"),
);

const nonPassingObservations = [
  { name: "absent", started: false, conclusion: null },
  { name: "cancelled", started: true, conclusion: "cancelled" },
  { name: "skipped", started: true, conclusion: "skipped" },
  { name: "missing-conclusion", started: true, conclusion: null },
  { name: "timed-out", started: true, conclusion: "timed_out" },
];

function firstReturnedFiles(count: number): string[] {
  return Array.from(
    { length: count },
    (_, index) => `docs/generated/${index}.md`,
  );
}

describe("desktop workflow trigger evidence simulation", () => {
  it("records simulated fixtures as local matching, not hosted execution", () => {
    expect(workflowNames).toEqual(["sea", "rust", "dependencyReview"]);
  });

  it.each(
    workflowNames.flatMap((workflow) =>
      nonPassingObservations.map((observation) => ({
        workflow,
        ...observation,
      })),
    ),
  )(
    "does not report an applicable $workflow $name job as passed",
    (observation) => {
      const result = classifyApplicableJobResult(observation);
      expect(result.passed).toBe(false);
      expect(result.status).not.toBe("passed");
    },
  );

  it("reports passed only when an applicable job started and succeeded", () => {
    expect(
      classifyApplicableJobResult({ started: true, conclusion: "success" }),
    ).toMatchObject({ passed: true, status: "passed" });
  });

  it.each(workflowNames)(
    "treats a missing base on $workflow as native skip and unproven",
    (workflow) => {
      const native = nativeGithubTriggerDecision({
        event: "pull_request",
        subscribedEvents: workflowSubscriptions[workflow],
        returnedPaths: [],
        filters: workflowFilters[workflow],
      });
      expect(native).toEqual({
        starts: false,
        reason: "empty-or-missing-base",
      });
      expect(desiredFailClosedRequiresStart("missing-base")).toBe(true);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null }),
      ).toMatchObject({
        passed: false,
        status: "unproven",
        reason: "workflow-did-not-start",
      });
    },
  );

  it.each(workflowNames)(
    "treats an unknown unmatched path on $workflow as native skip",
    (workflow) => {
      const unknownPaths = ["unclassified/mystery.bin"];
      expect(
        nativeWorkflowStarts(unknownPaths, workflowFilters[workflow]),
      ).toBe(false);
      expect(desiredFailClosedRequiresStart("unknown")).toBe(true);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null })
          .passed,
      ).toBe(false);
    },
  );

  it.each([
    {
      workflow: "sea" as const,
      omittedPath: "catalog/skills/aif-verify/SKILL.md",
    },
    {
      workflow: "rust" as const,
      omittedPath: "catalog/skills/aif-verify/SKILL.md",
    },
    { workflow: "dependencyReview" as const, omittedPath: "pnpm-lock.yaml" },
  ])(
    "treats a truncated $workflow file list as native skip when a match is omitted",
    ({ workflow, omittedPath }) => {
      const exactPaths = [...firstReturnedFiles(3000), omittedPath];
      const returnedPaths = exactPaths.slice(0, 3000);
      const filters = workflowFilters[workflow];
      expect(truncatedListOmitsMatch(exactPaths, returnedPaths, filters)).toBe(
        true,
      );
      expect(
        nativeGithubTriggerDecision({
          event: "pull_request",
          subscribedEvents: workflowSubscriptions[workflow],
          returnedPaths,
          filters,
        }),
      ).toEqual({ starts: false, reason: "no-path-match" });
      expect(desiredFailClosedRequiresStart("truncated")).toBe(true);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null }),
      ).toMatchObject({
        passed: false,
        status: "unproven",
        reason: "workflow-did-not-start",
      });
    },
  );

  it.each(workflowNames)(
    "starts $workflow natively when a truncated list still contains a match",
    (workflow) => {
      const matchingPath =
        workflow === "dependencyReview"
          ? "pnpm-lock.yaml"
          : "packages/protocol/src/index.ts";
      const returnedPaths = [...firstReturnedFiles(2999), matchingPath];
      expect(
        nativeGithubTriggerDecision({
          event: "pull_request",
          subscribedEvents: workflowSubscriptions[workflow],
          returnedPaths,
          filters: workflowFilters[workflow],
        }),
      ).toEqual({ starts: true, reason: "path-match" });
    },
  );

  it.each(workflowNames)(
    "treats three-dot and two-dot disagreement on $workflow as incomplete",
    (workflow) => {
      const pullRequestPaths = ["docs/guides/example.md"];
      const pushPaths = [
        "docs/guides/example.md",
        workflow === "dependencyReview"
          ? "pnpm-lock.yaml"
          : "packages/protocol/src/index.ts",
      ];
      const filters = workflowFilters[workflow];
      expect(nativeWorkflowStarts(pullRequestPaths, filters)).toBe(false);
      expect(nativeWorkflowStarts(pushPaths, filters)).toBe(true);
      const pushDecision = nativeGithubTriggerDecision({
        event: "push",
        subscribedEvents: workflowSubscriptions[workflow],
        returnedPaths: pushPaths,
        filters,
      });
      expect(pushDecision).toEqual(
        workflowSubscriptions[workflow].includes("push")
          ? { starts: true, reason: "path-match" }
          : { starts: false, reason: "event-not-subscribed" },
      );
      expect(desiredFailClosedRequiresStart("diff-disagreement")).toBe(true);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null })
          .passed,
      ).toBe(false);
    },
  );

  it.each(workflowNames)(
    "starts $workflow natively when diff generation times out",
    (workflow) => {
      const native = nativeGithubTriggerDecision({
        event: "pull_request",
        subscribedEvents: workflowSubscriptions[workflow],
        diffTimedOut: true,
        returnedPaths: ["docs/guides/example.md"],
        filters: workflowFilters[workflow],
      });
      expect(native).toEqual({
        starts: true,
        reason: "diff-generation-timeout",
      });
      expect(desiredFailClosedRequiresStart("diff-timeout")).toBe(true);
    },
  );

  it("subscribes Desktop Rust to push and keeps SEA and Dependency Review off push", () => {
    expect(pushSubscribedWorkflows).toEqual(["rust"]);
    expect(pushUnsubscribedWorkflows).toEqual(["sea", "dependencyReview"]);
    expect(workflowDocuments.sea.on.push).toBeUndefined();
    expect(workflowDocuments.dependencyReview.on.push).toBeUndefined();
  });

  it.each(pushUnsubscribedWorkflows)(
    "does not start $workflow on push, including a push with more than 1,000 commits",
    (workflow) => {
      expect(
        nativeGithubTriggerDecision({
          event: "push",
          subscribedEvents: workflowSubscriptions[workflow],
          commitCount: 1001,
          returnedPaths: ["packages/protocol/src/index.ts"],
          filters: workflowFilters[workflow],
        }),
      ).toEqual({ starts: false, reason: "event-not-subscribed" });
    },
  );

  it.each(pushSubscribedWorkflows)(
    "starts $workflow natively when a subscribed push contains more than 1,000 commits",
    (workflow) => {
      const native = nativeGithubTriggerDecision({
        event: "push",
        subscribedEvents: workflowSubscriptions[workflow],
        commitCount: 1001,
        returnedPaths: ["docs/guides/example.md"],
        filters: workflowFilters[workflow],
      });
      expect(native).toEqual({
        starts: true,
        reason: "push-over-1000-commits",
      });
      expect(desiredFailClosedRequiresStart("over-1000-commits")).toBe(true);
    },
  );

  it.each(workflowNames)(
    "does not treat a docs-only native skip of $workflow as passed",
    (workflow) => {
      expect(
        nativeGithubTriggerDecision({
          event: "pull_request",
          subscribedEvents: workflowSubscriptions[workflow],
          returnedPaths: ["docs/guides/example.md"],
          filters: workflowFilters[workflow],
        }),
      ).toEqual({ starts: false, reason: "no-path-match" });
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null })
          .passed,
      ).toBe(false);
    },
  );

  it.each(workflowNames)(
    "requires fail-closed fallback for mixed docs plus a truncated $workflow remainder",
    (workflow) => {
      const omittedPath =
        workflow === "dependencyReview"
          ? "pnpm-workspace.yaml"
          : "catalog/packs/specialized-engineering/src/index.ts";
      const returnedPaths = ["docs/guides/example.md"];
      const exactPaths = ["docs/guides/example.md", omittedPath];
      const filters = workflowFilters[workflow];
      expect(desiredFailClosedRequiresStart("truncated")).toBe(true);
      expect(truncatedListOmitsMatch(exactPaths, returnedPaths, filters)).toBe(
        true,
      );
      expect(
        nativeGithubTriggerDecision({
          event: "pull_request",
          subscribedEvents: workflowSubscriptions[workflow],
          returnedPaths,
          filters,
        }).starts,
      ).toBe(false);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null })
          .passed,
      ).toBe(false);
    },
  );

  it.each(workflowNames)(
    "does not treat an absent $workflow run as hosted evidence of success",
    (workflow) => {
      expect(workflowFilters[workflow].length).toBeGreaterThan(0);
      expect(
        classifyApplicableJobResult({ started: false, conclusion: null }),
      ).toMatchObject({
        passed: false,
        status: "unproven",
        reason: "workflow-did-not-start",
      });
    },
  );
});
