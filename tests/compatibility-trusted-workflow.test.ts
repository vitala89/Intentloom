import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const evaluator = readFileSync(
  `${repoRoot}/.github/workflows/compatibility-evaluator.yml`,
  "utf8",
);
const compatibility = readFileSync(
  `${repoRoot}/.github/workflows/compatibility.yml`,
  "utf8",
);

describe("trusted Compatibility evaluator workflow", () => {
  it("loads only from workflow_run completion of Compatibility", () => {
    expect(evaluator).toContain("workflow_run:");
    expect(evaluator).toContain("workflows: [Compatibility]");
    expect(evaluator).toContain("types: [completed]");
    expect(evaluator).not.toContain("pull_request:");
  });

  it("evaluates only pushes to the repository default branch", () => {
    expect(evaluator).toContain(
      "if: github.event.workflow_run.event == 'push' && github.event.workflow_run.head_branch == github.event.repository.default_branch && github.event.workflow_run.head_repository.full_name == github.repository",
    );
  });

  it("checks out the default branch and never the untrusted head SHA", () => {
    expect(evaluator).toContain(
      "ref: ${{ github.event.repository.default_branch }}",
    );
    expect(evaluator).not.toContain("workflow_run.head_sha");
    expect(evaluator).toContain("persist-credentials: false");
  });

  it("uses least-privilege permissions and trusted lockfile install", () => {
    expect(evaluator).toContain("contents: read");
    expect(evaluator).toContain("actions: read");
    expect(evaluator).toContain("pull-requests: read");
    expect(evaluator).toContain("statuses: write");
    expect(evaluator).not.toContain("contents: write");
    expect(evaluator).toContain("pnpm install --frozen-lockfile");
    expect(evaluator).toContain("scripts/compatibility-trusted-command.mjs");
  });

  it("preserves the six Compatibility jobs and both shadow checks", () => {
    for (const name of [
      "Change impact (shadow)",
      "Compatibility aggregate (shadow)",
      "macos-latest / Node 22",
      "macos-latest / Node 24",
    ]) {
      expect(compatibility).toContain(name);
    }
    expect(compatibility).toContain("os: [ubuntu-latest, windows-latest]");
    expect(compatibility).toContain("node: [22, 24]");
  });
});
