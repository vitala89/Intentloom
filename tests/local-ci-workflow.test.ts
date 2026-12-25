import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function readRepo(path: string): string {
  return readFileSync(`${repoRoot}/${path}`, "utf8");
}

const compatibility = readRepo(".github/workflows/compatibility.yml");
const evaluator = readRepo(".github/workflows/compatibility-evaluator.yml");
const ci = readRepo(".github/workflows/ci.yml");
const governance = readRepo(".github/workflows/governance.yml");
const codeql = readRepo(".github/workflows/codeql.yml");
const dependencyReview = readRepo(".github/workflows/dependency-review.yml");
const prePush = readRepo(".githooks/pre-push");
const packageJson = JSON.parse(readRepo("package.json")) as {
  scripts: Record<string, string>;
};

describe("local-first hosted CI contract", () => {
  it("keeps Compatibility available only through manual dispatch", () => {
    expect(compatibility).toContain("workflow_dispatch:");
    expect(compatibility).not.toMatch(/^\s*pull_request:/m);
    expect(compatibility).not.toMatch(/^\s*push:/m);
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
    expect(compatibility).toContain("pnpm test:coverage");
  });

  it("disables automatic Compatibility Evaluator execution", () => {
    expect(evaluator).toContain("workflow_dispatch:");
    expect(evaluator).not.toContain("workflow_run:");
    expect(evaluator).toContain("scripts/compatibility-trusted-command.mjs");
  });

  it("runs one lightweight Ubuntu Node 22 job", () => {
    expect(ci).toContain("pull_request:");
    expect(ci).toContain("branches: [main]");
    expect(ci).toContain("name: Ubuntu Node 22");
    expect(ci).toContain("runs-on: ubuntu-latest");
    expect(ci).toContain("node-version: 22");
    expect(ci).toContain("pnpm install --frozen-lockfile");
    expect(ci).toContain("pnpm typecheck");
    expect(ci).toContain("pnpm test:smoke");
    expect(ci).not.toContain("macos-latest");
    expect(ci).not.toContain("windows-latest");
    expect(ci).not.toContain("pnpm test:coverage");
  });

  it("keeps Governance, CodeQL, and Dependency Review automatic", () => {
    expect(governance).toContain("pull_request:");
    expect(codeql).toContain("pull_request:");
    expect(codeql).toContain("branches: [main]");
    expect(dependencyReview).toContain("pull_request:");
  });

  it("requires local pnpm verify on pre-push and keeps the full suite", () => {
    expect(prePush).toContain("pnpm run verify");
    expect(packageJson.scripts.verify).toContain("pnpm test");
    expect(packageJson.scripts.verify).toContain("pnpm typecheck");
    expect(packageJson.scripts["test:smoke"]).toContain(
      "tests/local-ci-workflow.test.ts",
    );
  });
});
