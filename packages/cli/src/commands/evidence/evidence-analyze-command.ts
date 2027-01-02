import { analyzeReleaseEvidence } from "@intentloom/evidence-analysis";
import {
  collectGitEvidence,
  createReleaseTimeline,
} from "@intentloom/evidence-git";
import type { ProviderEvidenceResult } from "@intentloom/evidence-provider";
import { formatReleaseAnalysis } from "../../output/output-formatters.js";
import type {
  EvidenceCliExitCode,
  EvidenceCliIo,
} from "./evidence-contracts.js";
import type { EvidenceArguments } from "./evidence-parse.js";

export async function runEvidenceAnalyze(
  parsed: EvidenceArguments,
  result: ProviderEvidenceResult,
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  const timeline = createReleaseTimeline(
    parsed.caseId ?? "release",
    await collectGitEvidence({ root: parsed.root }),
  );
  const report = analyzeReleaseEvidence(
    {
      caseId: timeline.caseId,
      quality: timeline.quality,
      events: timeline.events.map((event) => ({
        commitId: event.commitId,
        timestamp: event.timestamp,
      })),
    },
    {
      provider: result.provider,
      projectKey: result.projectKey,
      status: result.status,
      events: result.events.map((event) => ({
        eventType: event.eventType,
        sourceId: event.sourceId,
        ...(event.commitIds ? { commitIds: event.commitIds } : {}),
      })),
    },
    parsed.projectKey,
  );
  io.stdout(
    parsed.json
      ? JSON.stringify(report, null, 2)
      : formatReleaseAnalysis(report),
  );
  return report.quality === "conflicted" || report.quality === "unavailable"
    ? 3
    : 0;
}
