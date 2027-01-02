import { fetchLiveProviderEvidence } from "@intentloom/evidence-provider";
import type {
  EvidenceCliExitCode,
  EvidenceCliIo,
} from "./evidence-contracts.js";
import { writeProviderEvidenceResult } from "./evidence-import-command.js";
import type { EvidenceArguments } from "./evidence-parse.js";

export async function runEvidenceFetch(
  parsed: EvidenceArguments,
  io: EvidenceCliIo,
): Promise<EvidenceCliExitCode> {
  const liveResult = await fetchLiveProviderEvidence({
    provider: parsed.provider,
    projectKey: parsed.projectKey,
    ...(parsed.token ? { token: parsed.token } : {}),
  });
  return writeProviderEvidenceResult(parsed, liveResult, io);
}
