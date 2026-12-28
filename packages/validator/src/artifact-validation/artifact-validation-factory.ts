import type { ValidateFunction } from "ajv/dist/2020.js";
import type {
  ArtifactType,
  ArtifactValidationInput,
  ArtifactValidationIssue,
  ArtifactValidationResult,
  ArtifactValidator,
  ArtifactValidatorPolicy,
} from "./artifact-validation-contracts.js";
import { invalidResult, issue } from "./artifact-validation-issue.js";
import { ParserFailure, safeParse } from "./artifact-validation-parse.js";
import {
  fieldPath,
  loadSchemaCatalog,
  schemaIds,
  schemaIssue,
  schemaVersion,
} from "./artifact-validation-schema-catalog.js";
import { collectArtifactSemanticErrors } from "./artifact-validation-semantic.js";

function mappedSchemaErrors(
  validateSchema: ValidateFunction,
): ArtifactValidationIssue[] {
  return [...(validateSchema.errors ?? [])]
    .sort((left, right) =>
      `${fieldPath(left)}:${left.keyword}`.localeCompare(
        `${fieldPath(right)}:${right.keyword}`,
      ),
    )
    .map(schemaIssue);
}

function validateArtifact(
  input: ArtifactValidationInput,
  validators: Map<ArtifactType, ValidateFunction>,
  policy: ArtifactValidatorPolicy,
): ArtifactValidationResult {
  let document: unknown;
  try {
    document = safeParse(input);
  } catch (error) {
    const code =
      error instanceof ParserFailure
        ? error.code
        : input.format === "json"
          ? "json-malformed"
          : "yaml-malformed";
    return invalidResult(input, schemaIds[input.artifactType], null, [
      issue(code, "document could not be parsed safely"),
    ]);
  }
  if (
    typeof document !== "object" ||
    document === null ||
    Array.isArray(document)
  )
    return invalidResult(input, schemaIds[input.artifactType], null, [
      issue("document-object-required", "document must be an object"),
    ]);
  const declaredVersion = (document as Record<string, unknown>).schemaVersion;
  const version =
    input.artifactType === "agent-skill" ||
    input.artifactType === "extension-manifest" ||
    input.artifactType === "extension-lock"
      ? schemaVersion
      : declaredVersion;
  if (typeof version !== "string")
    return invalidResult(input, schemaIds[input.artifactType], null, [
      issue(
        "schema-version-missing",
        "required schema version is missing",
        "/schemaVersion",
      ),
    ]);
  if (version !== schemaVersion)
    return invalidResult(input, schemaIds[input.artifactType], version, [
      issue(
        "schema-version-unsupported",
        "schema version is not supported",
        "/schemaVersion",
      ),
    ]);
  const validateSchema = validators.get(input.artifactType)!;
  const valid = validateSchema(document);
  if (!valid)
    return invalidResult(
      input,
      schemaIds[input.artifactType],
      version,
      mappedSchemaErrors(validateSchema),
    );
  const semanticErrors = collectArtifactSemanticErrors(
    input,
    document as Record<string, unknown>,
    policy,
  );
  return {
    status: semanticErrors.length === 0 ? "valid" : "invalid",
    artifactType: input.artifactType,
    schemaId: schemaIds[input.artifactType],
    schemaVersion: version,
    documentPath: input.documentPath,
    structuralErrors: [],
    semanticErrors,
    warnings: [],
    document,
  };
}

export async function createArtifactValidator(
  schemaRoot: string,
  policy: ArtifactValidatorPolicy = {},
): Promise<ArtifactValidator> {
  const validators = await loadSchemaCatalog(schemaRoot);
  return {
    validate(input) {
      return validateArtifact(input, validators, policy);
    },
  };
}
