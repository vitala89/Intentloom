import { describe, expect, it } from "vitest";
import {
  buildChangeImpactDecision,
  classifyChangedPaths,
  classifyRepositoryChange,
} from "../scripts/compatibility-change-impact.mjs";
import {
  inspectRawDiff,
  listChangedPaths,
} from "../scripts/compatibility-change-diff.mjs";
import {
  DEVELOPMENT_COMPATIBILITY_JOBS,
  POLICY_VERSION,
  REQUIRED_COMPATIBILITY_JOBS,
  resolveEventClass,
  validateChangeImpactSchema,
} from "../scripts/compatibility-verification-policy.mjs";

const SAMPLE_HEAD = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SAMPLE_BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const ZERO_SHA = "0".repeat(40);

function decision(overrides: Record<string, unknown> = {}) {
  return buildChangeImpactDecision({
    event: "pull_request",
    baseSha: SAMPLE_BASE,
    headSha: SAMPLE_HEAD,
    runId: "123",
    runAttempt: "1",
    repository: "vitala89/Intentloom",
    paths: ["docs/guides/a.md"],
    ...overrides,
  });
}

describe("CI-O7 shadow event classes", () => {
  it("records docs-only pull requests as development without shrinking enforcement", () => {
    const result = decision();
    expect(result.policyVersion).toBe(POLICY_VERSION);
    expect(result.eventClass).toBe("development");
    expect(result.riskClass).toBe("reduced_candidate");
    expect(result.executionPolicy).toBe("full");
    expect(result.reducedModeActive).toBe(false);
    expect(result.twoCellExecutionActive).toBe(false);
    expect(result.proposedCompatibilityJobs).toEqual([
      ...DEVELOPMENT_COMPATIBILITY_JOBS,
    ]);
    expect(result.enforcedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
    expect(result.expectedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
  });

  it("records every tests/** path as platform-sensitive", () => {
    for (const path of [
      "tests/compatibility-change-impact.test.ts",
      "tests/unit/example.test.ts",
      "tests",
    ]) {
      const classified = classifyChangedPaths([path]);
      expect(classified.riskClass).toBe("full");
      expect(classified.reasons.join("\n")).toMatch(
        /tests\/\*\*|platform-sensitive/i,
      );
      const result = decision({ paths: [path] });
      expect(result.eventClass).toBe("platform_sensitive");
      expect(result.proposedCompatibilityJobs).toEqual([
        ...REQUIRED_COMPATIBILITY_JOBS,
      ]);
    }
  });

  it("fail-closes platform-sensitive, unknown, mixed, and policy paths", () => {
    const cases = [
      [".github/workflows/compatibility.yml"],
      ["scripts/compatibility-verification-policy.mjs"],
      ["packages/core/src/index.ts"],
      ["pnpm-lock.yaml"],
      ["apps/desktop/src/App.tsx"],
      ["docs/README.md", "tests/example.test.ts"],
      ["docs/README.md", "packages/cli/src/index.ts"],
    ];
    for (const paths of cases) {
      const result = decision({ paths });
      expect(result.eventClass).toBe("platform_sensitive");
      expect(result.enforcedCompatibilityJobs).toEqual([
        ...REQUIRED_COMPATIBILITY_JOBS,
      ]);
      expect(result.twoCellExecutionActive).toBe(false);
    }
  });

  it("fail-closes a missing or null base even for docs-only paths", () => {
    expect(decision({ baseSha: undefined }).eventClass).toBe(
      "platform_sensitive",
    );
    expect(decision({ baseSha: ZERO_SHA }).baseReliable).toBe(false);
    expect(decision({ baseSha: ZERO_SHA }).eventClass).toBe(
      "platform_sensitive",
    );
  });

  it("records scheduled, pre-release, and manual-full classes with six proposed jobs", () => {
    expect(
      decision({ event: "schedule", paths: ["docs/a.md"] }).eventClass,
    ).toBe("scheduled");
    expect(
      decision({ event: "pre_release", paths: ["docs/a.md"] })
        .proposedCompatibilityJobs,
    ).toEqual([...REQUIRED_COMPATIBILITY_JOBS]);
    expect(
      decision({ event: "workflow_dispatch", paths: ["docs/a.md"] }).eventClass,
    ).toBe("manual_full");
  });

  it("fail-closes an unknown event to platform-sensitive", () => {
    const result = decision({ event: "issue_comment" });
    expect(result.eventClass).toBe("platform_sensitive");
    expect(result.riskClass).toBe("full");
  });
});

describe("malformed change entries", () => {
  it("rejects empty or malformed change entries instead of treating them as development", () => {
    for (const input of [{}, { paths: [] }, { path: "" }, null, ""]) {
      const classified = classifyChangedPaths([input]);
      expect(classified.riskClass).toBe("full");
    }
    const emptyEntries = decision({
      paths: undefined,
      entries: [{}],
    });
    expect(emptyEntries.eventClass).toBe("platform_sensitive");
    expect(emptyEntries.riskClass).toBe("full");
  });
});

describe("incomplete Compatibility diffs", () => {
  it("rejects truncated raw diff records", () => {
    expect(inspectRawDiff(":100644 100644 abcd abcd M").ok).toBe(false);
    expect(
      inspectRawDiff(":100644 100644 abcd abcd R100\0docs/old.md").ok,
    ).toBe(false);
    expect(inspectRawDiff("not-a-record\0docs/a.md").ok).toBe(false);
  });

  it("fails closed on missing terminal NUL, malformed metadata, and unknown modes or statuses", () => {
    expect(inspectRawDiff(":100644 100644 abcd abcd M\0docs/a.md").ok).toBe(
      false,
    );
    expect(inspectRawDiff(":100644 100644 abcd M\0docs/a.md\0").ok).toBe(false);
    expect(inspectRawDiff(":999999 100644 abcd abcd M\0docs/a.md\0").ok).toBe(
      false,
    );
    expect(inspectRawDiff(":100644 100644 abcd abcd Z\0docs/a.md\0").ok).toBe(
      false,
    );
    expect(
      inspectRawDiff(":100644 100644 abcd abcd R100\0docs/old.md\0").ok,
    ).toBe(false);
  });

  it("fail-closes classification when path discovery returns a truncated diff", () => {
    const listed = listChangedPaths({
      baseSha: SAMPLE_BASE,
      headSha: SAMPLE_HEAD,
      gitExec: (args: string[]) => {
        if (args[0] === "cat-file") return "";
        if (args[0] === "diff") return ":100644 100644 abcd abcd M";
        throw new Error(`unexpected git ${args.join(" ")}`);
      },
    });
    expect(listed.ok).toBe(false);

    const result = classifyRepositoryChange({
      baseSha: SAMPLE_BASE,
      headSha: SAMPLE_HEAD,
      event: "pull_request",
      runId: "1",
      runAttempt: "1",
      repository: "vitala89/Intentloom",
      gitExec: (args: string[]) => {
        if (args[0] === "cat-file") return "";
        if (args[0] === "diff") return ":100644 100644 abcd abcd M";
        throw new Error(`unexpected git ${args.join(" ")}`);
      },
    });
    expect(result.eventClass).toBe("platform_sensitive");
    expect(result.riskClass).toBe("full");
    expect(result.baseReliable).toBe(false);
    expect(result.enforcedCompatibilityJobs).toEqual([
      ...REQUIRED_COMPATIBILITY_JOBS,
    ]);
  });
});

describe("contradictory and legacy change-impact evidence", () => {
  it("rejects development claims that contain tests, unknown paths, or incompatible events", () => {
    const base = decision();
    expect(
      validateChangeImpactSchema({
        ...base,
        changedPaths: ["tests/example.test.ts"],
      }).ok,
    ).toBe(false);
    expect(
      validateChangeImpactSchema({
        ...base,
        changedPaths: ["packages/core/src/index.ts"],
      }).ok,
    ).toBe(false);
    expect(
      validateChangeImpactSchema({
        ...base,
        event: "schedule",
      }).ok,
    ).toBe(false);
    expect(
      validateChangeImpactSchema({
        ...base,
        changedPaths: [],
        reducedPaths: [],
      }).ok,
    ).toBe(false);
  });

  it("fail-closes incompatible CI-O3 legacy evidence", () => {
    const legacy = { ...decision(), policyVersion: "ci-o3-shadow-3" };
    delete (legacy as { eventClass?: string }).eventClass;
    delete (legacy as { proposedCompatibilityJobs?: string[] })
      .proposedCompatibilityJobs;
    delete (legacy as { enforcedCompatibilityJobs?: string[] })
      .enforcedCompatibilityJobs;
    delete (legacy as { twoCellExecutionActive?: boolean })
      .twoCellExecutionActive;
    const result = validateChangeImpactSchema(legacy);
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /policyVersion mismatch|missing required field/i,
    );
  });
});

describe("resolveEventClass", () => {
  it("never selects development without a reliable docs-only class", () => {
    expect(
      resolveEventClass({
        event: "pull_request",
        riskClass: "reduced_candidate",
        baseReliable: false,
        pathListOk: true,
      }),
    ).toBe("platform_sensitive");
    expect(
      resolveEventClass({
        event: "pull_request",
        riskClass: "full",
        baseReliable: true,
        pathListOk: true,
      }),
    ).toBe("platform_sensitive");
  });
});
