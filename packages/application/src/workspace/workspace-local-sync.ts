import { nodeFileSystem, type FileSystem } from "../host-file-system.js";
import { doctorProject } from "../project-lifecycle/doctor-project.js";
import { inspectProject } from "../project-lifecycle/project-inspection.js";
import {
  assembleLocalWorkspaceSyncState,
  type LocalWorkspaceSyncState,
} from "./interactive-workspace-read-model.js";
import { listNeutronSubagentTasks } from "./legacy-subagent-task-record.js";
import { listWorkspaceConversations } from "./workspace-conversation-store.js";

export async function syncLocalWorkspaceState(
  options: { root: string; projectId?: string },
  fs: FileSystem = nodeFileSystem,
): Promise<LocalWorkspaceSyncState> {
  return assembleLocalWorkspaceSyncState(options, fs, {
    inspectProject,
    doctorProject,
    listWorkspaceConversations,
    listNeutronSubagentTasks,
  });
}
