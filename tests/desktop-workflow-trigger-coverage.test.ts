import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  DEPENDENCY_REVIEW_WORKFLOW,
  DESKTOP_RUST_WORKFLOW,
  DESKTOP_SEA_WORKFLOW,
  EXISTING_DEPENDENCY_REVIEW_PATHS,
  EXISTING_RUST_PATHS,
  EXISTING_SEA_PATHS,
  nativeWorkflowStarts,
  readEventPaths,
  readWorkflowDocument,
} from "../scripts/desktop-ci-trigger-coverage.mjs";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

type NativeExpectation = {
  sea: boolean;
  rust: boolean;
  dependencyReview: boolean;
};

type CoverageFixture = {
  name: string;
  paths: string[];
  native: NativeExpectation;
  unprovenSkip?: boolean;
};

const seaDoc = readWorkflowDocument(repoRoot, DESKTOP_SEA_WORKFLOW);
const rustDoc = readWorkflowDocument(repoRoot, DESKTOP_RUST_WORKFLOW);
const reviewDoc = readWorkflowDocument(repoRoot, DEPENDENCY_REVIEW_WORKFLOW);
const seaPaths = readEventPaths(seaDoc, "pull_request") ?? [];
const rustPrPaths = readEventPaths(rustDoc, "pull_request") ?? [];
const rustPushPaths = readEventPaths(rustDoc, "push") ?? [];
const reviewPaths = readEventPaths(reviewDoc, "pull_request") ?? [];

function nativeStarts(paths: string[]): NativeExpectation {
  return {
    sea: nativeWorkflowStarts(paths, seaPaths),
    rust: nativeWorkflowStarts(paths, rustPrPaths),
    dependencyReview: nativeWorkflowStarts(paths, reviewPaths),
  };
}

const coverageFixtures: CoverageFixture[] = [
  {
    name: "protocol-only",
    paths: ["packages/protocol/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "application-only",
    paths: ["packages/application/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "daemon-only",
    paths: ["packages/daemon/src/bin.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "desktop-ui-only",
    paths: ["apps/desktop/src/app/App.tsx"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "rust-only",
    paths: ["apps/desktop/src-tauri/src/lib.rs"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "catalog-only",
    paths: ["catalog/skills/aif-verify/SKILL.md"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "core-only",
    paths: ["packages/core/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "adapters-only",
    paths: ["packages/adapters/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "validator-only",
    paths: ["packages/validator/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "evidence-analysis-only",
    paths: ["packages/evidence-analysis/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "evidence-checker-only",
    paths: ["packages/evidence-checker/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "evidence-git-only",
    paths: ["packages/evidence-git/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "cli-only",
    paths: ["packages/cli/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "mcp-only",
    paths: ["packages/mcp-server/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "evidence-provider-only",
    paths: ["packages/evidence-provider/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "specialized-engineering-pack",
    paths: ["catalog/packs/specialized-engineering/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "lockfile-only",
    paths: ["pnpm-lock.yaml"],
    native: { sea: true, rust: true, dependencyReview: true },
  },
  {
    name: "nested-package-manifest-only",
    paths: ["packages/core/package.json"],
    native: { sea: true, rust: true, dependencyReview: true },
  },
  {
    name: "workspace-file-only",
    paths: ["pnpm-workspace.yaml"],
    native: { sea: true, rust: true, dependencyReview: true },
  },
  {
    name: "cargo-toml-only",
    paths: ["apps/desktop/src-tauri/Cargo.toml"],
    native: { sea: true, rust: true, dependencyReview: true },
  },
  {
    name: "cargo-lock-only",
    paths: ["apps/desktop/src-tauri/Cargo.lock"],
    native: { sea: true, rust: true, dependencyReview: true },
  },
  {
    name: "desktop-script",
    paths: ["scripts/desktop/package-desktop.mjs"],
    native: { sea: true, rust: false, dependencyReview: false },
  },
  {
    name: "build-daemon-script",
    paths: ["scripts/build-daemon.mjs"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "sync-version-script",
    paths: ["scripts/sync-version.mjs"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "workspace-aliases-script",
    paths: ["scripts/workspace-source-aliases.mjs"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "build-cli-script",
    paths: ["scripts/build-cli.mjs"],
    native: { sea: true, rust: false, dependencyReview: false },
  },
  {
    name: "build-mcp-script",
    paths: ["scripts/build-mcp.mjs"],
    native: { sea: true, rust: false, dependencyReview: false },
  },
  {
    name: "root-tsconfig",
    paths: ["tsconfig.json"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "base-tsconfig",
    paths: ["tsconfig.base.json"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "package-tsconfig",
    paths: ["packages/core/tsconfig.json"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "docs-only",
    paths: ["docs/guides/example.md"],
    native: { sea: false, rust: false, dependencyReview: false },
    unprovenSkip: true,
  },
  {
    name: "tests-only",
    paths: ["tests/desktop-workflow-trigger-coverage.test.ts"],
    native: { sea: false, rust: false, dependencyReview: false },
    unprovenSkip: true,
  },
  {
    name: "mixed-docs-plus-protocol",
    paths: ["docs/guides/example.md", "packages/protocol/src/index.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "rename-out-of-allowlist",
    paths: ["packages/protocol/src/old.ts", "docs/protocol-old.ts"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "deletion",
    paths: ["catalog/skills/aif-verify/SKILL.md"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "unknown-extension",
    paths: ["packages/core/src/unexpected.xyz"],
    native: { sea: true, rust: true, dependencyReview: false },
  },
  {
    name: "unknown-unmatched-path",
    paths: ["unclassified/mystery.bin"],
    native: { sea: false, rust: false, dependencyReview: false },
    unprovenSkip: true,
  },
  {
    name: "missing-base-empty-file-list",
    paths: [],
    native: { sea: false, rust: false, dependencyReview: false },
    unprovenSkip: true,
  },
  {
    name: "sea-workflow-edit",
    paths: [DESKTOP_SEA_WORKFLOW],
    native: { sea: true, rust: false, dependencyReview: false },
  },
  {
    name: "rust-workflow-edit",
    paths: [DESKTOP_RUST_WORKFLOW],
    native: { sea: false, rust: true, dependencyReview: false },
  },
  {
    name: "dependency-review-workflow-edit",
    paths: [DEPENDENCY_REVIEW_WORKFLOW],
    native: { sea: false, rust: false, dependencyReview: true },
  },
];

describe("desktop workflow trigger coverage", () => {
  it("keeps every previously covered path filter", () => {
    for (const path of EXISTING_SEA_PATHS) {
      expect(seaPaths).toContain(path);
    }
    for (const path of EXISTING_RUST_PATHS) {
      expect(rustPrPaths).toContain(path);
      expect(rustPushPaths).toContain(path);
    }
    for (const path of EXISTING_DEPENDENCY_REVIEW_PATHS) {
      expect(reviewPaths).toContain(path);
    }
  });

  it("does not add a Desktop SEA main-push trigger", () => {
    expect(seaDoc.on.push).toBeUndefined();
    expect(seaDoc.on.workflow_dispatch).toBeNull();
  });

  it("keeps Dependency Review on pull requests only", () => {
    expect(reviewDoc.on.push).toBeUndefined();
    expect(Object.keys(reviewDoc.on)).toEqual(["pull_request"]);
  });

  it("keeps Desktop Rust pull-request and main-push path lists aligned", () => {
    expect(rustPushPaths).toEqual(rustPrPaths);
    expect(rustDoc.on.push.branches).toEqual(["main"]);
  });

  it.each(coverageFixtures)(
    "starts the applicable workflows for $name",
    (fixture) => {
      expect(nativeStarts(fixture.paths)).toEqual(fixture.native);
    },
  );

  it("records native skips as unproven, not as hosted workflow evidence", () => {
    for (const fixture of coverageFixtures.filter(
      (item) => item.unprovenSkip,
    )) {
      const started = nativeStarts(fixture.paths);
      expect(started).toEqual({
        sea: false,
        rust: false,
        dependencyReview: false,
      });
    }
  });
});

describe("preserved Desktop CI jobs and security thresholds", () => {
  const sea = readFileSync(`${repoRoot}/${DESKTOP_SEA_WORKFLOW}`, "utf8");
  const rust = readFileSync(`${repoRoot}/${DESKTOP_RUST_WORKFLOW}`, "utf8");
  const review = readFileSync(
    `${repoRoot}/${DEPENDENCY_REVIEW_WORKFLOW}`,
    "utf8",
  );

  it("keeps three SEA platforms and the existing smoke and integrity assertions", () => {
    expect(sea).toContain("os: ubuntu-latest");
    expect(sea).toContain("os: macos-latest");
    expect(sea).toContain("os: windows-latest");
    expect(sea).toContain("postject@1.0.0-alpha.6");
    expect(sea).toContain(
      "sha512-b9Eb8h2eVqNE8edvKdwqkrY6O7kAwmI8kcnBv1NScolYJbo59XUF0noFq+lxbC1yN20bmC0WBEbDC5H/7ASb0A==",
    );
    expect(sea).toContain('test "$PROTOCOL" = "1"');
    expect(sea).toContain('test "$GRACEFUL" = "true"');
    expect(sea).toContain('test "$REMOVED"  = "true"');
    expect(sea).toContain("Linux .deb bundle verified");
    expect(sea).toContain("macOS .app sidecar probe verified");
    expect(sea).toContain(
      "actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1",
    );
  });

  it("keeps Desktop Rust fmt, Clippy, and cargo test", () => {
    expect(rust).toContain("cargo fmt --check");
    expect(rust).toContain("cargo clippy --all-targets -- -D warnings");
    expect(rust).toContain("cargo test");
    expect(rust).toContain("pnpm exec tsc -b && node scripts/build-daemon.mjs");
  });

  it("keeps Dependency Review high-severity failure and the documented GHSA allow", () => {
    expect(review).toContain("fail-on-severity: high");
    expect(review).toContain("allow-ghsas: GHSA-fx2h-pf6j-xcff");
    expect(review).toContain(
      "actions/dependency-review-action@a1d282b36b6f3519aa1f3fc636f609c47dddb294",
    );
  });
});
