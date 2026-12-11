import {
  parseConformanceArguments,
  conformanceUsage,
} from "./conformance-parse.js";
import { nodeFileSystem, type FileSystem } from "@intentloom/application";
import { resolveWithin } from "@intentloom/core";
import { collectGitEvidence } from "@intentloom/evidence-git";
import {
  evaluateEngineeringConformance,
  type EngineeringWorkflowPolicy,
  type GenericTimeline,
} from "@intentloom/evidence-analysis";
import { formatEngineeringConformanceHuman } from "../../output/output-formatters.js";

export type ConformanceCliExitCode = 0 | 2 | 3;

export interface ConformanceCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface ConformanceCliDependencies {
  readonly fileSystem?: FileSystem;
}

export const defaultEngineeringPolicy: EngineeringWorkflowPolicy = {
  schemaVersion: "1",
  policyId: "policy:default-engineering-conformance",
  description: "Default Intentloom engineering workflow policy",
  rules: [
    {
      ruleId: "rule:require-commit-evidence",
      caseType: "pull-request",
      severity: "error",
      title: "Commit Evidence Presence",
      condition: {
        type: "required-activity",
        activity: "commit",
      },
      remediation: {
        summary: "Pull request workflow timeline must contain commit evidence.",
        actionableSteps: [
          "Ensure local Git history contains commits on the topic branch.",
        ],
      },
    },
    {
      ruleId: "rule:require-release-evidence",
      caseType: "release",
      severity: "error",
      title: "Release Evidence Presence",
      condition: {
        type: "required-activity",
        activity: "commit",
      },
      remediation: {
        summary: "Release workflow timeline must contain commit evidence.",
        actionableSteps: [
          "Ensure Git tags and release commits exist in the repository.",
        ],
      },
    },
  ],
};

export async function runConformanceCommand(
  args: readonly string[],
  dependencies: ConformanceCliDependencies,
  io: ConformanceCliIo,
): Promise<ConformanceCliExitCode> {
  try {
    const parsed = parseConformanceArguments(args);
    const fileSystem = dependencies.fileSystem ?? nodeFileSystem;

    let policy: EngineeringWorkflowPolicy;
    if (parsed.policyFile) {
      policy = JSON.parse(
        await fileSystem.read(resolveWithin(parsed.root, parsed.policyFile)),
      );
    } else {
      policy = defaultEngineeringPolicy;
    }

    let timeline: GenericTimeline;
    if (parsed.timelineFile) {
      timeline = JSON.parse(
        await fileSystem.read(resolveWithin(parsed.root, parsed.timelineFile)),
      );
    } else {
      const rawGit = await collectGitEvidence({ root: parsed.root });
      timeline = {
        caseType: parsed.caseType,
        caseId: parsed.caseId,
        events: rawGit.commits.map((commit) => ({
          activity: "commit",
          source: "git",
          sourceId: commit.id,
          timestamp: new Date(commit.timestamp * 1000).toISOString(),
          commitIds: [commit.id],
        })),
      };
    }

    const report = evaluateEngineeringConformance(timeline, policy);
    io.stdout(
      parsed.json
        ? JSON.stringify(report, null, 2)
        : formatEngineeringConformanceHuman(report),
    );
    return report.summary.violations > 0 || report.summary.missingEvidence > 0
      ? 3
      : 0;
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : conformanceUsage);
    return 2;
  }
}
