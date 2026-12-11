import {
  createMemoryFileSystem,
  getInteractiveWorkspaceState,
  nodeFileSystem,
  syncLocalWorkspaceState,
} from "@intentloom/application";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { doctorProject } from "../packages/application/src/project-lifecycle/doctor-project.js";
import { inspectProject } from "../packages/application/src/project-lifecycle/project-inspection.js";
import { diffProject } from "../packages/application/src/project-lifecycle/project-plan.js";
import { timelineProject } from "../packages/application/src/project-lifecycle/project-root.js";
import {
  assembleInteractiveWorkspaceState,
  assembleLocalWorkspaceSyncState,
} from "../packages/application/src/workspace/interactive-workspace-read-model.js";
import { listNeutronSubagentTasks } from "../packages/application/src/workspace/legacy-subagent-task-record.js";
import { listWorkspaceConversations } from "../packages/application/src/workspace/workspace-conversation-store.js";
import { root } from "./workspace-read-model-fixtures.js";

vi.mock(
  import("../packages/application/src/workspace/interactive-workspace-read-model.js"),
  () => ({
    assembleInteractiveWorkspaceState:
      vi.fn<typeof assembleInteractiveWorkspaceState>(),
    assembleLocalWorkspaceSyncState:
      vi.fn<typeof assembleLocalWorkspaceSyncState>(),
  }),
);

const explicitFileSystem = createMemoryFileSystem();
const fileSystemCases = [
  { label: "omitted", args: [] as const, expected: nodeFileSystem },
  { label: "undefined", args: [undefined] as const, expected: nodeFileSystem },
  {
    label: "explicit",
    args: [explicitFileSystem] as const,
    expected: explicitFileSystem,
  },
];

describe("Workspace composition bindings", () => {
  beforeEach(() => vi.clearAllMocks());

  it.each(fileSystemCases)(
    "forwards interactive options and the $label filesystem with canonical ports",
    async ({ args, expected }) => {
      const options = { root };
      await getInteractiveWorkspaceState(options, ...args);

      const calls = vi.mocked(assembleInteractiveWorkspaceState).mock.calls;
      expect(calls).toHaveLength(1);
      const [forwardedOptions, fs, ports] = calls[0]!;
      expect(forwardedOptions).toBe(options);
      expect(fs).toBe(expected);
      expect(Object.keys(ports)).toEqual([
        "inspectProject",
        "doctorProject",
        "diffProject",
        "timelineProject",
      ]);
      expect(ports.inspectProject).toBe(inspectProject);
      expect(ports.doctorProject).toBe(doctorProject);
      expect(ports.diffProject).toBe(diffProject);
      expect(ports.timelineProject).toBe(timelineProject);
    },
  );

  it.each(fileSystemCases)(
    "forwards sync options and the $label filesystem with canonical ports",
    async ({ args, expected }) => {
      const options = { root };
      await syncLocalWorkspaceState(options, ...args);

      const calls = vi.mocked(assembleLocalWorkspaceSyncState).mock.calls;
      expect(calls).toHaveLength(1);
      const [forwardedOptions, fs, ports] = calls[0]!;
      expect(forwardedOptions).toBe(options);
      expect(fs).toBe(expected);
      expect(Object.keys(ports)).toEqual([
        "inspectProject",
        "doctorProject",
        "listWorkspaceConversations",
        "listNeutronSubagentTasks",
      ]);
      expect(ports.inspectProject).toBe(inspectProject);
      expect(ports.doctorProject).toBe(doctorProject);
      expect(ports.listWorkspaceConversations).toBe(listWorkspaceConversations);
      expect(ports.listNeutronSubagentTasks).toBe(listNeutronSubagentTasks);
    },
  );
});
