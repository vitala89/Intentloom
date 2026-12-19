import { describe, expect, it } from "vitest";
import {
  independentMergeProvenance,
  resolveTestedMergeSha,
} from "../scripts/compatibility-artifact-evidence.mjs";
import { trustedPublication } from "../scripts/compatibility-trusted-binding.mjs";

const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const SAMPLE_MERGE = "dddddddddddddddddddddddddddddddddddddddd";

function boundArtifact(
  kind: "change-impact" | "compatibility-aggregate",
  overrides: Record<string, unknown> = {},
) {
  const attempt = overrides.attempt ?? 1;
  const sha = String(overrides.sha ?? SAMPLE_MERGE);
  return {
    id: kind === "change-impact" ? 11 : 12,
    name: `${kind}-42-${attempt}-${sha}`,
    expired: false,
    expires_at: "2099-01-01T00:00:00Z",
    workflow_run: { id: 42, head_sha: SAMPLE_HEAD },
    ...overrides,
  };
}

function currentArtifacts(overrides: Record<string, unknown> = {}) {
  return [
    boundArtifact("change-impact", overrides),
    boundArtifact("compatibility-aggregate", overrides),
  ];
}

describe("resolveTestedMergeSha", () => {
  it("selects current-attempt artifact metadata without treating names as provenance", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: currentArtifacts(),
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(true);
    expect(resolved.sha).toBe(SAMPLE_MERGE);
  });

  it("rejects artifact names that lack run metadata", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: [
        { name: `change-impact-42-1-${SAMPLE_MERGE}` },
        { name: `compatibility-aggregate-42-1-${SAMPLE_MERGE}` },
      ],
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(resolved.sha).toBe(null);
  });

  it("rejects expired current-attempt artifacts", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: currentArtifacts({ expired: true }),
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(resolved.errors.some((error) => error.includes("expired"))).toBe(
      true,
    );
  });

  it("rejects future-attempt artifacts", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: [
        ...currentArtifacts(),
        boundArtifact("change-impact", { attempt: 2, id: 21 }),
      ],
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(
      resolved.errors.some((error) => error.includes("future-attempt")),
    ).toBe(true);
  });

  it("does not fall back to a prior attempt when current-attempt artifacts are missing", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: currentArtifacts({ attempt: 1 }),
      runId: "42",
      runAttempt: "2",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(resolved.sha).toBe(null);
  });

  it("rejects contradictory merge SHAs across current-attempt artifacts", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: [
        boundArtifact("change-impact"),
        boundArtifact("compatibility-aggregate", {
          sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
        }),
      ],
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(
      resolved.errors.some((error) => error.includes("contradictory")),
    ).toBe(true);
  });

  it("rejects contradictory duplicate artifacts of the same kind", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: [
        ...currentArtifacts(),
        boundArtifact("change-impact", { id: 31 }),
      ],
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(false);
    expect(resolved.errors.some((error) => error.includes("duplicate"))).toBe(
      true,
    );
  });
});

describe("independentMergeProvenance", () => {
  it("never verifies pull-request merge provenance from artifact names", () => {
    const provenance = independentMergeProvenance({
      event: "pull_request",
      headSha: SAMPLE_HEAD,
      candidateSha: SAMPLE_MERGE,
    });
    expect(provenance.verified).toBe(false);
    expect(provenance.diagnosticOnly).toBe(true);
  });

  it("accepts a push commit only when artifact metadata does not contradict it", () => {
    expect(
      independentMergeProvenance({
        event: "push",
        headSha: SAMPLE_HEAD,
        candidateSha: SAMPLE_HEAD,
      }).verified,
    ).toBe(true);
    expect(
      independentMergeProvenance({
        event: "push",
        headSha: SAMPLE_HEAD,
        candidateSha: SAMPLE_MERGE,
      }).verified,
    ).toBe(false);
  });
});

describe("trustedPublication", () => {
  it("never publishes success for diagnostic-only or unverified results", () => {
    expect(
      trustedPublication(
        {
          ok: true,
          verified: true,
          diagnosticOnly: true,
          errors: [],
        },
        { runId: "42", runAttempt: "1" },
      ).state,
    ).toBe("failure");
    expect(
      trustedPublication(
        {
          ok: true,
          verified: false,
          errors: [
            "pull request merge provenance lacks independent authoritative evidence",
          ],
        },
        { runId: "42", runAttempt: "1" },
      ).state,
    ).toBe("failure");
  });
});
