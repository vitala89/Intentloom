import type { ProviderEvidenceResult } from "@intentloom/evidence-provider";
import {
  parseEvidenceArguments,
  type EvidenceArguments,
} from "./evidence-parse.js";
import { runEvidenceAnalyze } from "./evidence-analyze-command.js";
import type {
  EvidenceCliExitCode,
  EvidenceCliIo,
} from "./evidence-contracts.js";
import {
  readEvidenceExportText,
  requireEvidenceExportFile,
  unreadableEvidenceExport,
} from "./evidence-export-read.js";
import { runEvidenceFetch } from "./evidence-fetch-command.js";
import {
  importEvidenceExport,
  writeProviderEvidenceResult,
} from "./evidence-import-command.js";

export type { EvidenceCliExitCode, EvidenceCliIo };

const evidenceUsage =
  "Usage: intentloom evidence <fetch|import|analyze> --provider github|gitlab --project-key KEY [--file PATH] [--root PATH] [--case-id ID] [--token TOKEN] [--json]";

async function runEvidenceImportOrAnalyze(
  parsed: EvidenceArguments,
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  const file = requireEvidenceExportFile(parsed);

  let payload: unknown;
  let result: ProviderEvidenceResult;
  try {
    payload = JSON.parse(await readEvidenceExportText(file));
  } catch {
    result = unreadableEvidenceExport(parsed);
    if (parsed.subcommand === "import") {
      return writeProviderEvidenceResult(parsed, result, io);
    }
  }

  if (payload !== undefined) {
    result = importEvidenceExport(parsed, payload);
  }

  if (parsed.subcommand === "import") {
    return writeProviderEvidenceResult(parsed, result!, io);
  }

  return await runEvidenceAnalyze(parsed, result!, io);
}

export async function runEvidenceCommand(
  args: readonly string[],
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  try {
    const parsed = parseEvidenceArguments(args);

    if (parsed.subcommand === "fetch") {
      return await runEvidenceFetch(parsed, io);
    }

    return await runEvidenceImportOrAnalyze(parsed, io);
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : evidenceUsage);
    return 2;
  }
}
