import { resolveWithin } from "@intentloom/core";
import { runHarnessBenchmark, type FileSystem } from "@intentloom/application";
import type { HarnessBenchmarkExecutionProfile } from "@intentloom/protocol";
import { formatHarnessBenchmarkResult } from "./harness-benchmark-format.js";
import type { HarnessCliExitCode, HarnessCliIo } from "./harness-contracts.js";

export interface HarnessBenchmarkCliOptions {
  readonly fileSystem: FileSystem;
}

export interface HarnessBenchmarkCliArguments {
  readonly root: string;
  readonly json: boolean;
  readonly profile: HarnessBenchmarkExecutionProfile;
  readonly warmupSampleCount: number;
  readonly measuredSampleCount: number;
  readonly output?: string;
}

export async function runHarnessBenchmarkCommand(
  parsed: HarnessBenchmarkCliArguments,
  options: HarnessBenchmarkCliOptions,
  io: HarnessCliIo,
): Promise<HarnessCliExitCode> {
  const result = await runHarnessBenchmark({
    schemaVersion: 1,
    executionProfile: parsed.profile,
    warmupSampleCount: parsed.warmupSampleCount,
    measuredSampleCount: parsed.measuredSampleCount,
  });

  if (parsed.output !== undefined) {
    const outputPath = resolveWithin(parsed.root, parsed.output);
    await options.fileSystem.write(outputPath, JSON.stringify(result, null, 2));
  }

  io.stdout(
    parsed.json
      ? JSON.stringify(result, null, 2)
      : formatHarnessBenchmarkResult(result),
  );
  return result.status === "invalid" ? 2 : 0;
}
