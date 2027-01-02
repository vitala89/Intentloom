import type {
  EvidenceArguments,
  EvidenceParseState,
  EvidenceSubcommand,
} from "./evidence-parse-contracts.js";

export function assembleEvidenceArguments(
  subcommand: EvidenceSubcommand,
  state: EvidenceParseState,
): EvidenceArguments {
  if (state.provider !== "github" && state.provider !== "gitlab") {
    throw new Error("--provider must be github or gitlab");
  }
  if (!state.projectKey) {
    throw new Error(`evidence ${subcommand} requires --project-key`);
  }

  return {
    subcommand,
    provider: state.provider,
    projectKey: state.projectKey,
    root: state.root,
    json: state.json,
    ...(state.file !== undefined ? { file: state.file } : {}),
    ...(state.caseId !== undefined ? { caseId: state.caseId } : {}),
    ...(state.token !== undefined ? { token: state.token } : {}),
  };
}
