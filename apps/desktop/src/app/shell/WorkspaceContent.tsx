import "./workspace-content.css";
import type { WorkspaceCompositionModel } from "../workspace/workspace-composition.js";
import {
  renderWorkspaceView,
  workspaceActionsFor,
} from "../view-registry/workspace-view-registry.js";

export interface WorkspaceContentProps {
  readonly model: WorkspaceCompositionModel;
}

export function WorkspaceContent({ model }: WorkspaceContentProps) {
  return renderWorkspaceView(
    model.activeView,
    model,
    workspaceActionsFor(model),
  );
}
