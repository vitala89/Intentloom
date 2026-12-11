import { parseTimelineArguments, timelineUsage } from "./timeline-parse.js";
import {
  collectGitEvidence,
  createReleaseTimeline,
} from "@intentloom/evidence-git";
import { formatTimeline } from "../../output/output-formatters.js";

export type TimelineCliExitCode = 0 | 2 | 3;

export interface TimelineCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export async function runTimelineCommand(
  args: readonly string[],
  _dependencies: Record<string, never>,
  io: TimelineCliIo,
): Promise<TimelineCliExitCode> {
  try {
    const parsed = parseTimelineArguments(args);
    const evidence = await collectGitEvidence({ root: parsed.root });
    const timeline = createReleaseTimeline(parsed.caseId, evidence);
    io.stdout(
      parsed.json
        ? JSON.stringify(timeline, null, 2)
        : formatTimeline(timeline),
    );
    return timeline.quality === "unavailable" ? 3 : 0;
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : timelineUsage);
    return 2;
  }
}
