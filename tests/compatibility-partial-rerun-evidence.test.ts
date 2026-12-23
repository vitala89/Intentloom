import { describe, expect, it } from "vitest";
import { evaluateAggregateGate } from "../scripts/compatibility-aggregate-gate.mjs";
import { selectChangeImpactArtifact } from "../scripts/compatibility-change-impact-artifact.mjs";
import { buildChangeImpactDecision } from "../scripts/compatibility-change-impact.mjs";
import { REQUIRED_COMPATIBILITY_JOBS } from "../scripts/compatibility-verification-policy.mjs";

const HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SHA = "dddddddddddddddddddddddddddddddddddddddd";
const REPO = "vitala89/Intentloom";
const RUN_ID = "42";

function jobs(
  runAttempt: number,
  changeImpactCompletedAt: string,
  macosNode24: "success" | "cancelled" = "success",
) {
  return [
    {
      name: "Change impact (shadow)",
      status: "completed",
      conclusion: "success",
      run_attempt: runAttempt,
      head_sha: HEAD,
      run_id: 42,
      completed_at: changeImpactCompletedAt,
    },
    ...REQUIRED_COMPATIBILITY_JOBS.map((name) => ({
      name,
      status: "completed",
      conclusion: name === "macos-latest / Node 24" ? macosNode24 : "success",
      run_attempt: runAttempt,
      head_sha: HEAD,
      run_id: 42,
    })),
  ];
}

function impact(runAttempt: string) {
  return buildChangeImpactDecision({
    event: "pull_request",
    baseSha: BASE,
    headSha: HEAD,
    runId: RUN_ID,
    runAttempt,
    repository: REPO,
    paths: ["docs/guides/a.md"],
  });
}

describe("partial rerun change-impact evidence", () => {
  it("reuses the prior artifact only when Change impact finished before this attempt", () => {
    const selected = selectChangeImpactArtifact({
      artifacts: [
        {
          name: `change-impact-${RUN_ID}-3-${SHA}`,
          expired: false,
        },
      ],
      jobs: jobs(4, "2026-12-23T16:42:44Z"),
      runStartedAt: "2026-12-23T17:26:41Z",
      runId: RUN_ID,
      runAttempt: "4",
      sha: SHA,
    });
    expect(selected).toEqual({
      name: `change-impact-${RUN_ID}-3-${SHA}`,
      attempt: 3,
    });
  });

  it("rejects a missing current artifact when Change impact ran in this attempt", () => {
    expect(() =>
      selectChangeImpactArtifact({
        artifacts: [
          {
            name: `change-impact-${RUN_ID}-3-${SHA}`,
            expired: false,
          },
        ],
        jobs: jobs(4, "2026-12-23T17:26:50Z"),
        runStartedAt: "2026-12-23T17:26:41Z",
        runId: RUN_ID,
        runAttempt: "4",
        sha: SHA,
      }),
    ).toThrow(/ran in this attempt/i);
  });

  it("accepts reused evidence when every required job succeeded", () => {
    const result = evaluateAggregateGate({
      jobs: jobs(4, "2026-12-23T16:42:44Z"),
      headSha: HEAD,
      runId: RUN_ID,
      runAttempt: "4",
      attemptStartedAt: "2026-12-23T17:26:41Z",
      repository: REPO,
      changeImpact: impact("3"),
    });
    expect(result.errors).toEqual([]);
    expect(result.ok).toBe(true);
  });

  it("accepts reused evidence and still rejects a cancelled macOS job", () => {
    const result = evaluateAggregateGate({
      jobs: jobs(4, "2026-12-23T16:42:44Z", "cancelled"),
      headSha: HEAD,
      runId: RUN_ID,
      runAttempt: "4",
      attemptStartedAt: "2026-12-23T17:26:41Z",
      repository: REPO,
      changeImpact: impact("3"),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(
      /macos-latest \/ Node 24 \(conclusion=cancelled\)/,
    );
    expect(result.errors.join("\n")).not.toMatch(/runAttempt/i);
  });

  it("rejects prior evidence when Change impact ran during the current attempt", () => {
    const result = evaluateAggregateGate({
      jobs: jobs(4, "2026-12-23T17:26:50Z"),
      headSha: HEAD,
      runId: RUN_ID,
      runAttempt: "4",
      attemptStartedAt: "2026-12-23T17:26:41Z",
      repository: REPO,
      changeImpact: impact("3"),
    });
    expect(result.ok).toBe(false);
    expect(result.errors.join("\n")).toMatch(/stale/i);
  });
});
