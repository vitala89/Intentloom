import {
  importProviderExport,
  type ProviderEvidenceResult,
} from "@intentloom/evidence-provider";
import { formatProviderEvidence } from "../../output/output-formatters.js";
import type {
  EvidenceCliExitCode,
  EvidenceCliIo,
} from "./evidence-contracts.js";
import type { EvidenceArguments } from "./evidence-parse.js";

export function writeProviderEvidenceResult(
  parsed: EvidenceArguments,
  result: ProviderEvidenceResult,
  io: EvidenceCliIo,
): EvidenceCliExitCode {
  io.stdout(
    parsed.json
      ? JSON.stringify(result, null, 2)
      : formatProviderEvidence(result),
  );
  return result.status === "invalid" ? 3 : 0;
}

export function importEvidenceExport(
  parsed: EvidenceArguments,
  payload: unknown,
): ProviderEvidenceResult {
  return importProviderExport({
    provider: parsed.provider,
    projectKey: parsed.projectKey,
    payload,
  });
}
