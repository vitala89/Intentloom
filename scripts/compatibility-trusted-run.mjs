/**
 * Load GitHub evidence for one Compatibility run and evaluate it with
 * default-branch policy. Missing provenance stays unverified.
 */

import { readFileSync } from "node:fs";
import { gitExecFile } from "./compatibility-change-diff.mjs";
import { classifyRepositoryChange } from "./compatibility-change-impact.mjs";
import {
  fetchAllWorkflowJobs,
  fetchPagedCollection,
} from "./compatibility-github-pagination.mjs";
import {
  boundBaseFromMergeParents,
  resolveTestedMergeSha,
} from "./compatibility-trusted-binding.mjs";
import {
  evaluateTrustedCompatibility,
  loadConfigFiles,
  readGitBlob,
  readMergeParents,
} from "./compatibility-trusted-evaluator.mjs";

async function githubJson({ fetchImpl = fetch, url, token }) {
  const response = await fetchImpl(url, {
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!response.ok) {
    throw new Error(`GitHub API ${url} failed with status ${response.status}`);
  }
  return response.json();
}

export async function resolvePullRequest({
  fetchImpl = fetch,
  apiUrl,
  repository,
  workflowRun,
  token,
}) {
  const listed = Array.isArray(workflowRun.pull_requests)
    ? workflowRun.pull_requests
    : [];
  let number = listed[0]?.number;
  if (!number) {
    const associated = await githubJson({
      fetchImpl,
      url: `${apiUrl}/repos/${repository}/commits/${workflowRun.head_sha}/pulls`,
      token,
    });
    const matches = (Array.isArray(associated) ? associated : []).filter(
      (pull) => pull?.head?.sha === workflowRun.head_sha,
    );
    if (matches.length !== 1) {
      throw new Error("pull request number cannot be resolved for this run");
    }
    number = matches[0].number;
  }
  return githubJson({
    fetchImpl,
    url: `${apiUrl}/repos/${repository}/pulls/${number}`,
    token,
  });
}

function fetchSha(sha, cwd) {
  if (!sha) return;
  gitExecFile(["fetch", "--no-tags", "origin", sha], { cwd });
}

function unverifiedResult(errors, extras = {}) {
  return {
    ok: false,
    verified: false,
    errors: errors.filter(Boolean),
    ...extras,
  };
}

function resolveRunBinding({
  workflowRun,
  artifacts,
  jobs,
  runId,
  runAttempt,
  headSha,
  runStartedAt,
  cwd,
}) {
  const selected = resolveTestedMergeSha({
    artifacts,
    runId,
    runAttempt,
    headSha,
    jobs,
    runStartedAt,
  });
  if (workflowRun.event !== "pull_request") {
    if (!selected.ok || selected.sha !== String(headSha ?? "").toLowerCase()) {
      return {
        selected: {
          ...selected,
          ok: false,
          errors: [
            ...(selected.errors ?? []),
            "push artifact evidence does not match the evaluated commit",
          ],
        },
        mergeSha: headSha,
        baseSha: null,
        mergeParents: [],
      };
    }
    return {
      selected,
      mergeSha: headSha,
      baseSha: gitExecFile(["rev-parse", `${headSha}^1`], { cwd }),
      mergeParents: [],
    };
  }
  if (!selected.ok) {
    return {
      selected,
      mergeSha: selected.sha,
      baseSha: null,
      mergeParents: [],
    };
  }
  fetchSha(selected.sha, cwd);
  const mergeParents = readMergeParents({ mergeSha: selected.sha, cwd });
  const boundBase = boundBaseFromMergeParents({ mergeParents, headSha });
  if (!boundBase.ok) {
    return {
      selected: { ...selected, ok: false, errors: boundBase.errors },
      mergeSha: selected.sha,
      baseSha: null,
      mergeParents,
    };
  }
  fetchSha(boundBase.baseSha, cwd);
  return {
    selected,
    mergeSha: selected.sha,
    baseSha: boundBase.baseSha,
    mergeParents,
  };
}

async function fetchPublishedChecks({ apiUrl, repository, token, sha }) {
  const checkRuns = await fetchPagedCollection({
    urlForPage: (page) =>
      `${apiUrl}/repos/${repository}/commits/${sha}/check-runs?per_page=100&page=${page}`,
    token,
    itemsKey: "check_runs",
  });
  const statusPayload = await githubJson({
    url: `${apiUrl}/repos/${repository}/commits/${sha}/status`,
    token,
  });
  return { checkRuns, statuses: statusPayload.statuses ?? [] };
}

async function fetchRunEvidence({ workflowRun, repository, token, apiUrl }) {
  const runId = String(workflowRun.id);
  const trustedWorkflow = await githubJson({
    url: `${apiUrl}/repos/${repository}/actions/workflows/compatibility.yml`,
    token,
  });
  const jobsPage = await fetchAllWorkflowJobs({
    apiUrl,
    repository,
    runId,
    token,
  });
  const pull =
    workflowRun.event === "pull_request"
      ? await resolvePullRequest({
          apiUrl,
          repository,
          workflowRun,
          token,
        })
      : null;
  const artifacts = await fetchPagedCollection({
    urlForPage: (page) =>
      `${apiUrl}/repos/${repository}/actions/runs/${runId}/artifacts?per_page=100&page=${page}`,
    token,
    itemsKey: "artifacts",
  });
  return { trustedWorkflow, jobsPage, pull, artifacts, runId };
}

function artifactMetadataEvidence(selected) {
  return {
    ok: selected.ok === true,
    verified: selected.ok === true,
    errors: selected.errors ?? [],
  };
}

function evaluateBoundRun({
  workflowRun,
  repository,
  runId,
  runAttempt,
  headSha,
  binding,
  artifactEvidence,
  trustedWorkflow,
  jobs,
  pull,
  checkRuns,
  statuses,
  cwd,
}) {
  const classification = classifyRepositoryChange({
    baseSha: binding.baseSha,
    headSha,
    cwd,
    event: workflowRun.event,
    runId,
    runAttempt,
    repository,
  });
  const testedSha = binding.mergeSha ?? headSha;
  return evaluateTrustedCompatibility({
    event: workflowRun.event,
    repository,
    headRepository: workflowRun.head_repository?.full_name ?? repository,
    runId,
    runAttempt,
    workflowId: trustedWorkflow.id,
    workflowRun,
    headSha,
    baseSha: binding.baseSha,
    mergeSha: binding.mergeSha,
    mergeParents: binding.mergeParents,
    currentPullHeadSha: pull?.head?.sha,
    currentPullBaseSha: pull?.base?.sha,
    currentPullMergeSha: pull?.merge_commit_sha,
    jobs,
    classification,
    artifactEvidence,
    trustedWorkflowYaml: readFileSync(
      ".github/workflows/compatibility.yml",
      "utf8",
    ),
    testedWorkflowYaml: readGitBlob({
      sha: testedSha,
      path: ".github/workflows/compatibility.yml",
      cwd,
    }),
    trustedPackageJson: readFileSync("package.json", "utf8"),
    testedPackageJson: readGitBlob({
      sha: testedSha,
      path: "package.json",
      cwd,
    }),
    trustedConfigFiles: loadConfigFiles({ sha: "HEAD", cwd }),
    testedConfigFiles: loadConfigFiles({ sha: testedSha, cwd }),
    checkRuns,
    statuses,
  });
}

export async function evaluateCompatibilityRun({
  workflowRun,
  repository,
  token,
  apiUrl,
  cwd,
}) {
  const runAttempt = String(workflowRun.run_attempt);
  const headSha = workflowRun.head_sha;
  const evidence = await fetchRunEvidence({
    workflowRun,
    repository,
    token,
    apiUrl,
  });
  if (evidence.pull?.number) {
    gitExecFile(
      ["fetch", "--no-tags", "origin", `pull/${evidence.pull.number}/head`],
      { cwd },
    );
  }
  fetchSha(headSha, cwd);
  const binding = resolveRunBinding({
    workflowRun,
    artifacts: evidence.artifacts,
    jobs: evidence.jobsPage.jobs,
    runId: evidence.runId,
    runAttempt,
    headSha,
    runStartedAt: workflowRun.run_started_at,
    cwd,
  });
  if (!binding.baseSha || !binding.mergeSha) {
    return {
      result: unverifiedResult(
        binding.selected.errors ?? ["artifact evidence is unverified"],
      ),
      headSha,
      mergeSha: binding.mergeSha,
      runId: evidence.runId,
      runAttempt,
    };
  }
  const artifactEvidence = artifactMetadataEvidence(binding.selected);
  const published = await fetchPublishedChecks({
    apiUrl,
    repository,
    token,
    sha: binding.mergeSha ?? headSha,
  });
  const result = evaluateBoundRun({
    workflowRun,
    repository,
    runId: evidence.runId,
    runAttempt,
    headSha,
    binding,
    artifactEvidence,
    trustedWorkflow: evidence.trustedWorkflow,
    jobs: evidence.jobsPage.jobs,
    pull: evidence.pull,
    checkRuns: published.checkRuns,
    statuses: published.statuses,
    cwd,
  });
  return {
    result,
    headSha,
    mergeSha: binding.mergeSha,
    runId: evidence.runId,
    runAttempt,
  };
}
