import { parseCleanArguments, cleanUsage } from "./clean-parse.js";
import type { ProviderCacheStore } from "@intentloom/evidence-provider";
import { cleanProviderCache } from "../../provider-cache/provider-cache-clean.js";
import { formatCleanCacheHuman } from "../../output/output-formatters.js";

export type CleanCliExitCode = 0 | 2;

export interface CleanCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface CleanCliDependencies {
  readonly providerCacheStore?: ProviderCacheStore;
}

export async function runCleanCommand(
  args: readonly string[],
  dependencies: CleanCliDependencies,
  io: CleanCliIo,
): Promise<CleanCliExitCode> {
  try {
    const parsed = parseCleanArguments(args);
    const result = await cleanProviderCache({
      projectRoot: parsed.root,
      ...(parsed.provider ? { provider: parsed.provider } : {}),
      ...(parsed.projectKey ? { projectKey: parsed.projectKey } : {}),
      ...(dependencies.providerCacheStore
        ? { store: dependencies.providerCacheStore }
        : {}),
    });
    io.stdout(
      parsed.json
        ? JSON.stringify(result, null, 2)
        : formatCleanCacheHuman(result),
    );
    return 0;
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : cleanUsage);
    return 2;
  }
}
