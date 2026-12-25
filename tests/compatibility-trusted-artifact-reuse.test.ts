import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { resolveTestedMergeSha } from "../scripts/compatibility-artifact-evidence.mjs";

const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const SAMPLE_MERGE = "dddddddddddddddddddddddddddddddddddddddd";
const RUN_ID = "42";
const ATTEMPT_START = "2026-12-25T14:51:11Z";
const repoRoot = fileURLToPath(new URL("..", import.meta.url));

function boundArtifact(
  kind: "change-impact" | "compatibility-aggregate",
  overrides: Record<string, unknown> = {},
) {
  const attempt = overrides.attempt ?? 1;
  const sha = String(overrides.sha ?? SAMPLE_MERGE);
  return {
    id: kind === "change-impact" ? 11 : 12,
    name: `${kind}-${RUN_ID}-${attempt}-${sha}`,
    expired: false,
    expires_at: "2099-01-01T00:00:00Z",
    workflow_run: { id: Number(RUN_ID), head_sha: SAMPLE_HEAD },
    ...overrides,
  };
}

function producerJobs({
  changeImpactCompletedAt,
  aggregateCompletedAt,
}: {
  changeImpactCompletedAt: string;
  aggregateCompletedAt: string;
}) {
  return [
    {
      name: "Change impact (shadow)",
      status: "completed",
      conclusion: "success",
      completed_at: changeImpactCompletedAt,
    },
    {
      name: "Compatibility aggregate (shadow)",
      status: "completed",
      conclusion: "success",
      completed_at: aggregateCompletedAt,
    },
  ];
}

function resolve(artifacts: unknown[], extras: Record<string, unknown> = {}) {
  return resolveTestedMergeSha({
    artifacts,
    runId: RUN_ID,
    runAttempt: extras.runAttempt ?? "8",
    headSha: SAMPLE_HEAD,
    now: Date.parse("2026-12-25T15:00:23Z"),
    ...extras,
  });
}

describe("trusted Compatibility artifact reuse", () => {
  it("accepts current-attempt artifacts after a full rerun", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", { attempt: 8, id: 81 }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
        boundArtifact("change-impact", { attempt: 7, id: 71 }),
        boundArtifact("compatibility-aggregate", { attempt: 7, id: 72 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:51:20Z",
          aggregateCompletedAt: "2026-12-25T14:59:50Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(true);
    expect(resolved.sha).toBe(SAMPLE_MERGE);
    expect(resolved.artifacts.map((item) => item.name).sort()).toEqual([
      `change-impact-${RUN_ID}-8-${SAMPLE_MERGE}`,
      `compatibility-aggregate-${RUN_ID}-8-${SAMPLE_MERGE}`,
    ]);
  });

  it("reuses a prior change-impact artifact when that job finished before this attempt", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", { attempt: 7, id: 71 }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
        boundArtifact("compatibility-aggregate", { attempt: 7, id: 72 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:43:15Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(true);
    expect(resolved.sha).toBe(SAMPLE_MERGE);
    expect(resolved.artifacts.map((item) => item.name).sort()).toEqual([
      `change-impact-${RUN_ID}-7-${SAMPLE_MERGE}`,
      `compatibility-aggregate-${RUN_ID}-8-${SAMPLE_MERGE}`,
    ]);
  });

  it("reproduces the hosted attempt-8 binding from run 51797645186", () => {
    const head = "615633f2f832564f462b599042500e91c54e2d30";
    const resolved = resolveTestedMergeSha({
      artifacts: [
        {
          id: 17855292799,
          name: `compatibility-aggregate-51797645186-8-${head}`,
          expired: false,
          expires_at: "2027-03-25T14:51:13Z",
          workflow_run: { id: 51797645186, head_sha: head },
        },
        {
          id: 17855070574,
          name: `change-impact-51797645186-7-${head}`,
          expired: false,
          expires_at: "2027-03-25T14:43:02Z",
          workflow_run: { id: 51797645186, head_sha: head },
        },
        {
          id: 17854683196,
          name: `compatibility-aggregate-51797645186-7-${head}`,
          expired: false,
          expires_at: "2027-03-25T14:43:02Z",
          workflow_run: { id: 51797645186, head_sha: head },
        },
      ],
      runId: "51797645186",
      runAttempt: "8",
      headSha: head,
      now: Date.parse("2026-12-25T15:00:23Z"),
      runStartedAt: "2026-12-25T14:51:11Z",
      jobs: [
        {
          name: "Change impact (shadow)",
          status: "completed",
          conclusion: "success",
          completed_at: "2026-12-25T14:43:15Z",
        },
        {
          name: "Compatibility aggregate (shadow)",
          status: "completed",
          conclusion: "success",
          completed_at: "2026-12-25T14:59:58Z",
        },
      ],
    });
    expect(resolved.ok).toBe(true);
    expect(resolved.sha).toBe(head);
  });

  it("does not reuse a prior artifact without producer job evidence", () => {
    const resolved = resolve([
      boundArtifact("change-impact", { attempt: 7, id: 71 }),
      boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
    ]);
    expect(resolved.ok).toBe(false);
    expect(resolved.sha).toBe(null);
  });

  it("does not reuse a prior artifact when the attempt start is missing", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", { attempt: 7, id: 71 }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:43:15Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
      },
    );
    expect(resolved.ok).toBe(false);
    expect(resolved.sha).toBe(null);
  });

  it("rejects a missing current change-impact artifact when that job ran in this attempt", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", { attempt: 7, id: 71 }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:51:20Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(false);
    expect(resolved.errors.join("\n")).toMatch(/ran in this attempt/i);
  });

  it("rejects reused evidence when the producer job did not succeed", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", { attempt: 7, id: 71 }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: [
          {
            name: "Change impact (shadow)",
            status: "completed",
            conclusion: "failure",
            completed_at: "2026-12-25T14:43:15Z",
          },
          {
            name: "Compatibility aggregate (shadow)",
            status: "completed",
            conclusion: "success",
            completed_at: "2026-12-25T14:59:58Z",
          },
        ],
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(false);
  });

  it("rejects an expired reused change-impact artifact", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", {
          attempt: 7,
          id: 71,
          expired: true,
        }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:43:15Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(false);
    expect(resolved.errors.some((error) => error.includes("expired"))).toBe(
      true,
    );
  });

  it("rejects contradictory merge SHAs across reused and current artifacts", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", {
          attempt: 7,
          id: 71,
          sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:43:15Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(false);
    expect(
      resolved.errors.some((error) => error.includes("contradictory")),
    ).toBe(true);
  });

  it("rejects a reused artifact whose head SHA does not match the run", () => {
    const resolved = resolve(
      [
        boundArtifact("change-impact", {
          attempt: 7,
          id: 71,
          workflow_run: {
            id: Number(RUN_ID),
            head_sha: "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
          },
        }),
        boundArtifact("compatibility-aggregate", { attempt: 8, id: 82 }),
      ],
      {
        jobs: producerJobs({
          changeImpactCompletedAt: "2026-12-25T14:43:15Z",
          aggregateCompletedAt: "2026-12-25T14:59:58Z",
        }),
        runStartedAt: ATTEMPT_START,
      },
    );
    expect(resolved.ok).toBe(false);
    expect(resolved.errors.some((error) => error.includes("head SHA"))).toBe(
      true,
    );
  });

  it("binds trusted artifact resolution to latest jobs and the attempt start", () => {
    const source = readFileSync(
      `${repoRoot}/scripts/compatibility-trusted-run.mjs`,
      "utf8",
    );
    expect(source).toContain("jobs: evidence.jobsPage.jobs,\n    runId:");
    expect(source).toContain("runStartedAt: workflowRun.run_started_at");
    expect(source).toContain("jobs,\n    runStartedAt,");
  });
});
