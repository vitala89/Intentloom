import { parseHarnessArguments } from "./harness-parse.js";
import { resolveWithin } from "@intentloom/core";
import {
  inspectHarnessScorecard,
  replayHarnessScorecard,
  type FileSystem,
} from "@intentloom/application";
import type {
  HarnessInspectionView,
  HarnessReplayView,
  HarnessScorecard,
} from "@intentloom/protocol";
import { runHarnessBenchmarkCommand } from "./harness-benchmark-command.js";

import type { HarnessCliExitCode, HarnessCliIo } from "./harness-contracts.js";

export type { HarnessCliExitCode, HarnessCliIo };

export interface HarnessCliOptions {
  readonly fileSystem: FileSystem;
}

function invalidScorecard(
  error: unknown,
  json: boolean,
  io: HarnessCliIo,
): HarnessCliExitCode {
  const message = error instanceof Error ? error.message : "invalid scorecard";
  if (json) {
    io.stdout(
      JSON.stringify(
        { status: "invalid", errorCode: "harness-scorecard-invalid", message },
        null,
        2,
      ),
    );
  } else {
    io.stderr(`Intentloom harness scorecard validation failed: ${message}`);
  }
  return 3;
}

function formatInspection(view: HarnessInspectionView): string {
  return [
    "Intentloom harness inspection",
    `Scenario: ${view.scenarioId}`,
    `Request: ${view.requestId}`,
    `Status: ${view.status}`,
    `Score: ${view.overallScore}/100`,
    `Assertions: ${view.passedAssertions}/${view.totalAssertions}`,
    `Duration: ${view.durationMs}ms`,
    `Diagnostics: ${view.diagnosticCount}`,
    `Events: ${view.eventCount}`,
    `Artifacts: ${view.artifactCount}`,
    `Replay: ${view.replayAvailable ? "available" : "unavailable"}`,
    "Read-only: true",
  ].join("\n");
}

function formatReplay(view: HarnessReplayView): string {
  return [
    `Intentloom harness replay (${view.mode})`,
    `Scenario: ${view.scenarioId}`,
    `Request: ${view.requestId}`,
    `Events: ${view.totalEvents}`,
    `Steps: ${view.stepCount}`,
    `Failed steps: ${view.failedSteps.join(", ") || "none"}`,
    `Deterministic: ${view.isDeterministic ? "true" : "false"}`,
    "Read-only: true",
  ].join("\n");
}

export async function runHarnessCommand(
  args: readonly string[],
  options: HarnessCliOptions,
  io: HarnessCliIo,
): Promise<HarnessCliExitCode> {
  const parsed = parseHarnessArguments(args);
  if (parsed.subcommand === "benchmark")
    return runHarnessBenchmarkCommand(
      {
        root: parsed.root,
        json: parsed.json,
        profile: parsed.profile,
        warmupSampleCount: parsed.warmupSampleCount,
        measuredSampleCount: parsed.measuredSampleCount,
        ...(parsed.output !== undefined ? { output: parsed.output } : {}),
      },
      options,
      io,
    );

  const scorecardPath = resolveWithin(parsed.root, parsed.file);
  let scorecard: HarnessScorecard;
  try {
    scorecard = JSON.parse(
      await options.fileSystem.read(scorecardPath),
    ) as HarnessScorecard;
  } catch (error) {
    return invalidScorecard(error, parsed.json, io);
  }

  try {
    if (parsed.subcommand === "inspect") {
      const view = inspectHarnessScorecard(scorecard);
      io.stdout(
        parsed.json ? JSON.stringify(view, null, 2) : formatInspection(view),
      );
    } else {
      const view = replayHarnessScorecard(scorecard, parsed.mode);
      io.stdout(
        parsed.json ? JSON.stringify(view, null, 2) : formatReplay(view),
      );
    }
    return 0;
  } catch (error) {
    return invalidScorecard(error, parsed.json, io);
  }
}
