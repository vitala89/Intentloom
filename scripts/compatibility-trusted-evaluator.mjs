/**
 * Trusted Compatibility evaluator (CI-O7 shadow).
 * Executes default-branch policy only. Never runs pull-request scripts.
 * Records the proposed job set separately from the enforced six-job set.
 * The published check stays non-required.
 */

import { gitExecFile } from "./compatibility-change-diff.mjs";
import {
  VERIFICATION_CONFIG_PATHS,
  compareCommandAndConfigurationContract,
  extractWorkflowCommandContract,
} from "./compatibility-command-contract.mjs";
import {
  TRUSTED_CHECK_NAME,
  TRUSTED_POLICY_VERSION,
  independentMergeProvenance,
  verifyAttempt,
  verifyShaBinding,
  verifyWorkflowIdentity,
} from "./compatibility-trusted-binding.mjs";
import { evaluateLatestRequiredJobs } from "./compatibility-trusted-jobs.mjs";
import {
  EVENT_CLASSES,
  REQUIRED_COMPATIBILITY_JOBS,
  TWO_CELL_EXECUTION_ACTIVE,
  isTestsPath,
  proposedJobsForEventClass,
  validateCanonicalExpectedJobs,
} from "./compatibility-verification-policy.mjs";

export function readGitBlob({ sha, path, cwd, gitExec = gitExecFile }) {
  try {
    return gitExec(["show", `${sha}:${path}`], { cwd });
  } catch {
    return null;
  }
}

export function readMergeParents({ mergeSha, cwd, gitExec = gitExecFile }) {
  const output = gitExec(["rev-list", "--parents", "-n", "1", mergeSha], {
    cwd,
  }).trim();
  return output.split(/\s+/u).slice(1);
}

export function loadConfigFiles({ sha, cwd, gitExec = gitExecFile }) {
  const files = {};
  for (const path of VERIFICATION_CONFIG_PATHS) {
    files[path] = readGitBlob({ sha, path, cwd, gitExec });
  }
  return files;
}

export function detectSpoofedAggregate({ checkRuns = [], statuses = [] }) {
  const errors = [];
  const namedChecks = checkRuns.filter(
    (check) => check?.name === TRUSTED_CHECK_NAME,
  );
  const namedStatuses = statuses.filter(
    (status) => status?.context === TRUSTED_CHECK_NAME,
  );
  if (namedChecks.length > 0) {
    errors.push(
      "Compatibility aggregate check run on the evaluation commit is not the trusted status producer",
    );
  }
  if (namedStatuses.length > 1) {
    errors.push("duplicate Compatibility aggregate commit statuses");
  }
  for (const status of namedStatuses) {
    const login = status.creator?.login;
    if (login && login !== "github-actions[bot]") {
      errors.push(
        "Compatibility aggregate status creator is not GitHub Actions",
      );
    }
  }
  return { ok: errors.length === 0, errors };
}

function workflowContentMissing(input) {
  return (
    typeof input.trustedWorkflowYaml !== "string" ||
    input.trustedWorkflowYaml.trim().length === 0 ||
    typeof input.testedWorkflowYaml !== "string" ||
    input.testedWorkflowYaml.trim().length === 0
  );
}

function evaluateArtifactAndCommands(input, errors) {
  let verified = true;
  if (!input.artifactEvidence || input.artifactEvidence.ok !== true) {
    verified = false;
    errors.push(
      ...(input.artifactEvidence?.errors ?? [
        "artifact evidence is unverified",
      ]),
    );
  } else if (input.artifactEvidence.verified === false) {
    verified = false;
    errors.push("artifact evidence is unverified");
  }

  const commands = compareCommandAndConfigurationContract({
    trustedWorkflowYaml: input.trustedWorkflowYaml,
    testedWorkflowYaml: input.testedWorkflowYaml,
    trustedPackageJson: input.trustedPackageJson,
    testedPackageJson: input.testedPackageJson,
    trustedConfigFiles: input.trustedConfigFiles,
    testedConfigFiles: input.testedConfigFiles,
  });
  if (!commands.ok) errors.push(...commands.errors);
  if (workflowContentMissing(input)) verified = false;
  return verified;
}

function finishTrustedEvaluation(input, errors) {
  let verified = evaluateArtifactAndCommands(input, errors);
  const provenance = independentMergeProvenance({
    event: input.event,
    headSha: input.headSha,
    candidateSha: input.mergeSha,
  });
  if (!provenance.verified) {
    verified = false;
    errors.push(...provenance.errors);
  }
  const spoof = detectSpoofedAggregate({
    checkRuns: input.checkRuns,
    statuses: input.statuses,
  });
  if (!spoof.ok) errors.push(...spoof.errors);
  return {
    verified,
    diagnosticOnly: provenance.diagnosticOnly === true || verified === false,
  };
}

function verifyTrustedShadowClassification(classification, errors) {
  if (!classification || classification.executionPolicy !== "full") {
    errors.push("trusted classification must retain full verification");
  }
  if (classification?.reducedModeActive !== false) {
    errors.push("reduced mode must remain inactive");
  }
  if (classification?.twoCellExecutionActive !== false) {
    errors.push("two-cell execution must remain inactive");
  }
  if (!EVENT_CLASSES.includes(classification?.eventClass)) {
    errors.push("trusted classification must record a CI-O7 event class");
  }
  const classifiedExpected = validateCanonicalExpectedJobs(
    classification?.expectedCompatibilityJobs,
  );
  if (!classifiedExpected.ok) {
    errors.push(
      "trusted classification cannot shrink or replace the enforced six-job set",
    );
  }
  const classifiedEnforced = validateCanonicalExpectedJobs(
    classification?.enforcedCompatibilityJobs,
  );
  if (!classifiedEnforced.ok) {
    errors.push("trusted classification must enforce the canonical six-job set");
  }
  if (
    EVENT_CLASSES.includes(classification?.eventClass) &&
    JSON.stringify(classification?.proposedCompatibilityJobs) !==
      JSON.stringify(proposedJobsForEventClass(classification.eventClass))
  ) {
    errors.push(
      "proposed Compatibility jobs must stay separate from enforcement",
    );
  }
  if (classification?.eventClass !== "development") return;
  const changed = Array.isArray(classification.changedPaths)
    ? classification.changedPaths
    : [];
  const fullPaths = Array.isArray(classification.fullPaths)
    ? classification.fullPaths
    : [];
  if (
    classification.riskClass !== "reduced_candidate" ||
    classification.baseReliable !== true ||
    fullPaths.length > 0 ||
    changed.some((path) => isTestsPath(path))
  ) {
    errors.push(
      "development eventClass requires a reliable docs-only reduced candidate",
    );
  }
}

/**
 * Pure evaluation over already-fetched evidence. Fail closed.
 */
export function evaluateTrustedCompatibility(input) {
  const errors = [];
  const attempt = verifyAttempt(input.runAttempt);
  if (!attempt.ok) errors.push(attempt.reason);

  const identity = verifyWorkflowIdentity(input.workflowRun, {
    workflowId: input.workflowId,
    runId: input.runId,
    runAttempt: attempt.ok ? attempt.runAttempt : input.runAttempt,
    repository: input.repository,
    headRepository: input.headRepository,
  });
  if (!identity.ok) errors.push(...identity.errors);

  if (input.workflowRun?.conclusion !== "success") {
    errors.push(
      `Compatibility conclusion is not success: ${input.workflowRun?.conclusion ?? "missing"}`,
    );
  }

  const binding = verifyShaBinding({
    event: input.event,
    headSha: input.headSha,
    baseSha: input.baseSha,
    mergeSha: input.mergeSha,
    mergeParents: input.mergeParents,
    currentPullHeadSha: input.currentPullHeadSha,
    currentPullBaseSha: input.currentPullBaseSha,
    currentPullMergeSha: input.currentPullMergeSha,
  });
  if (!binding.ok) errors.push(...binding.errors);

  verifyTrustedShadowClassification(input.classification, errors);

  const trustedContract = extractWorkflowCommandContract(
    input.trustedWorkflowYaml,
  );
  const jobs = evaluateLatestRequiredJobs({
    jobs: input.jobs,
    headSha: binding.headSha ?? input.headSha,
    runId: input.runId,
    runAttempt: attempt.ok ? attempt.runAttempt : input.runAttempt,
    commandContracts: trustedContract.ok ? trustedContract.byName : undefined,
  });
  if (!jobs.ok) errors.push(...jobs.errors);

  const finished = finishTrustedEvaluation(input, errors);
  return {
    ok: errors.length === 0 && finished.verified,
    verified: finished.verified,
    diagnosticOnly: finished.diagnosticOnly,
    policyVersion: TRUSTED_POLICY_VERSION,
    checkName: TRUSTED_CHECK_NAME,
    required: false,
    reducedModeActive: false,
    twoCellExecutionActive: TWO_CELL_EXECUTION_ACTIVE,
    expectedJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    enforcedCompatibilityJobs: [...REQUIRED_COMPATIBILITY_JOBS],
    eventClass: input.classification?.eventClass ?? null,
    proposedCompatibilityJobs: EVENT_CLASSES.includes(
      input.classification?.eventClass,
    )
      ? proposedJobsForEventClass(input.classification.eventClass)
      : [...REQUIRED_COMPATIBILITY_JOBS],
    event: input.event ?? null,
    repository: input.repository ?? null,
    headSha: binding.headSha,
    baseSha: binding.baseSha,
    mergeSha: input.mergeSha ?? null,
    runId: input.runId === undefined ? null : String(input.runId),
    runAttempt: attempt.ok ? attempt.runAttempt : null,
    jobResults: jobs.jobResults,
    errors,
  };
}
