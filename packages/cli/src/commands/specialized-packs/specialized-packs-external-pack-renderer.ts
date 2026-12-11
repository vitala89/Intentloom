import {
  type ExternalSpecializedPackApplyViewModel,
  type ExternalSpecializedPackPreviewViewModel,
} from "@intentloom/application";

export function renderExternalSpecializedPackPreviewText(
  viewmodel: ExternalSpecializedPackPreviewViewModel,
): string {
  const lines = [
    "External specialized pack",
    `Pack: ${viewmodel.packId} (${viewmodel.name})`,
    `Version: ${viewmodel.version}`,
    `Publisher: ${viewmodel.publisher}`,
    `Source: ${viewmodel.source.kind} ${viewmodel.source.locator}`,
    `Pin: ${viewmodel.source.pin}`,
    `Digest: ${viewmodel.digest}`,
    `Trust: ${viewmodel.trustLevel}`,
    `Compatibility: ${viewmodel.compatible ? "compatible" : "not compatible"}`,
    `Preview status: ${viewmodel.status}`,
  ];
  if (viewmodel.diagnostics.length > 0) {
    lines.push(`Diagnostics: ${viewmodel.diagnostics.join("; ")}`);
  }
  if (viewmodel.status === "ready-for-review") {
    lines.push("Activation requires explicit approval.");
  }
  return lines.join("\n");
}

export function renderExternalSpecializedPackApplyText(
  viewmodel: ExternalSpecializedPackApplyViewModel,
): string {
  if (viewmodel.status === "applied") {
    const lockPath = viewmodel.changedPaths[0] ?? ".aif/extension-lock.json";
    return ["Applied", `Project lock updated: ${lockPath}`].join("\n");
  }
  if (viewmodel.status === "already-applied") {
    return ["Already applied", "No project files changed."].join("\n");
  }
  if (viewmodel.status === "conflict") {
    return [
      "Conflict",
      "The same pack id is pinned differently in .aif/extension-lock.json.",
      "External specialized-pack update semantics are not implemented yet.",
      ...(viewmodel.diagnostics.length > 0
        ? [`Diagnostics: ${viewmodel.diagnostics.join("; ")}`]
        : []),
    ].join("\n");
  }
  if (viewmodel.status === "denied") {
    return [
      "Denied",
      ...(viewmodel.diagnostics.length > 0
        ? [`Diagnostics: ${viewmodel.diagnostics.join("; ")}`]
        : ["Activation was denied."]),
    ].join("\n");
  }
  return [
    "Failed",
    ...(viewmodel.diagnostics.length > 0
      ? [`Diagnostics: ${viewmodel.diagnostics.join("; ")}`]
      : ["Activation failed."]),
    viewmodel.rollbackAttempted
      ? `Rollback completed: ${viewmodel.rollbackCompleted ? "yes" : "no"}`
      : "",
  ]
    .filter((line) => line.length > 0)
    .join("\n");
}

export function externalSpecializedPackPreviewExitCode(
  viewmodel: ExternalSpecializedPackPreviewViewModel,
): number {
  return viewmodel.status === "ready-for-review" ? 0 : 1;
}

export function externalSpecializedPackApplyExitCode(
  viewmodel: ExternalSpecializedPackApplyViewModel,
): number {
  if (
    viewmodel.status === "applied" ||
    viewmodel.status === "already-applied"
  ) {
    return 0;
  }
  return 1;
}
