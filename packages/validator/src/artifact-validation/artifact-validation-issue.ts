import type {
  ArtifactValidationInput,
  ArtifactValidationIssue,
  ArtifactValidationResult,
} from "./artifact-validation-contracts.js";

export function issue(
  code: string,
  message: string,
  path = "",
): ArtifactValidationIssue {
  return { code, message, fieldPath: path };
}

export function invalidResult(
  input: ArtifactValidationInput,
  schemaId: string,
  version: string | null,
  errors: readonly ArtifactValidationIssue[],
): ArtifactValidationResult {
  return {
    status: "invalid",
    artifactType: input.artifactType,
    schemaId,
    schemaVersion: version,
    documentPath: input.documentPath,
    structuralErrors: errors,
    semanticErrors: [],
    warnings: [],
  };
}
