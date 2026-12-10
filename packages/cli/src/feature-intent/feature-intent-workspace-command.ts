import {
  buildFeatureIntentWorkspaceViewModel,
  listFeatureIntentOperations,
  nodeFileSystem,
  prepareFeatureIntentWorkspace,
  type FeatureIntentWorkspaceViewModel,
  type FileSystem,
} from "@intentloom/application";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type FeatureIntentWorkspaceCliCommand =
  "prepare" | "analyze" | "operations";

export async function runFeatureIntentWorkspaceCliCommand(
  command: FeatureIntentWorkspaceCliCommand,
  args: {
    readonly json?: boolean;
    readonly root?: string;
    readonly title?: string;
    readonly summary?: string;
    readonly projectId?: string;
    readonly fs?: FileSystem;
  },
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  if (command === "operations") {
    return jsonResult(
      { operations: listFeatureIntentOperations() },
      json,
      `Operations: ${listFeatureIntentOperations().join(", ")}`,
    );
  }
  if (!args.root) {
    return errorResult(`Error: root is required for ${command}`);
  }
  if (!args.title || !args.summary) {
    return errorResult(`Error: title and summary are required for ${command}`);
  }
  try {
    const overview = await prepareFeatureIntentWorkspace(
      {
        root: args.root,
        title: args.title,
        summary: args.summary,
        ...(args.projectId !== undefined ? { projectId: args.projectId } : {}),
      },
      args.fs ?? nodeFileSystem,
    );
    const viewmodel = buildFeatureIntentWorkspaceViewModel(overview, "ready");
    if (command === "analyze") {
      const analyzePayload = {
        intentId: viewmodel.intentId,
        title: viewmodel.title,
        impactSummary: viewmodel.impactSummary,
        packages: viewmodel.packages,
        publicApiChangeRisk: viewmodel.publicApiChangeRisk,
        assessmentFindingsCount: viewmodel.assessmentFindingsCount,
        debtItemCount: viewmodel.debtItemCount,
        mutationAllowed: viewmodel.mutationAllowed,
      };
      return jsonResult(
        analyzePayload,
        json,
        `${viewmodel.impactSummary}\nMutation allowed: ${viewmodel.mutationAllowed}`,
      );
    }
    return jsonResult(
      viewmodel,
      json,
      renderFeatureIntentWorkspaceText(viewmodel),
    );
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

export function renderFeatureIntentWorkspaceText(
  viewmodel: FeatureIntentWorkspaceViewModel,
): string {
  const lines = [
    `Feature Intent Workspace: ${viewmodel.root}`,
    `Project: ${viewmodel.projectId}`,
    `Intent: ${viewmodel.title}`,
    `Packages: ${viewmodel.packages.join(", ")}`,
    `Public API surfaces: ${viewmodel.publicApiSurfaces.join(", ") || "none"}`,
    `Impact: ${viewmodel.impactSummary}`,
    `Public API change risk: ${viewmodel.publicApiChangeRisk}`,
    `Alternatives: ${viewmodel.alternativeCount}`,
  ];
  for (const alternative of viewmodel.alternatives) {
    const marker = alternative.selected ? " (selected)" : "";
    lines.push(`  - ${alternative.title}${marker}: ${alternative.summary}`);
  }
  lines.push(`Plan steps: ${viewmodel.planStepCount}`);
  for (const step of viewmodel.planSteps) {
    lines.push(`  - ${step.label}`);
  }
  lines.push(
    `Review required: ${viewmodel.reviewRequired}`,
    `Mutation allowed: ${viewmodel.mutationAllowed}`,
    `Execution gate: ${viewmodel.executionGate}`,
    `Surface state: ${viewmodel.surfaceState}`,
  );
  return lines.join("\n");
}
