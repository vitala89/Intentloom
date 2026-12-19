#!/usr/bin/env node
/**
 * CLI for the trusted Compatibility evaluator. Loads GitHub evidence and
 * publishes a non-required commit status on the bound evaluation commits.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gitExecFile } from "./compatibility-change-diff.mjs";
import { classifyRepositoryChange } from "./compatibility-change-impact.mjs";
import {
  fetchAllWorkflowJobs,
  fetchPagedCollection,
} from "./compatibility-github-pagination.mjs";
import {
  TRUSTED_CHECK_NAME,
  boundBaseFromMergeParents,
  publicationTargets,
  resolveTestedMergeSha,
} from "./compatibility-trusted-binding.mjs";
import {
  evaluateTrustedCompatibility,
  loadConfigFiles,
  readGitBlob,
  readMergeParents,
} from "./compatibility-trusted-evaluator.mjs";

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
}

async function githubJson({ fetchImpl, url, token }) {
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

export async function publishCommitStatus({
  fetchImpl = fetch,
  apiUrl,
  repository,
  sha,
  state,
  description,
  token,
  targetUrl,
}) {
  const base = String(apiUrl ?? "https://api.github.com").replace(/\/$/u, "");
  const response = await fetchImpl(
    `${base}/repos/${repository}/statuses/${sha}`,
    {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "X-GitHub-Api-Version": "2022-11-28",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        state,
        context: TRUSTED_CHECK_NAME,
        description: description.slice(0, 140),
        target_url: targetUrl,
      }),
    },
  );
  if (!response.ok) {
    throw new Error(
      `commit status publication failed with status ${response.status}`,
    );
  }
}

function fetchSha(sha, cwd) {
  if (!sha) return;
  gitExecFile(["fetch", "--no-tags", "origin", sha], { cwd });
}

async function main(argv = process.argv) {
  const eventPath = valueFor("--event", argv) ?? process.env.GITHUB_EVENT_PATH;
  const repository =
    valueFor("--repository", argv) ?? process.env.GITHUB_REPOSITORY;
  const token = process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN;
  const apiUrl = process.env.GITHUB_API_URL ?? "https://api.github.com";
  const cwd = valueFor("--cwd", argv) ?? process.cwd();
  const outputPath = valueFor("--output", argv);
  const publish = argv.includes("--publish");

  if (!eventPath || !repository || !token) {
    console.error(
      "Usage: node scripts/compatibility-trusted-command.mjs --event <github-event.json> --repository <owner/repo> [--output <file>] [--publish]",
    );
    process.exit(2);
  }

  const event = JSON.parse(readFileSync(eventPath, "utf8"));
  const workflowRun = event.workflow_run;
  if (!workflowRun) throw new Error("workflow_run payload is required");

  const runId = String(workflowRun.id);
  const runAttempt = String(workflowRun.run_attempt);
  const trustedWorkflow = await githubJson({
    fetchImpl: fetch,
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
  const headSha = workflowRun.head_sha;
  let mergeSha = workflowRun.head_sha;
  let baseSha = gitExecFile(["rev-parse", `${workflowRun.head_sha}^1`], {
    cwd,
  });
  if (workflowRun.event === "pull_request") {
    const tested = resolveTestedMergeSha({
      artifacts,
      runId,
      runAttempt,
    });
    if (!tested.ok) {
      throw new Error(tested.errors[0] ?? "tested merge commit cannot be resolved");
    }
    mergeSha = tested.sha;
  }

  if (pull?.number) {
    gitExecFile(
      ["fetch", "--no-tags", "origin", `pull/${pull.number}/head`],
      { cwd },
    );
  }
  for (const sha of [headSha, mergeSha]) fetchSha(sha, cwd);

  const mergeParents =
    workflowRun.event === "pull_request" && mergeSha
      ? readMergeParents({ mergeSha, cwd })
      : [];
  if (workflowRun.event === "pull_request") {
    const boundBase = boundBaseFromMergeParents({ mergeParents, headSha });
    if (!boundBase.ok) {
      throw new Error(boundBase.errors[0] ?? "tested merge parents are unbound");
    }
    baseSha = boundBase.baseSha;
    fetchSha(baseSha, cwd);
  }
  const testedSha = mergeSha ?? headSha;
  const classification = classifyRepositoryChange({
    baseSha,
    headSha,
    cwd,
    event: workflowRun.event,
    runId,
    runAttempt,
    repository,
  });

  const evaluationSha = mergeSha ?? headSha;
  const checkRuns = evaluationSha
    ? await fetchPagedCollection({
        urlForPage: (page) =>
          `${apiUrl}/repos/${repository}/commits/${evaluationSha}/check-runs?per_page=100&page=${page}`,
        token,
        itemsKey: "check_runs",
      })
    : [];
  const statusPayload = evaluationSha
    ? await githubJson({
        fetchImpl: fetch,
        url: `${apiUrl}/repos/${repository}/commits/${evaluationSha}/status`,
        token,
      })
    : { statuses: [] };

  const result = evaluateTrustedCompatibility({
    event: workflowRun.event,
    repository,
    headRepository: workflowRun.head_repository?.full_name ?? repository,
    runId,
    runAttempt,
    workflowId: trustedWorkflow.id,
    workflowRun,
    headSha,
    baseSha,
    mergeSha,
    mergeParents,
    currentPullHeadSha: pull?.head?.sha,
    currentPullBaseSha: pull?.base?.sha,
    currentPullMergeSha: pull?.merge_commit_sha,
    jobs: jobsPage.jobs,
    classification,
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
    statuses: statusPayload.statuses ?? [],
  });

  const json = `${JSON.stringify(result, null, 2)}\n`;
  if (outputPath) writeFileSync(outputPath, json, "utf8");
  else process.stdout.write(json);

  if (publish) {
    const targets = publicationTargets({
      event: workflowRun.event,
      headSha,
      mergeSha,
    });
    if (targets.length === 0) {
      throw new Error("publication targets cannot be resolved");
    }
    const state = result.ok ? "success" : "failure";
    const description = result.ok
      ? `bound run ${runId} attempt ${runAttempt}`
      : `fail-closed: ${result.errors[0] ?? "evaluation failed"}`;
    const targetUrl = `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repository}/actions/runs/${process.env.GITHUB_RUN_ID ?? runId}`;
    for (const sha of targets) {
      await publishCommitStatus({
        apiUrl,
        repository,
        sha,
        state,
        description,
        token,
        targetUrl,
      });
    }
  }

  if (!result.ok) {
    for (const error of result.errors) console.error(`✗ ${error}`);
    process.exit(1);
  }
  console.error("Trusted Compatibility evaluator passed.");
}

if (
  process.argv[1] &&
  realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  });
}
