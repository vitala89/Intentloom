import type { EvidenceParseState } from "./evidence-parse-contracts.js";

export function applyEvidenceJsonFlag(
  state: EvidenceParseState,
  tokenName: string | undefined,
): boolean {
  if (tokenName !== "--json") return false;
  if (state.json) throw new Error("evidence --json specified more than once");
  state.json = true;
  return true;
}

function isEvidenceValueFlag(
  tokenName: string | undefined,
): tokenName is
  | "--root"
  | "--provider"
  | "--project-key"
  | "--file"
  | "--case-id"
  | "--token" {
  return (
    tokenName === "--root" ||
    tokenName === "--provider" ||
    tokenName === "--project-key" ||
    tokenName === "--file" ||
    tokenName === "--case-id" ||
    tokenName === "--token"
  );
}

function readEvidenceFlagValue(
  args: readonly string[],
  index: number,
  tokenName: string,
): string {
  const value = args[index + 1];
  if (value === undefined || value.startsWith("--")) {
    throw new Error(`missing value for ${tokenName}`);
  }
  return value;
}

function assignUniqueEvidenceValue(
  current: string | undefined,
  value: string,
  duplicateMessage: string,
): string {
  if (current !== undefined) throw new Error(duplicateMessage);
  return value;
}

export function consumeEvidenceValueFlag(
  state: EvidenceParseState,
  args: readonly string[],
  index: number,
  tokenName: string | undefined,
): void {
  if (!isEvidenceValueFlag(tokenName)) {
    throw new Error(`unknown evidence option: ${tokenName}`);
  }
  const value = readEvidenceFlagValue(args, index, tokenName);
  if (tokenName === "--root") state.root = value;
  else if (tokenName === "--provider") {
    state.provider = assignUniqueEvidenceValue(
      state.provider,
      value,
      "evidence --provider specified more than once",
    );
  } else if (tokenName === "--project-key") {
    state.projectKey = assignUniqueEvidenceValue(
      state.projectKey,
      value,
      "evidence --project-key specified more than once",
    );
  } else if (tokenName === "--file") {
    state.file = assignUniqueEvidenceValue(
      state.file,
      value,
      "evidence --file specified more than once",
    );
  } else if (tokenName === "--case-id") {
    state.caseId = assignUniqueEvidenceValue(
      state.caseId,
      value,
      "evidence --case-id specified more than once",
    );
  } else {
    state.token = assignUniqueEvidenceValue(
      state.token,
      value,
      "evidence --token specified more than once",
    );
  }
}
