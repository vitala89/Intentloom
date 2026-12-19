/**
 * Download Compatibility artifacts as data and corroborate merge provenance.
 * Artifact names alone are not trusted merge-commit evidence.
 */

import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { validateChangeImpactSchema } from "./compatibility-verification-policy.mjs";

const LOCAL_FILE_HEADER = 0x04034b50;
const CENTRAL_DIRECTORY = 0x02014b50;
const END_OF_CENTRAL_DIRECTORY = 0x06054b50;

function findEndOfCentralDirectory(zipBuffer) {
  const min = Math.max(0, zipBuffer.length - 22 - 65535);
  for (let offset = zipBuffer.length - 22; offset >= min; offset -= 1) {
    if (zipBuffer.readUInt32LE(offset) === END_OF_CENTRAL_DIRECTORY) {
      return offset;
    }
  }
  throw new Error("artifact archive is missing the zip directory");
}

function inflateEntry(method, compressed) {
  if (method === 0) return compressed;
  if (method === 8) return inflateRawSync(compressed);
  throw new Error(`artifact archive uses unsupported compression ${method}`);
}

/**
 * Read every file from a GitHub artifact zip using the central directory.
 * Local headers may omit sizes when a data descriptor is present.
 */
export function readArtifactZipEntries(zipBuffer) {
  if (!Buffer.isBuffer(zipBuffer) || zipBuffer.length < 22) {
    throw new Error("artifact archive is unreadable");
  }
  const eocd = findEndOfCentralDirectory(zipBuffer);
  const count = zipBuffer.readUInt16LE(eocd + 10);
  let offset = zipBuffer.readUInt32LE(eocd + 16);
  const entries = new Map();
  for (let index = 0; index < count; index += 1) {
    if (zipBuffer.readUInt32LE(offset) !== CENTRAL_DIRECTORY) {
      throw new Error("artifact archive directory is unreadable");
    }
    const method = zipBuffer.readUInt16LE(offset + 10);
    const compressedSize = zipBuffer.readUInt32LE(offset + 20);
    const nameLength = zipBuffer.readUInt16LE(offset + 28);
    const extraLength = zipBuffer.readUInt16LE(offset + 30);
    const commentLength = zipBuffer.readUInt16LE(offset + 32);
    const localOffset = zipBuffer.readUInt32LE(offset + 42);
    const name = zipBuffer
      .subarray(offset + 46, offset + 46 + nameLength)
      .toString("utf8");
    if (zipBuffer.readUInt32LE(localOffset) !== LOCAL_FILE_HEADER) {
      throw new Error(`artifact archive entry is unreadable: ${name}`);
    }
    const localNameLength = zipBuffer.readUInt16LE(localOffset + 26);
    const localExtraLength = zipBuffer.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLength + localExtraLength;
    const compressed = zipBuffer.subarray(
      dataStart,
      dataStart + compressedSize,
    );
    entries.set(name, inflateEntry(method, compressed));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return entries;
}

export function readNamedJsonFromArtifactZip(zipBuffer, entryName) {
  const entries = readArtifactZipEntries(zipBuffer);
  const raw = entries.get(entryName);
  if (!raw) {
    throw new Error(`artifact archive is missing ${entryName}`);
  }
  return JSON.parse(raw.toString("utf8"));
}

export function artifactZipDigest(zipBuffer) {
  return `sha256:${createHash("sha256").update(zipBuffer).digest("hex")}`;
}

export async function downloadArtifactZip({
  fetchImpl = fetch,
  apiUrl,
  repository,
  artifactId,
  token,
}) {
  const base = String(apiUrl ?? "https://api.github.com").replace(/\/$/u, "");
  const response = await fetchImpl(
    `${base}/repos/${repository}/actions/artifacts/${artifactId}/zip`,
    {
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
      },
      redirect: "follow",
    },
  );
  if (!response.ok) {
    throw new Error(`artifact download failed with status ${response.status}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

function sameSha(left, right) {
  return String(left ?? "").toLowerCase() === String(right ?? "").toLowerCase();
}

function requireBinding(errors, actual, expected, label) {
  if (String(actual ?? "") !== String(expected ?? "")) {
    errors.push(`${label} mismatch`);
  }
}

/**
 * Corroborate downloaded artifact JSON against the evaluated run.
 */
export function corroborateDownloadedEvidence({
  changeImpact,
  aggregateImpact,
  aggregate,
  runId,
  runAttempt,
  repository,
  headSha,
  baseSha,
}) {
  const errors = [];
  const schema = validateChangeImpactSchema(changeImpact);
  if (!schema.ok) {
    errors.push(...schema.errors);
    return { ok: false, errors };
  }
  requireBinding(errors, changeImpact.runId, runId, "change-impact runId");
  requireBinding(
    errors,
    changeImpact.runAttempt,
    runAttempt,
    "change-impact runAttempt",
  );
  requireBinding(
    errors,
    changeImpact.repository,
    repository,
    "change-impact repository",
  );
  if (!sameSha(changeImpact.headSha, headSha)) {
    errors.push("change-impact headSha mismatch");
  }
  if (baseSha && !sameSha(changeImpact.baseSha, baseSha)) {
    errors.push("change-impact baseSha mismatch");
  }
  errors.push(
    ...aggregateBindingErrors({
      aggregateImpact,
      aggregate,
      runId,
      runAttempt,
      repository,
      headSha,
    }),
  );
  return { ok: errors.length === 0, errors };
}

function aggregateBindingErrors({
  aggregateImpact,
  aggregate,
  runId,
  runAttempt,
  repository,
  headSha,
}) {
  const errors = [];
  if (aggregateImpact) {
    const nested = validateChangeImpactSchema(aggregateImpact);
    if (!nested.ok) errors.push(...nested.errors);
    else {
      requireBinding(
        errors,
        aggregateImpact.runId,
        runId,
        "aggregate change-impact runId",
      );
      if (!sameSha(aggregateImpact.headSha, headSha)) {
        errors.push("aggregate change-impact headSha mismatch");
      }
    }
  } else {
    errors.push("aggregate change-impact content is missing");
  }
  if (!aggregate || typeof aggregate !== "object") {
    errors.push("aggregate artifact content is missing");
    return errors;
  }
  requireBinding(errors, aggregate.runId, runId, "aggregate runId");
  requireBinding(
    errors,
    aggregate.runAttempt,
    runAttempt,
    "aggregate runAttempt",
  );
  requireBinding(
    errors,
    aggregate.repository,
    repository,
    "aggregate repository",
  );
  if (!sameSha(aggregate.headSha, headSha)) {
    errors.push("aggregate headSha mismatch");
  }
  return errors;
}

/**
 * Confirm a name-derived merge SHA with git parents and downloaded SHAs.
 */
export function establishTestedMergeProvenance({
  event,
  candidateSha,
  changeImpact,
  mergeParents,
  headSha,
}) {
  const errors = [];
  const candidate = String(candidateSha ?? "").toLowerCase();
  if (!/^[0-9a-f]{40}$/u.test(candidate)) {
    errors.push("tested merge commit cannot be resolved");
    return { ok: false, verified: false, sha: null, errors };
  }
  if (!changeImpact || typeof changeImpact !== "object") {
    errors.push("artifact evidence is unverified");
    return { ok: false, verified: false, sha: null, errors };
  }
  if (event === "push") {
    if (
      !sameSha(candidate, headSha) ||
      !sameSha(changeImpact.headSha, headSha)
    ) {
      errors.push("push artifact evidence does not match the evaluated commit");
    }
    return {
      ok: errors.length === 0,
      verified: errors.length === 0,
      sha: errors.length === 0 ? candidate : null,
      errors,
    };
  }
  if (event !== "pull_request") {
    errors.push(`unsupported Compatibility event: ${event ?? "missing"}`);
    return { ok: false, verified: false, sha: null, errors };
  }
  const parents = Array.isArray(mergeParents)
    ? mergeParents.map((sha) => String(sha).toLowerCase())
    : [];
  if (parents.length !== 2) {
    errors.push("tested merge commit must have exactly two parents");
  } else {
    const expected = new Set([
      String(changeImpact.baseSha ?? "").toLowerCase(),
      String(changeImpact.headSha ?? "").toLowerCase(),
    ]);
    if (!expected.has(parents[0]) || !expected.has(parents[1])) {
      errors.push(
        "artifact name SHA is not a merge of the downloaded base and head",
      );
    }
    if (!sameSha(changeImpact.headSha, headSha)) {
      errors.push("downloaded head SHA does not match the workflow run");
    }
  }
  return {
    ok: errors.length === 0,
    verified: errors.length === 0,
    sha: errors.length === 0 ? candidate : null,
    errors,
  };
}

export async function loadCorroboratedArtifacts({
  fetchImpl = fetch,
  apiUrl,
  repository,
  token,
  selected,
  runId,
  runAttempt,
  headSha,
  baseSha,
}) {
  const errors = [];
  const byKind = Object.fromEntries(
    selected.map((artifact) => [artifact.kind, artifact]),
  );
  if (!byKind["change-impact"] || !byKind["compatibility-aggregate"]) {
    return {
      ok: false,
      verified: false,
      errors: ["current-attempt Compatibility artifacts are incomplete"],
    };
  }
  const downloaded = {};
  for (const artifact of selected) {
    if (!artifact.digest) {
      errors.push(`artifact digest is missing: ${artifact.name}`);
      continue;
    }
    const zip = await downloadArtifactZip({
      fetchImpl,
      apiUrl,
      repository,
      artifactId: artifact.id,
      token,
    });
    if (artifactZipDigest(zip) !== artifact.digest) {
      errors.push(`artifact digest mismatch: ${artifact.name}`);
      continue;
    }
    downloaded[artifact.kind] = zip;
  }
  if (errors.length > 0) {
    return { ok: false, verified: false, errors };
  }
  const changeImpact = readNamedJsonFromArtifactZip(
    downloaded["change-impact"],
    "change-impact.json",
  );
  const aggregateImpact = readNamedJsonFromArtifactZip(
    downloaded["compatibility-aggregate"],
    "evidence/change-impact.json",
  );
  const aggregate = readNamedJsonFromArtifactZip(
    downloaded["compatibility-aggregate"],
    "aggregate-gate.json",
  );
  const corroborated = corroborateDownloadedEvidence({
    changeImpact,
    aggregateImpact,
    aggregate,
    runId,
    runAttempt,
    repository,
    headSha,
    baseSha,
  });
  return {
    ok: corroborated.ok,
    verified: corroborated.ok,
    changeImpact,
    aggregate,
    errors: corroborated.errors,
  };
}
