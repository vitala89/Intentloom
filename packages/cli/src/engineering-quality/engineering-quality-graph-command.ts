import {
  acquireNxGraphSnapshot,
  createGraphSnapshotFromTypeScriptWorkspace,
  detectNxWorkspace,
  resolveNxAffectedProjects,
} from "@intentloom/application";
import type { NxWorkspaceMetadata } from "@intentloom/protocol";
import type { WorkspaceCommandResult } from "../engineering-workspace/engineering-workspace-command-result.js";

export function runGraphCliCommand(
  command: "detect" | "inspect" | "affected",
  args: {
    readonly json?: boolean;
    readonly workspaceRoot?: string;
    readonly files?: readonly string[];
    readonly providerKind?: "typescript-workspace" | "nx-workspace";
    readonly nxMetadata?: NxWorkspaceMetadata;
    readonly changedPaths?: readonly string[];
  },
): WorkspaceCommandResult {
  const json = args.json ?? false;

  if (command === "detect") {
    const res = detectNxWorkspace({
      workspaceRoot: args.workspaceRoot ?? "/workspace",
      files: args.files ?? [],
    });
    const stdout = json
      ? JSON.stringify(res, null, 2)
      : `Nx Detected: ${res.detected} (${res.acquisitionMode})`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "inspect") {
    const providerKind = args.providerKind ?? "nx-workspace";
    if (providerKind === "nx-workspace" && args.nxMetadata) {
      const snapshot = acquireNxGraphSnapshot(args.nxMetadata);
      const stdout = json
        ? JSON.stringify(snapshot, null, 2)
        : `Graph Snapshot: ${snapshot.snapshotId} (${snapshot.nodes.length} nodes)`;
      return { exitCode: 0, stdout, stderr: "" };
    }
    const tsSnapshot = createGraphSnapshotFromTypeScriptWorkspace({
      projectRoot: args.workspaceRoot ?? "/workspace",
      packages: [{ name: "core", path: "packages/core" }],
    });
    const stdout = json
      ? JSON.stringify(tsSnapshot, null, 2)
      : `TS Graph Snapshot: ${tsSnapshot.snapshotId} (${tsSnapshot.nodes.length} nodes)`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  if (command === "affected") {
    if (!args.nxMetadata || !args.changedPaths) {
      return {
        exitCode: 1,
        stdout: "",
        stderr: "Error: nxMetadata and changedPaths required for affected",
      };
    }
    const affected = resolveNxAffectedProjects(
      args.nxMetadata,
      args.changedPaths,
    );
    const stdout = json
      ? JSON.stringify(affected, null, 2)
      : `Affected Projects: ${affected.join(", ")}`;
    return { exitCode: 0, stdout, stderr: "" };
  }

  return { exitCode: 1, stdout: "", stderr: `Unknown command: '${command}'` };
}
