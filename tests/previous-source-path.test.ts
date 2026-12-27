import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { afterEach, describe, expect, it } from "vitest";
import {
  parseRenameStatus,
  previousSourcePath,
  renamedPreviousPaths,
} from "../scripts/previous-source-path.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));
const validateStagedScript = join(repoRoot, "scripts", "validate-staged.mjs");
const validateDiffScript = join(repoRoot, "scripts", "validate-diff.mjs");
const oversizedSource = "export const line = 1;\n".repeat(410);
const grownSource = `${oversizedSource}export const grown = true;\n`;
const productionOld = "packages/example/src/old.mjs";
const productionNew = "packages/example/src/new.mjs";
const productionCopy = "packages/example/src/copy.mjs";
const testsSource = "tests/oversized.mjs";
const productionFromTests = "packages/example/src/oversized.mjs";

const temporaryRoots: string[] = [];

afterEach(() => {
  while (temporaryRoots.length > 0) {
    const root = temporaryRoots.pop();
    if (root) rmSync(root, { recursive: true, force: true });
  }
});

function git(root: string, args: string[]): string {
  return execFileSync("git", args, { cwd: root, encoding: "utf8" });
}

function writeRepoFile(root: string, relativePath: string, contents: string) {
  const absolutePath = join(root, relativePath);
  mkdirSync(join(absolutePath, ".."), { recursive: true });
  writeFileSync(absolutePath, contents, "utf8");
}

function createRepository(): string {
  const root = mkdtempSync(join(tmpdir(), "intentloom-previous-source-"));
  temporaryRoots.push(root);
  git(root, ["init", "-b", "main"]);
  git(root, ["config", "user.email", "synthetic.author@example.test"]);
  git(root, ["config", "user.name", "Synthetic Author"]);
  git(root, ["config", "commit.gpgsign", "false"]);
  git(root, ["config", "core.fsmonitor", "false"]);
  return root;
}

function commitAll(root: string, message: string) {
  git(root, ["add", "-A"]);
  git(root, ["commit", "-m", message]);
}

function runValidator(
  root: string,
  script: string,
  args: string[] = [],
): { status: number | null; stderr: string } {
  const result = spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: "utf8",
  });
  return { status: result.status, stderr: result.stderr };
}

function expectBothGates(
  root: string,
  expected: { status: number; stderrIncludes: string },
) {
  const staged = runValidator(root, validateStagedScript);
  expect(staged.status).toBe(expected.status);
  expect(staged.stderr).toContain(expected.stderrIncludes);

  const base = git(root, ["rev-parse", "HEAD"]).trim();
  commitAll(root, "chore(test): record quality-gate fixture");
  const head = git(root, ["rev-parse", "HEAD"]).trim();
  const diff = runValidator(root, validateDiffScript, [
    "--base",
    base,
    "--head",
    head,
  ]);
  expect(diff.status).toBe(expected.status);
  expect(diff.stderr).toContain(expected.stderrIncludes);
}

describe("previous source path for renamed files", () => {
  it("maps a rename destination to its previous path", () => {
    const previous = parseRenameStatus(
      "R099\0packages/protocol/src/foundation-daemon-rpc.ts\0packages/protocol/src/foundation/foundation-daemon-rpc.ts\0",
    );
    expect(
      previousSourcePath(
        "packages/protocol/src/foundation/foundation-daemon-rpc.ts",
        previous,
      ),
    ).toBe("packages/protocol/src/foundation-daemon-rpc.ts");
  });

  it("keeps an unmodified path when the file was not renamed", () => {
    const previous = parseRenameStatus("M\0packages/protocol/src/index.ts\0");
    expect(previousSourcePath("packages/protocol/src/index.ts", previous)).toBe(
      "packages/protocol/src/index.ts",
    );
  });

  it("does not inherit a baseline from a copied file", () => {
    const previous = parseRenameStatus(
      `C100\0${productionOld}\0${productionCopy}\0`,
    );
    expect(previousSourcePath(productionCopy, previous)).toBe(productionCopy);
  });

  it("does not inherit a baseline from a non-production source", () => {
    const previous = parseRenameStatus(
      `R100\0${testsSource}\0${productionFromTests}\0`,
    );
    expect(previousSourcePath(productionFromTests, previous)).toBe(
      productionFromTests,
    );
  });
});

describe("quality gates for production rename inheritance", () => {
  it("allows an unchanged oversized production rename", () => {
    const root = createRepository();
    writeRepoFile(root, productionOld, oversizedSource);
    commitAll(root, "chore(test): seed oversized production file");
    git(root, ["mv", productionOld, productionNew]);
    git(root, ["add", "-A"]);

    expect(
      previousSourcePath(
        productionNew,
        renamedPreviousPaths(["--cached"], root),
      ),
    ).toBe(productionOld);
    expectBothGates(root, { status: 0, stderrIncludes: "" });
  }, 30_000);

  it("rejects growth of a renamed oversized production file", () => {
    const root = createRepository();
    writeRepoFile(root, productionOld, oversizedSource);
    commitAll(root, "chore(test): seed oversized production file");
    git(root, ["mv", productionOld, productionNew]);
    writeRepoFile(root, productionNew, grownSource);
    git(root, ["add", "-A"]);

    expect(
      previousSourcePath(
        productionNew,
        renamedPreviousPaths(["--cached"], root),
      ),
    ).toBe(productionOld);
    expectBothGates(root, {
      status: 1,
      stderrIncludes: "existing oversized file grew effective code lines",
    });
  }, 30_000);

  it("treats a non-production-to-production move as a new file", () => {
    const root = createRepository();
    writeRepoFile(root, testsSource, oversizedSource);
    commitAll(root, "chore(test): seed oversized non-production file");
    mkdirSync(join(root, "packages/example/src"), { recursive: true });
    git(root, ["mv", testsSource, productionFromTests]);
    git(root, ["add", "-A"]);

    expect(
      previousSourcePath(
        productionFromTests,
        renamedPreviousPaths(["--cached"], root),
      ),
    ).toBe(productionFromTests);
    expectBothGates(root, {
      status: 1,
      stderrIncludes: "new production file exceeds effective code budget",
    });
  }, 30_000);

  it("treats a copied oversized production file as a new file", () => {
    const root = createRepository();
    writeRepoFile(root, productionOld, oversizedSource);
    commitAll(root, "chore(test): seed oversized production file");
    mkdirSync(join(root, "packages/example/src"), { recursive: true });
    git(root, ["config", "diff.renames", "copies"]);
    writeRepoFile(
      root,
      productionOld,
      `${oversizedSource}// copied baseline\n`,
    );
    copyFileSync(join(root, productionOld), join(root, productionCopy));
    writeRepoFile(root, productionCopy, oversizedSource);
    git(root, ["add", "-A"]);

    expect(
      previousSourcePath(
        productionCopy,
        renamedPreviousPaths(["--cached"], root),
      ),
    ).toBe(productionCopy);
    expectBothGates(root, {
      status: 1,
      stderrIncludes: "new production file exceeds effective code budget",
    });
  }, 30_000);
});
