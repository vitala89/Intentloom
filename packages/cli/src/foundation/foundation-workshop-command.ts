import type {
  FoundationAnswer,
  FoundationDiscoveryEffort,
  FoundationBlueprintTier,
} from "@intentloom/protocol";
import {
  createFoundationWorkshop,
  deleteFoundationWorkshop,
  evaluateFoundationWorkshopReadiness,
  exportFoundationWorkshopJson,
  getFoundationWorkshopViewmodel,
  identifyFoundationWorkshopConflicts,
  listFoundationQuestions,
  recordFoundationWorkshopAnswer,
  summarizeFoundationUnderstandingViewmodel,
} from "@intentloom/application";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";
import {
  runFoundationDiscoveryCommand,
  type FoundationDiscoveryCommand,
} from "./foundation-discovery-command.js";
import {
  runFoundationBlueprintCommand,
  type FoundationBlueprintCommand,
} from "./foundation-blueprint-operation.js";

type FoundationWorkshopCommand =
  | "get"
  | "questions"
  | "answer"
  | "summarize"
  | "conflicts"
  | "readiness"
  | "export"
  | "delete";

export type FoundationCliCommand =
  | "start"
  | FoundationWorkshopCommand
  | FoundationDiscoveryCommand
  | FoundationBlueprintCommand;

interface FoundationCommandOptions {
  readonly json?: boolean;
  readonly root?: string;
  readonly idea?: string;
  readonly workshopId?: string;
  readonly answer?: FoundationAnswer;
  readonly pendingOnly?: boolean;
  readonly inceptionSessionId?: string;
  readonly effort?: FoundationDiscoveryEffort;
  readonly turnIndex?: number;
  readonly modelProfile?: string;
  readonly tier?: FoundationBlueprintTier;
  readonly leftTier?: FoundationBlueprintTier;
  readonly rightTier?: FoundationBlueprintTier;
  readonly approver?: string;
}

export async function runFoundationCliCommand(
  command: FoundationCliCommand,
  args: FoundationCommandOptions,
): Promise<WorkspaceCommandResult> {
  const { workshopId } = args;
  const json = args.json ?? false;
  try {
    switch (command) {
      case "start":
        return startFoundationWorkshop(args, json);
      case "blueprint-propose":
      case "blueprint-compare":
      case "blueprint-approve":
      case "blueprint-revoke":
        return runFoundationBlueprintCommand(command, args);
    }
    if (!workshopId) {
      return errorResult(`Error: workshopId is required for '${command}'`);
    }
    if (command === "discover-questions" || command === "discover-turn") {
      return await runFoundationDiscoveryCommand(command, workshopId, args);
    }
    return runWorkshopCommand(command, workshopId, args, json);
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

function startFoundationWorkshop(
  args: FoundationCommandOptions,
  json: boolean,
): WorkspaceCommandResult {
  if (!args.root || !args.idea) {
    return errorResult("Error: root and idea are required for start");
  }
  const workshop = createFoundationWorkshop({
    root: args.root,
    idea: args.idea,
    ...(args.inceptionSessionId !== undefined
      ? { inceptionSessionId: args.inceptionSessionId }
      : {}),
  });
  const viewmodel = getFoundationWorkshopViewmodel(workshop.id);
  return jsonResult(
    viewmodel,
    json,
    `Foundation workshop ${workshop.id} created for ${workshop.root}`,
  );
}

function runWorkshopCommand(
  command: FoundationWorkshopCommand,
  workshopId: string,
  args: FoundationCommandOptions,
  json: boolean,
): WorkspaceCommandResult {
  if (command === "get") {
    return jsonResult(
      getFoundationWorkshopViewmodel(workshopId),
      json,
      `Foundation workshop ${workshopId}`,
    );
  }

  if (command === "questions") {
    const list =
      args.pendingOnly === true
        ? listFoundationQuestions(workshopId, { pendingOnly: true })
        : listFoundationQuestions(workshopId);
    return jsonResult(
      list,
      json,
      `Questions for ${workshopId}: ${list.questions.length} listed, ${list.pendingQuestionIds.length} pending`,
    );
  }

  if (command === "answer") {
    if (!args.answer) {
      return errorResult("Error: answer payload is required for answer");
    }
    const workshop = recordFoundationWorkshopAnswer(workshopId, args.answer);
    return jsonResult(
      getFoundationWorkshopViewmodel(workshop.id),
      json,
      `Recorded answer for ${workshopId}`,
    );
  }

  if (command === "summarize") {
    return jsonResult(
      summarizeFoundationUnderstandingViewmodel(workshopId),
      json,
      `Understanding summary for ${workshopId}`,
    );
  }

  if (command === "conflicts") {
    return jsonResult(
      identifyFoundationWorkshopConflicts(workshopId),
      json,
      `Conflicts for ${workshopId}`,
    );
  }

  if (command === "readiness") {
    return jsonResult(
      evaluateFoundationWorkshopReadiness(workshopId),
      json,
      `Readiness for ${workshopId}`,
    );
  }

  if (command === "export") {
    return jsonResult(
      exportFoundationWorkshopJson(workshopId),
      json,
      `Exported ${workshopId}`,
    );
  }

  if (command === "delete") {
    return jsonResult(
      deleteFoundationWorkshop(workshopId),
      json,
      `Deleted ${workshopId}`,
    );
  }

  return errorResult(`Unknown command: '${command}'`);
}
