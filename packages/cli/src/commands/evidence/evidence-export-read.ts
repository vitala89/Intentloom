import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import type { ProviderEvidenceResult } from "@intentloom/evidence-provider";
import type { EvidenceArguments } from "./evidence-parse.js";

export function requireEvidenceExportFile(parsed: EvidenceArguments): string {
  if (!parsed.file) {
    throw new Error(
      `evidence ${parsed.subcommand} requires --file and --project-key`,
    );
  }
  return parsed.file;
}

export function unreadableEvidenceExport(
  parsed: EvidenceArguments,
): ProviderEvidenceResult {
  return {
    operationVersion: 1,
    source: "provider-export",
    provider: parsed.provider,
    projectKey: parsed.projectKey,
    trust: "provider-supplied-unverified",
    status: "invalid",
    events: [],
    diagnostics: ["export-file-unreadable"],
  };
}

export async function readEvidenceExportPayload(
  file: string,
): Promise<{ readonly payload: unknown } | undefined> {
  try {
    return { payload: JSON.parse(await readFile(resolve(file), "utf8")) };
  } catch {
    return undefined;
  }
}
