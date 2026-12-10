import {
  buildExistingProjectWorkspaceViewModel,
  listExistingProjectScanScopes,
  nodeFileSystem,
  prepareExistingProjectWorkspace,
  type ExistingProjectWorkspaceViewModel,
  type FileSystem,
} from "@intentloom/application";
import type { ExistingProjectScanScope } from "@intentloom/protocol";
import {
  workspaceCommandError as errorResult,
  workspaceCommandOutput as jsonResult,
  type WorkspaceCommandResult,
} from "../engineering-workspace/engineering-workspace-command-result.js";

export type ExistingProjectWorkspaceCliCommand = "prepare" | "scopes";

function parseScope(value: string | undefined): ExistingProjectScanScope {
  if (value === undefined) return "standard";
  if (value === "quick" || value === "standard" || value === "deep") {
    return value;
  }
  throw new Error("scope must be quick, standard, or deep");
}

export async function runExistingProjectWorkspaceCliCommand(
  command: ExistingProjectWorkspaceCliCommand,
  args: {
    readonly json?: boolean;
    readonly root?: string;
    readonly projectId?: string;
    readonly scope?: string;
    readonly fs?: FileSystem;
  },
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  if (command === "scopes") {
    return jsonResult(
      { scopes: listExistingProjectScanScopes() },
      json,
      `Scan scopes: ${listExistingProjectScanScopes().join(", ")}`,
    );
  }
  if (!args.root) {
    return errorResult("Error: root is required for prepare");
  }
  try {
    const overview = await prepareExistingProjectWorkspace(
      {
        root: args.root,
        ...(args.projectId !== undefined ? { projectId: args.projectId } : {}),
        scope: parseScope(args.scope),
      },
      args.fs ?? nodeFileSystem,
    );
    const viewmodel = buildExistingProjectWorkspaceViewModel(overview, "ready");
    return jsonResult(
      viewmodel,
      json,
      renderExistingProjectWorkspaceText(viewmodel),
    );
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

export function renderExistingProjectWorkspaceText(
  viewmodel: ExistingProjectWorkspaceViewModel,
): string {
  const lines = [
    `Existing Project Workspace: ${viewmodel.root}`,
    `Project: ${viewmodel.projectId}`,
    `Scope: ${viewmodel.scope}`,
    `Profile: ${viewmodel.profile} (${viewmodel.readiness})`,
    `Inspect findings: ${viewmodel.inspectFindingCount}`,
    `Adoption operations: ${viewmodel.adoptionOperationCount}`,
    `Specialized candidates: ${viewmodel.specializedCandidateCount}`,
    `Compatible packs: ${viewmodel.compatiblePackIds.join(", ") || "none"}`,
    `Doctor findings: ${viewmodel.doctorFindingCount}`,
    `Assessment findings: ${viewmodel.assessmentFindingsCount}`,
    `Recommendations: ${viewmodel.recommendationsCount}`,
    `Surface state: ${viewmodel.surfaceState}`,
    "Flow:",
  ];
  for (const step of viewmodel.flowSteps) {
    lines.push(`  - ${step.label}: ${step.status}`);
  }
  return lines.join("\n");
}
