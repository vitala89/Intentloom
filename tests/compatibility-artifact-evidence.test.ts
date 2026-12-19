import { crc32, deflateRawSync } from "node:zlib";
import { describe, expect, it } from "vitest";
import { REQUIRED_COMPATIBILITY_JOBS } from "../scripts/compatibility-verification-policy.mjs";
import {
  artifactZipDigest,
  corroborateDownloadedEvidence,
  establishTestedMergeProvenance,
  loadCorroboratedArtifacts,
  readNamedJsonFromArtifactZip,
} from "../scripts/compatibility-artifact-evidence.mjs";
import {
  resolveTestedMergeSha,
  trustedPublication,
} from "../scripts/compatibility-trusted-binding.mjs";

const SAMPLE_HEAD = "cccccccccccccccccccccccccccccccccccccccc";
const SAMPLE_BASE = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const SAMPLE_MERGE = "dddddddddddddddddddddddddddddddddddddddd";
const SAMPLE_REPO = "vitala89/Intentloom";

function u16(value: number) {
  const buffer = Buffer.alloc(2);
  buffer.writeUInt16LE(value);
  return buffer;
}

function u32(value: number) {
  const buffer = Buffer.alloc(4);
  buffer.writeUInt32LE(value >>> 0);
  return buffer;
}

function buildDataDescriptorZip(files: Record<string, string>) {
  const locals: Buffer[] = [];
  const centrals: Buffer[] = [];
  let offset = 0;
  for (const [name, content] of Object.entries(files)) {
    const nameBuf = Buffer.from(name);
    const raw = Buffer.from(content);
    const compressed = deflateRawSync(raw);
    const crc = crc32(raw);
    const local = Buffer.concat([
      u32(0x04034b50),
      u16(20),
      u16(8),
      u16(8),
      u16(0),
      u16(0),
      u32(0),
      u32(0),
      u32(0),
      u16(nameBuf.length),
      u16(0),
      nameBuf,
      compressed,
      u32(0x08074b50),
      u32(crc),
      u32(compressed.length),
      u32(raw.length),
    ]);
    centrals.push(
      Buffer.concat([
        u32(0x02014b50),
        u16(20),
        u16(20),
        u16(8),
        u16(8),
        u16(0),
        u16(0),
        u32(crc),
        u32(compressed.length),
        u32(raw.length),
        u16(nameBuf.length),
        u16(0),
        u16(0),
        u16(0),
        u16(0),
        u32(0),
        u32(offset),
        nameBuf,
      ]),
    );
    locals.push(local);
    offset += local.length;
  }
  const central = Buffer.concat(centrals);
  const eocd = Buffer.concat([
    u32(0x06054b50),
    u16(0),
    u16(0),
    u16(centrals.length),
    u16(centrals.length),
    u32(central.length),
    u32(offset),
    u16(0),
  ]);
  return Buffer.concat([...locals, central, eocd]);
}

function changeImpact(overrides: Record<string, unknown> = {}) {
  return {
    policyVersion: "ci-o3-shadow-3",
    mode: "shadow",
    event: "pull_request",
    baseSha: SAMPLE_BASE,
    headSha: SAMPLE_HEAD,
    baseReliable: true,
    riskClass: "full",
    reasons: ["classification completed"],
    changedPaths: ["README.md"],
    reducedPaths: [],
    fullPaths: ["README.md"],
    expectedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    executionPolicy: "full",
    reducedModeActive: false,
    runId: "42",
    runAttempt: 1,
    repository: SAMPLE_REPO,
    ...overrides,
  };
}

function aggregate(overrides: Record<string, unknown> = {}) {
  return {
    ok: true,
    policyVersion: "ci-o3-shadow-3",
    headSha: SAMPLE_HEAD,
    runId: "42",
    runAttempt: 1,
    repository: SAMPLE_REPO,
    ...overrides,
  };
}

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
    digest: "sha256:placeholder",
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
  it("selects a candidate merge SHA from current-attempt artifact metadata", () => {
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

  it("ignores stale prior-attempt artifacts when current-attempt artifacts exist", () => {
    const resolved = resolveTestedMergeSha({
      artifacts: [
        boundArtifact("change-impact", {
          attempt: 1,
          sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
          id: 1,
        }),
        boundArtifact("compatibility-aggregate", {
          attempt: 1,
          sha: "eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee",
          id: 2,
        }),
        ...currentArtifacts({ attempt: 2 }),
      ],
      runId: "42",
      runAttempt: "2",
      headSha: SAMPLE_HEAD,
    });
    expect(resolved.ok).toBe(true);
    expect(resolved.sha).toBe(SAMPLE_MERGE);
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
});

describe("establishTestedMergeProvenance", () => {
  it("accepts a candidate whose git parents match downloaded base and head", () => {
    const established = establishTestedMergeProvenance({
      event: "pull_request",
      candidateSha: SAMPLE_MERGE,
      changeImpact: changeImpact(),
      mergeParents: [SAMPLE_BASE, SAMPLE_HEAD],
      headSha: SAMPLE_HEAD,
    });
    expect(established.ok).toBe(true);
    expect(established.sha).toBe(SAMPLE_MERGE);
  });

  it("rejects a name SHA whose parents are not the downloaded base and head", () => {
    const established = establishTestedMergeProvenance({
      event: "pull_request",
      candidateSha: SAMPLE_MERGE,
      changeImpact: changeImpact(),
      mergeParents: [SAMPLE_BASE, SAMPLE_MERGE],
      headSha: SAMPLE_HEAD,
    });
    expect(established.ok).toBe(false);
    expect(established.verified).toBe(false);
  });
});

describe("corroborateDownloadedEvidence", () => {
  it("rejects downloaded evidence bound to another run or head", () => {
    const result = corroborateDownloadedEvidence({
      changeImpact: changeImpact({ runId: "99" }),
      aggregateImpact: changeImpact(),
      aggregate: aggregate(),
      runId: "42",
      runAttempt: "1",
      repository: SAMPLE_REPO,
      headSha: SAMPLE_HEAD,
      baseSha: SAMPLE_BASE,
    });
    expect(result.ok).toBe(false);
  });
});

describe("artifact zip reader", () => {
  it("reads JSON from a data-descriptor GitHub-style zip", () => {
    const zip = buildDataDescriptorZip({
      "change-impact.json": `${JSON.stringify(changeImpact())}\n`,
    });
    const parsed = readNamedJsonFromArtifactZip(zip, "change-impact.json");
    expect(parsed.headSha).toBe(SAMPLE_HEAD);
    expect(artifactZipDigest(zip).startsWith("sha256:")).toBe(true);
  });
});

describe("loadCorroboratedArtifacts", () => {
  it("fails closed when the downloaded digest does not match metadata", async () => {
    const zip = buildDataDescriptorZip({
      "change-impact.json": `${JSON.stringify(changeImpact())}\n`,
    });
    const result = await loadCorroboratedArtifacts({
      fetchImpl: (async () => ({
        ok: true,
        arrayBuffer: async () => zip,
      })) as unknown as typeof fetch,
      apiUrl: "https://api.github.com",
      repository: SAMPLE_REPO,
      token: "token",
      selected: [
        {
          id: 11,
          name: `change-impact-42-1-${SAMPLE_MERGE}`,
          kind: "change-impact",
          digest: "sha256:deadbeef",
        },
        {
          id: 12,
          name: `compatibility-aggregate-42-1-${SAMPLE_MERGE}`,
          kind: "compatibility-aggregate",
          digest: "sha256:deadbeef",
        },
      ],
      runId: "42",
      runAttempt: "1",
      headSha: SAMPLE_HEAD,
      baseSha: SAMPLE_BASE,
    });
    expect(result.ok).toBe(false);
    expect(result.verified).toBe(false);
  });
});

describe("trustedPublication", () => {
  it("publishes success only for a verified passing result", () => {
    expect(
      trustedPublication(
        { ok: true, verified: true, errors: [] },
        { runId: "42", runAttempt: "1" },
      ).state,
    ).toBe("success");
  });

  it("never publishes success for an unverified result", () => {
    const publication = trustedPublication(
      {
        ok: true,
        verified: false,
        errors: ["artifact evidence is unverified"],
      },
      { runId: "42", runAttempt: "1" },
    );
    expect(publication.state).toBe("failure");
    expect(publication.description.startsWith("unverified:")).toBe(true);
  });
});
