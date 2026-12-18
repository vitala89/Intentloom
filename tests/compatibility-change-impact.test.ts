import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  buildChangeImpactDecision,
  classifyChangedPaths,
  classifyRepositoryChange,
  listChangedPaths,
  parseNameStatusNullSeparated,
} from "../scripts/compatibility-change-impact.mjs";
import {
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  isReducedCandidatePath,
} from "../scripts/compatibility-verification-policy.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const scriptPath = join(repoRoot, "scripts", "compatibility-change-impact.mjs");
const ZERO_SHA = "0".repeat(40);
const SAMPLE_HEAD = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SAMPLE_BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";

function initRepo(): string {
  const dir = mkdtempSync(join(tmpdir(), "intentloom-change-impact-"));
  execFileSync("git", ["init"], { cwd: dir, stdio: "ignore" });
  execFileSync(
    "git",
    ["config", "user.email", "synthetic.author@example.test"],
    { cwd: dir },
  );
  execFileSync("git", ["config", "user.name", "Synthetic Author"], {
    cwd: dir,
  });
  return dir;
}

function commitAll(dir: string, message: string): string {
  execFileSync("git", ["add", "-A"], { cwd: dir, stdio: "ignore" });
  execFileSync("git", ["commit", "-m", message], {
    cwd: dir,
    stdio: "ignore",
  });
  return execFileSync("git", ["rev-parse", "HEAD"], {
    cwd: dir,
    encoding: "utf8",
  }).trim();
}

describe("compatibility verification policy paths", () => {
  it("allows only reviewed docs text assets as reduced candidates", () => {
    expect(isReducedCandidatePath("docs/README.md")).toBe(true);
    expect(isReducedCandidatePath("docs/governance/x.md")).toBe(true);
    expect(isReducedCandidatePath("README.md")).toBe(false);
    expect(isReducedCandidatePath("packages/core/src/index.ts")).toBe(false);
    expect(isReducedCandidatePath(".github/workflows/compatibility.yml")).toBe(
      false,
    );
    expect(
      isReducedCandidatePath("scripts/compatibility-change-impact.mjs"),
    ).toBe(false);
    expect(isReducedCandidatePath("../docs/escape.md")).toBe(false);
    expect(isReducedCandidatePath("docs/../../etc/passwd")).toBe(false);
  });

  it("requires full verification for governance exceptions, build config, executables, and unknown paths", () => {
    expect(
      isReducedCandidatePath("docs/governance/quality-exceptions.json"),
    ).toBe(false);
    expect(
      isReducedCandidatePath("docs/governance/dependency-exceptions.json"),
    ).toBe(false);
    expect(
      isReducedCandidatePath("docs/governance/file-name-exceptions.json"),
    ).toBe(false);
    expect(isReducedCandidatePath("docs/.vitepress/config.mts")).toBe(false);
    expect(
      isReducedCandidatePath(
        "docs/designs/protocol-stabilization/extraction-graph-simulation.mjs",
      ),
    ).toBe(false);
    expect(isReducedCandidatePath("docs/unknown-extension.bin")).toBe(false);
    expect(isReducedCandidatePath("docs/no-extension")).toBe(false);
  });
});

describe("classifyChangedPaths", () => {
  it("classifies docs-only changes as reduced candidates", () => {
    const result = classifyChangedPaths([
      "docs/guides/a.md",
      "docs/designs/ci-cd-optimization/SYSTEM_DESIGN.md",
    ]);
    expect(result.riskClass).toBe("reduced_candidate");
    expect(result.fullPaths).toEqual([]);
  });

  it("defaults unknown and sensitive paths to full", () => {
    const result = classifyChangedPaths(["packages/protocol/src/index.ts"]);
    expect(result.riskClass).toBe("full");
  });

  it("defaults mixed docs and code changes to full", () => {
    const result = classifyChangedPaths([
      "docs/README.md",
      "packages/core/src/index.ts",
    ]);
    expect(result.riskClass).toBe("full");
    expect(result.reasons[0]).toMatch(/mixed/i);
  });

  it("defaults empty path lists to full", () => {
    expect(classifyChangedPaths([]).riskClass).toBe("full");
  });

  it("defaults policy and workflow paths to full", () => {
    expect(
      classifyChangedPaths([".github/workflows/compatibility.yml"]).riskClass,
    ).toBe("full");
    expect(
      classifyChangedPaths(["scripts/compatibility-verification-policy.mjs"])
        .riskClass,
    ).toBe("full");
  });

  it("defaults governance exception and docs executable changes to full", () => {
    expect(
      classifyChangedPaths(["docs/governance/quality-exceptions.json"])
        .riskClass,
    ).toBe("full");
    expect(
      classifyChangedPaths([
        "docs/designs/protocol-stabilization/extraction-graph-simulation.mjs",
      ]).riskClass,
    ).toBe("full");
  });
});

describe("parseNameStatusNullSeparated", () => {
  it("captures renames and deletions", () => {
    const output = [
      "M",
      "docs/a.md",
      "R100",
      "docs/old.md",
      "docs/new.md",
      "D",
      "docs/gone.md",
      "",
    ].join("\0");
    expect(parseNameStatusNullSeparated(output)).toEqual([
      "docs/a.md",
      "docs/old.md",
      "docs/new.md",
      "docs/gone.md",
    ]);
  });
});

describe("buildChangeImpactDecision", () => {
  it("binds evidence fields and keeps full execution in shadow mode", () => {
    const decision = buildChangeImpactDecision({
      event: "pull_request",
      baseSha: SAMPLE_BASE,
      headSha: SAMPLE_HEAD,
      runId: "123",
      runAttempt: "1",
      repository: "vitala89/Intentloom",
      paths: ["docs/a.md"],
    });
    expect(decision.policyVersion).toBe(POLICY_VERSION);
    expect(decision.riskClass).toBe("reduced_candidate");
    expect(decision.executionPolicy).toBe("full");
    expect(decision.reducedModeActive).toBe(false);
    expect(decision.expectedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
    expect(decision.runId).toBe("123");
    expect(decision.runAttempt).toBe("1");
    expect(decision.repository).toBe("vitala89/Intentloom");
    expect(decision.headSha).toBe(SAMPLE_HEAD);
  });

  it("defaults to full when the base SHA is missing", () => {
    const decision = buildChangeImpactDecision({
      headSha: SAMPLE_HEAD,
      runId: "1",
      repository: "vitala89/Intentloom",
      paths: ["docs/a.md"],
    });
    expect(decision.riskClass).toBe("full");
    expect(decision.baseReliable).toBe(false);
  });

  it("defaults to full for a null base SHA", () => {
    const decision = buildChangeImpactDecision({
      baseSha: ZERO_SHA,
      headSha: SAMPLE_HEAD,
      runId: "1",
      repository: "vitala89/Intentloom",
      paths: ["docs/a.md"],
    });
    expect(decision.riskClass).toBe("full");
    expect(decision.baseReliable).toBe(false);
  });
});

describe("classifyRepositoryChange with git", () => {
  it("classifies docs-only commits as reduced candidates", () => {
    const dir = initRepo();
    try {
      mkdirSync(join(dir, "docs"), { recursive: true });
      writeFileSync(join(dir, "docs", "one.md"), "one\n", "utf8");
      const base = commitAll(dir, "chore(init): seed docs");
      writeFileSync(join(dir, "docs", "one.md"), "one\ntwo\n", "utf8");
      const head = commitAll(dir, "docs: update guide");
      const decision = classifyRepositoryChange({
        baseSha: base,
        headSha: head,
        cwd: dir,
        event: "push",
        runId: "9",
        runAttempt: "1",
        repository: "vitala89/Intentloom",
      });
      expect(decision.riskClass).toBe("reduced_candidate");
      expect(decision.changedPaths).toEqual(["docs/one.md"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("classifies renames out of docs as full", () => {
    const dir = initRepo();
    try {
      mkdirSync(join(dir, "docs"), { recursive: true });
      mkdirSync(join(dir, "packages"), { recursive: true });
      writeFileSync(join(dir, "docs", "move-me.md"), "x\n", "utf8");
      const base = commitAll(dir, "chore(init): seed");
      execFileSync("git", ["mv", "docs/move-me.md", "packages/move-me.md"], {
        cwd: dir,
        stdio: "ignore",
      });
      const head = commitAll(dir, "chore: move file into packages");
      const listed = listChangedPaths({
        baseSha: base,
        headSha: head,
        cwd: dir,
      });
      expect(listed.ok).toBe(true);
      expect(listed.paths).toEqual(
        expect.arrayContaining(["docs/move-me.md", "packages/move-me.md"]),
      );
      const decision = classifyRepositoryChange({
        baseSha: base,
        headSha: head,
        cwd: dir,
        event: "pull_request",
        runId: "1",
        repository: "vitala89/Intentloom",
      });
      expect(decision.riskClass).toBe("full");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("classifies deletions of sensitive paths as full", () => {
    const dir = initRepo();
    try {
      mkdirSync(join(dir, "packages", "core"), { recursive: true });
      writeFileSync(
        join(dir, "packages", "core", "x.ts"),
        "export {}\n",
        "utf8",
      );
      const base = commitAll(dir, "chore(init): seed package file");
      execFileSync("git", ["rm", "packages/core/x.ts"], {
        cwd: dir,
        stdio: "ignore",
      });
      const head = commitAll(dir, "chore: delete package file");
      const decision = classifyRepositoryChange({
        baseSha: base,
        headSha: head,
        cwd: dir,
        runId: "1",
        repository: "vitala89/Intentloom",
      });
      expect(decision.riskClass).toBe("full");
      expect(decision.changedPaths).toEqual(["packages/core/x.ts"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("defaults to full when the base commit is absent", () => {
    const dir = initRepo();
    try {
      writeFileSync(join(dir, "README.md"), "x\n", "utf8");
      const head = commitAll(dir, "chore(init): seed");
      const decision = classifyRepositoryChange({
        baseSha: SAMPLE_BASE,
        headSha: head,
        cwd: dir,
        runId: "1",
        repository: "vitala89/Intentloom",
      });
      expect(decision.riskClass).toBe("full");
      expect(decision.baseReliable).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("compatibility-change-impact.mjs CLI", () => {
  it("rejects non-hexadecimal SHAs without shell evaluation", () => {
    let status: number | null = 0;
    let stderr = "";
    try {
      execFileSync(
        process.execPath,
        [
          scriptPath,
          "--base",
          "not-a-sha; rm -rf /",
          "--head",
          SAMPLE_HEAD,
          "--run-id",
          "1",
          "--repository",
          "vitala89/Intentloom",
        ],
        { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
      );
    } catch (error) {
      const err = error as { status?: number; stderr?: string };
      status = err.status ?? null;
      stderr = String(err.stderr ?? "");
    }
    expect(status).toBe(1);
    expect(stderr).toMatch(/40-character hexadecimal/i);
  });
});
