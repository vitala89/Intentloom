import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DESKTOP_SEA_WORKFLOW,
  classifyApplicableJobResult,
  incompleteDetectionRequiresFullCoverage,
  nativeWorkflowStarts,
  readEventPaths,
  readWorkflowDocument,
  truncatedListOmitsMatch,
} from "../scripts/desktop-ci-trigger-coverage.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const seaPaths =
  readEventPaths(
    readWorkflowDocument(repoRoot, DESKTOP_SEA_WORKFLOW),
    "pull_request",
  ) ?? [];

const nonPassingObservations = [
  { name: "absent", started: false, conclusion: null },
  { name: "cancelled", started: true, conclusion: "cancelled" },
  { name: "skipped", started: true, conclusion: "skipped" },
  { name: "missing-conclusion", started: true, conclusion: null },
  { name: "timed-out", started: true, conclusion: "timed_out" },
];

describe("desktop workflow trigger evidence", () => {
  it.each(nonPassingObservations)(
    "does not report an applicable $name job as passed",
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

  it("treats a missing base as incomplete detection", () => {
    expect(incompleteDetectionRequiresFullCoverage("missing-base")).toBe(true);
    expect(nativeWorkflowStarts([], seaPaths)).toBe(false);
    expect(
      classifyApplicableJobResult({ started: false, conclusion: null }).passed,
    ).toBe(false);
  });

  it("treats a truncated GitHub file list as unproven when a matching path is omitted", () => {
    const exactPaths = [
      ...Array.from(
        { length: 3000 },
        (_, index) => `docs/generated/${index}.md`,
      ),
      "catalog/skills/aif-verify/SKILL.md",
    ];
    const returnedPaths = exactPaths.slice(0, 3000);
    expect(truncatedListOmitsMatch(exactPaths, returnedPaths, seaPaths)).toBe(
      true,
    );
    expect(nativeWorkflowStarts(returnedPaths, seaPaths)).toBe(false);
    expect(
      classifyApplicableJobResult({ started: false, conclusion: null }),
    ).toMatchObject({
      passed: false,
      status: "unproven",
      reason: "workflow-did-not-start",
    });
  });

  it("treats three-dot and two-dot disagreement as incomplete detection", () => {
    const pullRequestPaths = ["docs/guides/example.md"];
    const pushPaths = [
      "docs/guides/example.md",
      "packages/protocol/src/index.ts",
    ];
    expect(nativeWorkflowStarts(pullRequestPaths, seaPaths)).toBe(false);
    expect(nativeWorkflowStarts(pushPaths, seaPaths)).toBe(true);
    expect(incompleteDetectionRequiresFullCoverage("diff-disagreement")).toBe(
      true,
    );
    expect(
      classifyApplicableJobResult({ started: false, conclusion: null }).passed,
    ).toBe(false);
  });

  it("treats a push of more than 1,000 commits and a diff timeout as incomplete", () => {
    expect(incompleteDetectionRequiresFullCoverage("over-1000-commits")).toBe(
      true,
    );
    expect(incompleteDetectionRequiresFullCoverage("diff-timeout")).toBe(true);
  });

  it("does not treat a docs-only native skip as passed verification", () => {
    expect(nativeWorkflowStarts(["docs/guides/example.md"], seaPaths)).toBe(
      false,
    );
    expect(
      classifyApplicableJobResult({ started: false, conclusion: null }).passed,
    ).toBe(false);
  });

  it("requires full fallback for mixed docs plus a truncated unknown remainder", () => {
    const returnedPaths = ["docs/guides/example.md"];
    const exactPaths = [
      "docs/guides/example.md",
      "catalog/packs/specialized-engineering/src/index.ts",
    ];
    expect(incompleteDetectionRequiresFullCoverage("truncated")).toBe(true);
    expect(truncatedListOmitsMatch(exactPaths, returnedPaths, seaPaths)).toBe(
      true,
    );
    expect(
      classifyApplicableJobResult({ started: false, conclusion: null }).passed,
    ).toBe(false);
  });
});
