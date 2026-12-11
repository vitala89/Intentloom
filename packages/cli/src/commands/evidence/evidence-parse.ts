import { cwd } from "node:process";
import type { ProviderName } from "@intentloom/evidence-provider";

export interface EvidenceArguments {
  readonly subcommand: "fetch" | "import" | "analyze";
  readonly provider: ProviderName;
  readonly projectKey: string;
  readonly root: string;
  readonly json: boolean;
  readonly file?: string;
  readonly caseId?: string;
  readonly token?: string;
}

export function parseEvidenceArguments(
  args: readonly string[],
): EvidenceArguments {
  const subcommand = args[1];
  if (
    subcommand !== "fetch" &&
    subcommand !== "import" &&
    subcommand !== "analyze"
  ) {
    throw new Error("evidence requires fetch, import, or analyze");
  }

  let root = cwd();
  let provider: string | undefined;
  let projectKey: string | undefined;
  let file: string | undefined;
  let caseId: string | undefined;
  let token: string | undefined;
  let json = false;

  for (let index = 2; index < args.length; index += 1) {
    const tokenName = args[index];
    if (tokenName === "--json") {
      if (json) throw new Error("evidence --json specified more than once");
      json = true;
      continue;
    }
    if (
      tokenName !== "--root" &&
      tokenName !== "--provider" &&
      tokenName !== "--project-key" &&
      tokenName !== "--file" &&
      tokenName !== "--case-id" &&
      tokenName !== "--token"
    ) {
      throw new Error(`unknown evidence option: ${tokenName}`);
    }
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) {
      throw new Error(`missing value for ${tokenName}`);
    }
    if (tokenName === "--root") root = value;
    else if (tokenName === "--provider") {
      if (provider !== undefined) {
        throw new Error("evidence --provider specified more than once");
      }
      provider = value;
    } else if (tokenName === "--project-key") {
      if (projectKey !== undefined) {
        throw new Error("evidence --project-key specified more than once");
      }
      projectKey = value;
    } else if (tokenName === "--file") {
      if (file !== undefined) {
        throw new Error("evidence --file specified more than once");
      }
      file = value;
    } else if (tokenName === "--case-id") {
      if (caseId !== undefined) {
        throw new Error("evidence --case-id specified more than once");
      }
      caseId = value;
    } else {
      if (token !== undefined) {
        throw new Error("evidence --token specified more than once");
      }
      token = value;
    }
    index += 1;
  }

  if (provider !== "github" && provider !== "gitlab") {
    throw new Error("--provider must be github or gitlab");
  }
  if (!projectKey) {
    throw new Error(`evidence ${subcommand} requires --project-key`);
  }

  return {
    subcommand,
    provider,
    projectKey,
    root,
    json,
    ...(file !== undefined ? { file } : {}),
    ...(caseId !== undefined ? { caseId } : {}),
    ...(token !== undefined ? { token } : {}),
  };
}
