import type {
  AgentSessionItem,
  ContinuousSecurityAuditReport,
} from "@intentloom/protocol";
import { nodeFileSystem, type FileSystem } from "../host-file-system.js";
import type { Plan } from "../project-change.js";
import { doctorProject } from "../project-lifecycle/doctor-project.js";
import { inspectProject } from "../project-lifecycle/project-inspection.js";
import type {
  DoctorFinding,
  ProjectInspection,
} from "../project-lifecycle/project-lifecycle-contracts.js";
import { diffProject } from "../project-lifecycle/project-plan.js";
import {
  timelineProject,
  type ProjectTimeline,
} from "../project-lifecycle/project-root.js";
import { assembleInteractiveWorkspaceState } from "./interactive-workspace-read-model.js";

export interface InteractiveWorkspaceState {
  readonly projectId: string;
  readonly root: string;
  readonly activeView:
    | "inspect"
    | "doctor"
    | "diff"
    | "timeline"
    | "health"
    | "security"
    | "sessions";
  readonly inspect: ProjectInspection | null;
  readonly findings: readonly DoctorFinding[];
  readonly diff: Plan | null;
  readonly timeline: ProjectTimeline | null;
  readonly auditReport: ContinuousSecurityAuditReport | null;
  readonly sessions: readonly AgentSessionItem[];
  readonly generatedAt: string;
}

export async function getInteractiveWorkspaceState(
  options: {
    root: string;
    projectId?: string;
    activeView?:
      | "inspect"
      | "doctor"
      | "diff"
      | "timeline"
      | "health"
      | "security"
      | "sessions";
  },
  fs: FileSystem = nodeFileSystem,
): Promise<InteractiveWorkspaceState> {
  return assembleInteractiveWorkspaceState(options, fs, {
    inspectProject,
    doctorProject,
    diffProject,
    timelineProject,
  });
}
