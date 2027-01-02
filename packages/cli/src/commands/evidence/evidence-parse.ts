import {
  createEvidenceParseState,
  parseEvidenceSubcommand,
  type EvidenceArguments,
} from "./evidence-parse-contracts.js";
import { assembleEvidenceArguments } from "./evidence-result.js";
import { scanEvidenceFlags } from "./evidence-scan.js";

export type { EvidenceArguments };

export function parseEvidenceArguments(
  args: readonly string[],
): EvidenceArguments {
  const subcommand = parseEvidenceSubcommand(args[1]);
  const state = createEvidenceParseState();
  scanEvidenceFlags(state, args);
  return assembleEvidenceArguments(subcommand, state);
}
