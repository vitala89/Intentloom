export type ArtifactType =
  | "aif-config"
  | "manifest-lock"
  | "source-map"
  | "feature-brief"
  | "context-pack"
  | "change-request"
  | "technical-debt"
  | "agent-skill"
  | "extension-manifest"
  | "extension-lock";
export type ArtifactFormat = "json" | "yaml" | "skill";

export interface ArtifactValidationInput {
  readonly artifactType: ArtifactType;
  readonly documentPath: string;
  readonly format: ArtifactFormat;
  readonly source: string;
  readonly skillPolicy?: "open-format" | "aif-catalog";
  readonly semanticContext?: {
    readonly previousDocument?: Readonly<Record<string, unknown>>;
    readonly knownFeatureIds?: readonly string[];
    readonly knownDocumentPaths?: readonly string[];
    readonly knownProjectPaths?: readonly string[];
  };
}

export interface ArtifactValidationIssue {
  readonly code: string;
  readonly message: string;
  readonly fieldPath: string;
  readonly expectedSchemaVersion?: string;
  readonly actualSchemaVersion?: string;
  readonly documentPath?: string;
}

export type StructuralIssueCode =
  | "document-unreadable"
  | "document-not-object"
  | "schema-missing-version"
  | "schema-version-unsupported"
  | "schema-missing-property"
  | "schema-unknown-property"
  | "schema-invalid-type"
  | "schema-invalid-format"
  | "schema-invalid-enum"
  | "schema-invalid-pattern"
  | "schema-invalid-constraint";

export interface ArtifactValidationResult {
  readonly status: "valid" | "invalid";
  readonly artifactType: ArtifactType;
  readonly schemaId: string;
  readonly schemaVersion: string | null;
  readonly documentPath: string;
  readonly structuralErrors: readonly ArtifactValidationIssue[];
  readonly semanticErrors: readonly ArtifactValidationIssue[];
  readonly warnings: readonly ArtifactValidationIssue[];
  readonly document?: unknown;
}

export interface ArtifactValidator {
  validate(input: ArtifactValidationInput): ArtifactValidationResult;
}

export interface ArtifactValidatorPolicy {
  readonly supportedAdapters?: readonly string[];
  readonly knownProfiles?: readonly string[];
  readonly knownWorkflows?: readonly string[];
}

export interface SkillSetValidationResult {
  readonly results: readonly ArtifactValidationResult[];
  readonly errors: readonly ArtifactValidationIssue[];
}
