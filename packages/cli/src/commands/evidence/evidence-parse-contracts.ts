import { cwd } from "node:process";
import type { ProviderName } from "@intentloom/evidence-provider";

export type EvidenceSubcommand = "fetch" | "import" | "analyze";

export interface EvidenceArguments {
  readonly subcommand: EvidenceSubcommand;
  readonly provider: ProviderName;
  readonly projectKey: string;
  readonly root: string;
  readonly json: boolean;
  readonly file?: string;
  readonly caseId?: string;
  readonly token?: string;
}

export interface EvidenceParseState {
  root: string;
  provider: string | undefined;
  projectKey: string | undefined;
  file: string | undefined;
  caseId: string | undefined;
  token: string | undefined;
  json: boolean;
}

export function createEvidenceParseState(): EvidenceParseState {
  return {
    root: cwd(),
    provider: undefined,
    projectKey: undefined,
    file: undefined,
    caseId: undefined,
    token: undefined,
    json: false,
  };
}

export function parseEvidenceSubcommand(
  value: string | undefined,
): EvidenceSubcommand {
  if (value !== "fetch" && value !== "import" && value !== "analyze") {
    throw new Error("evidence requires fetch, import, or analyze");
  }
  return value;
}
