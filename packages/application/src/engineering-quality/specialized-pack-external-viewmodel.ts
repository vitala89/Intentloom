import type { ExternalSpecializedPackPreview } from "./specialized-pack-external-lifecycle.js";
import type { ExternalSpecializedPackActivationApplyResult } from "./specialized-pack-external-apply.js";

export interface ExternalSpecializedPackPreviewViewModel {
  readonly status: ExternalSpecializedPackPreview["status"];
  readonly packId: string;
  readonly version: string;
  readonly name: string;
  readonly publisher: string;
  readonly declaredLicense: string;
  readonly source: ExternalSpecializedPackPreview["source"];
  readonly digest: string;
  readonly trustLevel: string;
  readonly compatible: boolean;
  readonly extensionPlanStatus: string;
  readonly diagnostics: readonly string[];
  readonly activationRequiresApproval: true;
}

export interface ExternalSpecializedPackApplyViewModel {
  readonly status: ExternalSpecializedPackActivationApplyResult["status"];
  readonly projectRoot: string;
  readonly packId: string;
  readonly digest: string;
  readonly pin: string;
  readonly changedPaths: readonly string[];
  readonly writes: number;
  readonly diagnostics: readonly string[];
  readonly rollbackAttempted: boolean;
  readonly rollbackCompleted: boolean;
  readonly rollbackFailures: readonly string[];
}

export function buildExternalSpecializedPackPreviewViewModel(
  preview: ExternalSpecializedPackPreview,
): ExternalSpecializedPackPreviewViewModel {
  return {
    status: preview.status,
    packId: preview.manifest.id,
    version: preview.manifest.version,
    name: preview.manifest.name,
    publisher: preview.manifest.publisher,
    declaredLicense: preview.declaredLicense,
    source: preview.source,
    digest: preview.digest,
    trustLevel: preview.trustState.trustLevel,
    compatible: preview.compatible,
    extensionPlanStatus: preview.extensionPlan.status,
    diagnostics: [...preview.diagnostics],
    activationRequiresApproval: true,
  };
}

export function buildExternalSpecializedPackApplyViewModel(
  result: ExternalSpecializedPackActivationApplyResult,
): ExternalSpecializedPackApplyViewModel {
  return {
    status: result.status,
    projectRoot: result.projectRoot,
    packId: result.extensionId,
    digest: result.digest,
    pin: result.pin,
    changedPaths: [...result.changedPaths],
    writes: result.writes,
    diagnostics: [...result.diagnostics],
    rollbackAttempted: result.rollbackAttempted,
    rollbackCompleted: result.rollbackCompleted,
    rollbackFailures: [...result.rollbackFailures],
  };
}
