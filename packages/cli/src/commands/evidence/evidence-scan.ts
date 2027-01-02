import {
  applyEvidenceJsonFlag,
  consumeEvidenceValueFlag,
} from "./evidence-option-parse.js";
import type { EvidenceParseState } from "./evidence-parse-contracts.js";

export function scanEvidenceFlags(
  state: EvidenceParseState,
  args: readonly string[],
): void {
  for (let index = 2; index < args.length; index += 1) {
    const tokenName = args[index];
    if (applyEvidenceJsonFlag(state, tokenName)) continue;
    consumeEvidenceValueFlag(state, args, index, tokenName);
    index += 1;
  }
}
