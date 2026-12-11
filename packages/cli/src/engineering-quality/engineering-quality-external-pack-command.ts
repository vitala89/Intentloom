import type { ExternalQualityPackActivationApproval } from "@intentloom/protocol";
import {
  nodeFileSystem,
  type ExternalSpecializedPackActivationApplyResult,
  type FileSystem,
  activateExternalSpecializedPack,
  previewExternalSpecializedPack,
  applyExternalSpecializedPackActivation,
  buildExternalSpecializedPackApplyViewModel,
  buildExternalSpecializedPackPreviewViewModel,
} from "@intentloom/application";
import type { WorkspaceCommandResult } from "../engineering-workspace/engineering-workspace-command-result.js";
import {
  previewInput,
  resolveApproval,
  resolvePayload,
  type SpecializedPacksExternalCliInput,
} from "./engineering-quality-external-pack-input.js";
import {
  externalSpecializedPackApplyExitCode,
  externalSpecializedPackPreviewExitCode,
  renderExternalSpecializedPackApplyText,
  renderExternalSpecializedPackPreviewText,
} from "./engineering-quality-external-pack-renderer.js";

export type SpecializedPacksExternalCliCommand = "preview" | "activate";

function successResult(
  payload: unknown,
  json: boolean,
  human: string,
  exitCode: number,
): WorkspaceCommandResult {
  return {
    exitCode,
    stdout: json ? JSON.stringify(payload, null, 2) : human,
    stderr: "",
  };
}

function errorResult(message: string): WorkspaceCommandResult {
  return { exitCode: 1, stdout: "", stderr: message };
}

export async function runSpecializedPacksExternalCliCommand(
  command: SpecializedPacksExternalCliCommand,
  args: {
    readonly json?: boolean;
    readonly root?: string;
    readonly manifestFile?: string;
    readonly manifestJson?: string;
    readonly sourceJson?: string;
    readonly approvalFile?: string;
    readonly approvalJson?: string;
    readonly declaredPublisher?: string;
    readonly declaredLicense?: string;
    readonly fs?: FileSystem;
  },
): Promise<WorkspaceCommandResult> {
  const json = args.json ?? false;
  try {
    const payload = await resolvePayload(args, command);
    if (!args.sourceJson) {
      return errorResult("Error: --source-json is required");
    }
    if (!args.declaredPublisher || !args.declaredLicense) {
      return errorResult(
        "Error: --declared-publisher and --declared-license are required",
      );
    }
    const source = JSON.parse(args.sourceJson) as unknown;
    const input: SpecializedPacksExternalCliInput = {
      payload,
      source,
      declaredPublisher: args.declaredPublisher,
      declaredLicense: args.declaredLicense,
    };

    if (command === "preview") {
      const preview = previewExternalSpecializedPack(previewInput(input));
      const viewmodel = buildExternalSpecializedPackPreviewViewModel(preview);
      return successResult(
        viewmodel,
        json,
        renderExternalSpecializedPackPreviewText(viewmodel),
        externalSpecializedPackPreviewExitCode(viewmodel),
      );
    }

    if (!args.root) {
      return errorResult("Error: --root is required for activate");
    }
    const approval = await resolveApproval(args);
    return await runActivation(
      input,
      args.root,
      approval,
      args.fs ?? nodeFileSystem,
      json,
    );
  } catch (error: unknown) {
    return errorResult(error instanceof Error ? error.message : String(error));
  }
}

async function runActivation(
  input: SpecializedPacksExternalCliInput,
  root: string,
  approval: ExternalQualityPackActivationApproval,
  fs: FileSystem,
  json: boolean,
): Promise<WorkspaceCommandResult> {
  try {
    const preview = previewExternalSpecializedPack(previewInput(input));
    const activation = activateExternalSpecializedPack(preview, approval);
    const result = await applyExternalSpecializedPackActivation(
      { root, activation, approval, declaredLicense: input.declaredLicense },
      fs,
    );
    return renderActivation(result, json);
  } catch (error: unknown) {
    return renderActivation(
      {
        status: "denied",
        projectRoot: root,
        extensionId: "unknown",
        digest: sourceField(input.source, "digest"),
        pin: sourceField(input.source, "pin"),
        changedPaths: [],
        writes: 0,
        diagnostics: [error instanceof Error ? error.message : String(error)],
        rollbackAttempted: false,
        rollbackCompleted: true,
        rollbackFailures: [],
      },
      json,
    );
  }
}

function sourceField(source: unknown, key: "digest" | "pin"): string {
  if (typeof source !== "object" || source === null || !(key in source))
    return "";
  const value = (source as Record<string, unknown>)[key];
  return typeof value === "string" ? value : "";
}

function renderActivation(
  result: ExternalSpecializedPackActivationApplyResult,
  json: boolean,
): WorkspaceCommandResult {
  const viewmodel = buildExternalSpecializedPackApplyViewModel(result);
  return successResult(
    viewmodel,
    json,
    renderExternalSpecializedPackApplyText(viewmodel),
    externalSpecializedPackApplyExitCode(viewmodel),
  );
}
