import { nodeFileSystem } from "@intentloom/application";
import { runAdoptCommand } from "../commands/adopt/adopt-command.js";
import { runCheckpointCommand } from "../commands/checkpoint/checkpoint-command.js";
import { runCleanCommand } from "../commands/clean/clean-command.js";
import { runConformanceCommand } from "../commands/conformance/conformance-command.js";
import { runContextCommand } from "../commands/context/context-command.js";
import { runDelegateCommand } from "../commands/delegate/delegate-command.js";
import { runDiffCommand } from "../commands/diff/diff-command.js";
import { runDoctorCommand } from "../commands/doctor/doctor-command.js";
import { runEvaluateCommand } from "../commands/evaluate/evaluate-command.js";
import { runEvidenceCommand } from "../commands/evidence/evidence-command.js";
import { runHarnessCommand } from "../commands/harness/harness-command.js";
import { runInitCommand } from "../commands/init/init-command.js";
import { runInspectCommand } from "../commands/inspect/inspect-command.js";
import { runMemoryCommand } from "../commands/memory/memory-command.js";
import { runNeutronCommand } from "../commands/neutron/neutron-command.js";
import { runPlanCommand } from "../commands/plan/plan-command.js";
import { runProfileCommand } from "../commands/profile/profile-command.js";
import { runProposalCommand } from "../commands/proposal/proposal-command.js";
import { runRankCommand } from "../commands/rank/rank-command.js";
import { runSecurityCommand } from "../commands/security/security-command.js";
import { runSessionCommand } from "../commands/session/session-command.js";
import { runSkillCommand } from "../commands/skill/skill-command.js";
import { runSummaryCommand } from "../commands/summary/summary-command.js";
import { runSyncCommand } from "../commands/sync/sync-command.js";
import { runTimelineCommand } from "../commands/timeline/timeline-command.js";
import { runUiCommand } from "../commands/ui/ui-command.js";
import { runUpdateCommand } from "../commands/update/update-command.js";
import { runWorkspaceCommand } from "../commands/workspace/workspace-command.js";
import { CliUsageError } from "../project/project-metadata.js";
import type {
  CliDependencies,
  CliExitCode,
  CliIo,
} from "./dispatch-contracts.js";
import { mapCliDispatchError } from "./dispatch-error.js";
import { resolveCliHelpOrVersion } from "./dispatch-help.js";
import { usage } from "./dispatch-usage.js";

export type { CliDependencies, CliExitCode, CliIo };

export async function runCli(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode> {
  const helpOrVersion = resolveCliHelpOrVersion(args, io);
  if (helpOrVersion !== undefined) {
    return helpOrVersion;
  }
  try {
    const prefix = await routeHarnessOrEvidenceCommand(args, dependencies, io);
    if (prefix !== undefined) {
      return prefix;
    }
    const inspection = routeUnawaitedInspectionCommand(args, dependencies, io);
    if (inspection !== undefined) {
      return inspection;
    }
    const workspace = await routeWorkspaceSessionCommand(
      args,
      dependencies,
      io,
    );
    if (workspace !== undefined) {
      return workspace;
    }
    const mutation = await routeProjectMutationCommand(args, dependencies, io);
    if (mutation !== undefined) {
      return mutation;
    }
    const learning = await routeLearningWorkflowCommand(args, dependencies, io);
    if (learning !== undefined) {
      return learning;
    }
    const delegation = await routeDelegationCommand(args, dependencies, io);
    if (delegation !== undefined) {
      return delegation;
    }
    throw new CliUsageError(usage);
  } catch (error) {
    return mapCliDispatchError(error, args, io);
  }
}

async function routeHarnessOrEvidenceCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode | undefined> {
  if (args[0] === "harness") {
    return await runHarnessCommand(
      args,
      { fileSystem: dependencies.fileSystem ?? nodeFileSystem },
      io,
    );
  }
  if (args[0] === "evidence") {
    return await runEvidenceCommand(args, io);
  }
  return undefined;
}

function routeUnawaitedInspectionCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): CliExitCode | Promise<CliExitCode> | undefined {
  if (args[0] === "clean") {
    return runCleanCommand(args, dependencies, io);
  }
  if (args[0] === "inspect") {
    return runInspectCommand(args, dependencies, io);
  }
  if (args[0] === "timeline") {
    return runTimelineCommand(args, {}, io);
  }
  if (args[0] === "conformance") {
    return runConformanceCommand(args, dependencies, io);
  }
  if (args[0] === "doctor") {
    return runDoctorCommand(args, dependencies, io);
  }
  if (args[0] === "ui") {
    return runUiCommand(args, dependencies, io);
  }
  return undefined;
}

async function routeWorkspaceSessionCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode | undefined> {
  if (args[0] === "workspace") {
    return await runWorkspaceCommand(args, dependencies, io);
  }
  if (args[0] === "neutron") {
    return await runNeutronCommand(args, dependencies, io);
  }
  if (args[0] === "memory") {
    return await runMemoryCommand(args, dependencies, io);
  }
  if (args[0] === "session") {
    return await runSessionCommand(args, dependencies, io);
  }
  if (args[0] === "security") {
    return await runSecurityCommand(args, dependencies, io);
  }
  return undefined;
}

async function routeProjectMutationCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode | undefined> {
  if (args[0] === "diff") return await runDiffCommand(args, dependencies, io);
  if (args[0] === "plan") return await runPlanCommand(args, dependencies, io);
  if (args[0] === "init") return await runInitCommand(args, dependencies, io);
  if (args[0] === "sync") return await runSyncCommand(args, dependencies, io);
  if (args[0] === "adopt") {
    return await runAdoptCommand(args, dependencies, io);
  }
  return undefined;
}

async function routeLearningWorkflowCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode | undefined> {
  if (args[0] === "update") {
    return await runUpdateCommand(args, dependencies, io);
  }
  if (args[0] === "summary") {
    return await runSummaryCommand(args, dependencies, io);
  }
  if (args[0] === "skill") {
    return await runSkillCommand(args, dependencies, io);
  }
  if (args[0] === "proposal") {
    return await runProposalCommand(args, dependencies, io);
  }
  if (args[0] === "evaluate") {
    return await runEvaluateCommand(args, dependencies, io);
  }
  return undefined;
}

async function routeDelegationCommand(
  args: readonly string[],
  dependencies: CliDependencies,
  io: CliIo,
): Promise<CliExitCode | undefined> {
  if (args[0] === "checkpoint") {
    return await runCheckpointCommand(args, dependencies, io);
  }
  if (args[0] === "profile") {
    return await runProfileCommand(args, dependencies, io);
  }
  if (args[0] === "delegate") {
    return await runDelegateCommand(args, dependencies, io);
  }
  if (args[0] === "rank") return await runRankCommand(args, dependencies, io);
  if (args[0] === "context") {
    return await runContextCommand(args, dependencies, io);
  }
  return undefined;
}
