export type WorkspaceBlueprintTier = "minimal" | "recommended" | "extensible";
export type WorkspaceEffort = "low" | "medium" | "high";

export interface ParsedWorkspaceFlags {
  readonly json: boolean;
  readonly root?: string;
  readonly idea?: string;
  readonly sessionId?: string;
  readonly workshopId?: string;
  readonly inceptionSessionId?: string;
  readonly pendingOnly: boolean;
  readonly jsonInput?: string;
  readonly effort?: WorkspaceEffort;
  readonly turnIndex?: number;
  readonly modelProfile?: string;
  readonly tier?: WorkspaceBlueprintTier;
  readonly leftTier?: WorkspaceBlueprintTier;
  readonly rightTier?: WorkspaceBlueprintTier;
  readonly approver?: string;
}

export interface WorkspaceFlagParseState {
  json: boolean;
  pendingOnly: boolean;
  root: string | undefined;
  idea: string | undefined;
  sessionId: string | undefined;
  workshopId: string | undefined;
  inceptionSessionId: string | undefined;
  jsonInput: string | undefined;
  effort: WorkspaceEffort | undefined;
  turnIndex: number | undefined;
  modelProfile: string | undefined;
  tier: WorkspaceBlueprintTier | undefined;
  leftTier: WorkspaceBlueprintTier | undefined;
  rightTier: WorkspaceBlueprintTier | undefined;
  approver: string | undefined;
}

export function createWorkspaceFlagParseState(): WorkspaceFlagParseState {
  return {
    json: false,
    pendingOnly: false,
    root: undefined,
    idea: undefined,
    sessionId: undefined,
    workshopId: undefined,
    inceptionSessionId: undefined,
    jsonInput: undefined,
    effort: undefined,
    turnIndex: undefined,
    modelProfile: undefined,
    tier: undefined,
    leftTier: undefined,
    rightTier: undefined,
    approver: undefined,
  };
}
