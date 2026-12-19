#!/usr/bin/env node
/**
 * CLI for the trusted Compatibility evaluator. Loads GitHub evidence and
 * publishes a non-required commit status on the bound evaluation commits.
 */

import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  TRUSTED_CHECK_NAME,
  publicationTargets,
  trustedPublication,
} from "./compatibility-trusted-binding.mjs";
import { evaluateCompatibilityRun } from "./compatibility-trusted-run.mjs";

function valueFor(name, argv = process.argv) {
  const index = argv.indexOf(name);
  return index >= 0 ? argv[index + 1] : undefined;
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

async function publishEvaluation({
  publish,
  result,
  repository,
  token,
  apiUrl,
  event,
  headSha,
  mergeSha,
  runId,
  runAttempt,
}) {
  if (!publish) return;
  const targets = publicationTargets({ event, headSha, mergeSha });
  const fallback = targets.length > 0 ? targets : headSha ? [headSha] : [];
  if (fallback.length === 0) {
    throw new Error("publication targets cannot be resolved");
  }
  const publication = trustedPublication(result, { runId, runAttempt });
  const targetUrl = `${process.env.GITHUB_SERVER_URL ?? "https://github.com"}/${repository}/actions/runs/${process.env.GITHUB_RUN_ID ?? runId}`;
  for (const sha of fallback) {
    await publishCommitStatus({
      apiUrl,
      repository,
      sha,
      state: publication.state,
      description: publication.description,
      token,
      targetUrl,
    });
  }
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

  let outcome;
  try {
    outcome = await evaluateCompatibilityRun({
      workflowRun,
      repository,
      token,
      apiUrl,
      cwd,
    });
  } catch (error) {
    outcome = {
      result: {
        ok: false,
        verified: false,
        errors: [error instanceof Error ? error.message : String(error)],
      },
      headSha: workflowRun.head_sha,
      mergeSha: null,
      runId: String(workflowRun.id),
      runAttempt: String(workflowRun.run_attempt),
    };
  }

  const json = `${JSON.stringify(outcome.result, null, 2)}\n`;
  if (outputPath) writeFileSync(outputPath, json, "utf8");
  else process.stdout.write(json);

  await publishEvaluation({
    publish,
    result: outcome.result,
    repository,
    token,
    apiUrl,
    event: workflowRun.event,
    headSha: outcome.headSha,
    mergeSha: outcome.mergeSha,
    runId: outcome.runId,
    runAttempt: outcome.runAttempt,
  });

  if (!outcome.result.ok || outcome.result.verified !== true) {
    for (const error of outcome.result.errors ?? [])
      console.error(`✗ ${error}`);
    if (outcome.result.diagnosticOnly) {
      console.error("Trusted Compatibility evaluator remains diagnostic-only.");
    }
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
