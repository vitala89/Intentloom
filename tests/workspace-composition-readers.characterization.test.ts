import {
  getInteractiveWorkspaceState,
  syncLocalWorkspaceState,
} from "@intentloom/application";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { listAgentSessions } from "../packages/application/src/agent-session/agent-session.js";
import { doctorProject } from "../packages/application/src/project-lifecycle/doctor-project.js";
import { inspectProject } from "../packages/application/src/project-lifecycle/project-inspection.js";
import { diffProject } from "../packages/application/src/project-lifecycle/project-plan.js";
import { timelineProject } from "../packages/application/src/project-lifecycle/project-root.js";
import { runContinuousSecurityAudit } from "../packages/application/src/security/continuous-security-audit.js";
import { getSecurityAuditReport } from "../packages/application/src/security/security-audit-report-store.js";
import { listNeutronSubagentTasks } from "../packages/application/src/workspace/legacy-subagent-task-record.js";
import { listWorkspaceConversations } from "../packages/application/src/workspace/workspace-conversation-store.js";
import {
  auditReport,
  observedFileSystem,
  root,
  views,
  writeAudit,
} from "./workspace-read-model-fixtures.js";

vi.mock(import("../packages/application/src/agent-session/agent-session.js"), {
  spy: true,
});
vi.mock(
  import("../packages/application/src/project-lifecycle/doctor-project.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/project-lifecycle/project-inspection.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/project-lifecycle/project-plan.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/project-lifecycle/project-root.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/security/continuous-security-audit.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/security/security-audit-report-store.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/workspace/legacy-subagent-task-record.js"),
  {
    spy: true,
  },
);
vi.mock(
  import("../packages/application/src/workspace/workspace-conversation-store.js"),
  {
    spy: true,
  },
);

describe("Workspace composition readers", () => {
  beforeEach(() => vi.resetAllMocks());

  it.each(views)("returns the requested %s view", async (activeView) => {
    const { fs } = observedFileSystem();
    await expect(
      getInteractiveWorkspaceState(
        { root, projectId: "chosen-project", activeView },
        fs,
      ),
    ).resolves.toMatchObject({ activeView, projectId: "chosen-project" });
  });

  it("uses the inspect view and local project defaults", async () => {
    const { fs } = observedFileSystem();
    await expect(
      getInteractiveWorkspaceState({ root }, fs),
    ).resolves.toMatchObject({
      activeView: "inspect",
      projectId: "project-local",
    });
    await expect(syncLocalWorkspaceState({ root }, fs)).resolves.toMatchObject({
      projectId: "project-local",
    });
  });

  const failureCases = [
    {
      reader: "inspection",
      fail: (error: Error) =>
        vi.mocked(inspectProject).mockRejectedValueOnce(error),
      fallback: { inspect: null },
    },
    {
      reader: "diff",
      fail: (error: Error) =>
        vi.mocked(diffProject).mockRejectedValueOnce(error),
      fallback: { diff: null },
    },
    {
      reader: "timeline",
      fail: (error: Error) =>
        vi.mocked(timelineProject).mockRejectedValueOnce(error),
      fallback: { timeline: null },
    },
    {
      reader: "stored audit",
      fail: (error: Error) =>
        vi.mocked(getSecurityAuditReport).mockRejectedValueOnce(error),
      fallback: { auditReport: null },
    },
    {
      reader: "sessions",
      fail: (error: Error) =>
        vi.mocked(listAgentSessions).mockRejectedValueOnce(error),
      fallback: { sessions: [] },
    },
  ];

  it.each(failureCases)(
    "returns an interactive fallback if $reader rejects",
    async ({ reader, fail, fallback }) => {
      const { fs } = observedFileSystem();
      fail(new Error(reader));
      await expect(
        getInteractiveWorkspaceState({ root }, fs),
      ).resolves.toMatchObject(fallback);
    },
  );

  it("propagates the doctor's original error in the interactive reader", async () => {
    const { fs } = observedFileSystem();
    const error = new Error("doctor failed");
    vi.mocked(doctorProject).mockRejectedValueOnce(error);
    await expect(getInteractiveWorkspaceState({ root }, fs)).rejects.toBe(
      error,
    );
  });

  it("stops syncing before doctor, audit, conversations, and tasks when inspection rejects", async () => {
    const { fs } = observedFileSystem();
    const error = new Error("inspection failed");
    vi.mocked(inspectProject).mockRejectedValueOnce(error);

    await expect(syncLocalWorkspaceState({ root }, fs)).rejects.toBe(error);
    expect(doctorProject).not.toHaveBeenCalled();
    expect(getSecurityAuditReport).not.toHaveBeenCalled();
    expect(listWorkspaceConversations).not.toHaveBeenCalled();
    expect(listNeutronSubagentTasks).not.toHaveBeenCalled();
  });

  it("stops syncing after inspection and doctor when the stored audit read rejects", async () => {
    const { fs } = observedFileSystem();
    const error = new Error("audit read failed");
    vi.mocked(getSecurityAuditReport).mockRejectedValueOnce(error);

    await expect(syncLocalWorkspaceState({ root }, fs)).rejects.toBe(error);
    expect(inspectProject).toHaveBeenCalledBefore(vi.mocked(doctorProject));
    expect(doctorProject).toHaveBeenCalledBefore(
      vi.mocked(getSecurityAuditReport),
    );
    expect(listWorkspaceConversations).not.toHaveBeenCalled();
    expect(listNeutronSubagentTasks).not.toHaveBeenCalled();
  });

  it("reads a stored zero score without running an audit or mutating the injected filesystem", async () => {
    const { fs, calls } = observedFileSystem();
    await writeAudit(fs, 0);
    const before = {
      write: calls.write,
      mkdir: calls.mkdir,
      remove: calls.remove,
    };
    expect(before).toEqual({ write: 1, mkdir: 0, remove: 0 });

    const interactive = await getInteractiveWorkspaceState({ root }, fs);
    expect(interactive.auditReport).toEqual(auditReport(0));
    expect(getSecurityAuditReport).toHaveBeenCalledExactlyOnceWith(
      { root },
      fs,
    );
    expect(runContinuousSecurityAudit).not.toHaveBeenCalled();
    expect(calls).toMatchObject(before);

    vi.mocked(getSecurityAuditReport).mockClear();
    const synced = await syncLocalWorkspaceState({ root }, fs);
    expect(synced.securityScore).toBe(0);
    expect(getSecurityAuditReport).toHaveBeenCalledExactlyOnceWith(
      { root },
      fs,
    );
    expect(runContinuousSecurityAudit).not.toHaveBeenCalled();
    expect(calls).toMatchObject(before);
  });
});
