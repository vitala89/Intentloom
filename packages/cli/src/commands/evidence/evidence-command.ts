import {
  parseEvidenceArguments,
  type EvidenceArguments,
} from "./evidence-parse.js";
import { resolve } from "node:path";
import { readFile } from "node:fs/promises";
import {
  collectGitEvidence,
  createReleaseTimeline,
} from "@intentloom/evidence-git";
import {
  fetchLiveProviderEvidence,
  importProviderExport,
  type ProviderEvidenceResult,
} from "@intentloom/evidence-provider";
import { analyzeReleaseEvidence } from "@intentloom/evidence-analysis";
import {
  formatProviderEvidence,
  formatReleaseAnalysis,
} from "../../output/output-formatters.js";

export type EvidenceCliExitCode = 0 | 2 | 3;

export interface EvidenceCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

const evidenceUsage =
  "Usage: intentloom evidence <fetch|import|analyze> --provider github|gitlab --project-key KEY [--file PATH] [--root PATH] [--case-id ID] [--token TOKEN] [--json]";

async function runEvidenceImportOrAnalyze(
  parsed: EvidenceArguments,
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  if (!parsed.file) {
    throw new Error(
      `evidence ${parsed.subcommand} requires --file and --project-key`,
    );
  }

  let payload: unknown;
  let result: ProviderEvidenceResult;
  try {
    payload = JSON.parse(await readFile(resolve(parsed.file), "utf8"));
  } catch {
    result = {
      operationVersion: 1,
      source: "provider-export",
      provider: parsed.provider,
      projectKey: parsed.projectKey,
      trust: "provider-supplied-unverified",
      status: "invalid",
      events: [],
      diagnostics: ["export-file-unreadable"],
    };
    if (parsed.subcommand === "import") {
      io.stdout(
        parsed.json
          ? JSON.stringify(result, null, 2)
          : formatProviderEvidence(result),
      );
      return 3;
    }
  }

  if (payload !== undefined) {
    result = importProviderExport({
      provider: parsed.provider,
      projectKey: parsed.projectKey,
      payload,
    });
  }

  if (parsed.subcommand === "import") {
    io.stdout(
      parsed.json
        ? JSON.stringify(result!, null, 2)
        : formatProviderEvidence(result!),
    );
    return result!.status === "invalid" ? 3 : 0;
  }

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
      provider: result!.provider,
      projectKey: result!.projectKey,
      status: result!.status,
      events: result!.events.map((event) => ({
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

export async function runEvidenceCommand(
  args: readonly string[],
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  try {
    const parsed = parseEvidenceArguments(args);

    if (parsed.subcommand === "fetch") {
      const liveResult = await fetchLiveProviderEvidence({
        provider: parsed.provider,
        projectKey: parsed.projectKey,
        ...(parsed.token ? { token: parsed.token } : {}),
      });
      io.stdout(
        parsed.json
          ? JSON.stringify(liveResult, null, 2)
          : formatProviderEvidence(liveResult),
      );
      return liveResult.status === "invalid" ? 3 : 0;
    }

    return await runEvidenceImportOrAnalyze(parsed, io);
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : evidenceUsage);
    return 2;
  }
}
