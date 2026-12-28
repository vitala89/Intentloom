import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { Ajv2020, type ErrorObject } from "ajv/dist/2020.js";
import { type ValidateFunction } from "ajv/dist/2020.js";
import type {
  ArtifactType,
  ArtifactValidationIssue,
} from "./artifact-validation-contracts.js";
import { issue } from "./artifact-validation-issue.js";

export class SchemaCatalogError extends Error {
  constructor(
    readonly code:
      | "schema-catalog-missing"
      | "schema-catalog-invalid"
      | "schema-reference-not-local",
    readonly schemaFile?: string,
    message?: string,
  ) {
    super(message ?? code);
  }
}

export const schemaVersion = "1";
export const schemaIds: Record<ArtifactType, string> = {
  "aif-config": `urn:aif:schema:aif-config:${schemaVersion}`,
  "manifest-lock": `urn:aif:schema:manifest-lock:${schemaVersion}`,
  "source-map": `urn:aif:schema:source-map:${schemaVersion}`,
  "feature-brief": `urn:aif:schema:feature-brief:${schemaVersion}`,
  "context-pack": `urn:aif:schema:context-pack:${schemaVersion}`,
  "change-request": `urn:aif:schema:change-request:${schemaVersion}`,
  "technical-debt": `urn:aif:schema:technical-debt:${schemaVersion}`,
  "agent-skill": `urn:aif:schema:agent-skill:${schemaVersion}`,
  "extension-manifest": `urn:aif:schema:extension-manifest:${schemaVersion}`,
  "extension-lock": `urn:aif:schema:extension-lock:${schemaVersion}`,
};
const schemaFiles: Record<ArtifactType, string> = {
  "aif-config": "aif-config.schema.json",
  "manifest-lock": "manifest-lock.schema.json",
  "source-map": "source-map.schema.json",
  "feature-brief": "feature-brief.schema.json",
  "context-pack": "context-pack.schema.json",
  "change-request": "change-request.schema.json",
  "technical-debt": "technical-debt.schema.json",
  "agent-skill": "agent-skill.schema.json",
  "extension-manifest": "extension-manifest.schema.json",
  "extension-lock": "extension-lock.schema.json",
};

export function fieldPath(error: ErrorObject): string {
  if (error.keyword === "additionalProperties") {
    const property = error.params.additionalProperty;
    return `${error.instancePath}/${String(property).replaceAll("~", "~0").replaceAll("/", "~1")}`;
  }
  return error.instancePath;
}

export function schemaIssue(error: ErrorObject): ArtifactValidationIssue {
  const code =
    error.keyword === "additionalProperties"
      ? "schema-unknown-property"
      : error.keyword === "required"
        ? "schema-required-property"
        : error.keyword === "type"
          ? "schema-type-mismatch"
          : "schema-constraint-failed";
  const message =
    error.keyword === "additionalProperties"
      ? "property is not allowed"
      : error.keyword === "required"
        ? "required property is missing"
        : error.keyword === "type"
          ? "property has the wrong type"
          : "property does not satisfy the schema";
  const path =
    error.keyword === "required"
      ? `${error.instancePath}/${String(error.params.missingProperty)}`
      : fieldPath(error);
  return issue(code, message, path);
}

export async function loadSchemaCatalog(
  schemaRoot: string,
): Promise<Map<ArtifactType, ValidateFunction>> {
  const ajv = new Ajv2020({
    allErrors: true,
    coerceTypes: false,
    messages: false,
    strict: true,
    useDefaults: false,
  });
  const validators = new Map<ArtifactType, ValidateFunction>();
  for (const artifactType of Object.keys(schemaFiles) as ArtifactType[]) {
    const schemaFile = schemaFiles[artifactType];
    try {
      const schema = JSON.parse(
        await readFile(resolve(schemaRoot, schemaFile), "utf8"),
      ) as object;
      const visit = (value: unknown): void => {
        if (typeof value !== "object" || value === null) return;
        for (const [key, child] of Object.entries(value)) {
          if (
            key === "$ref" &&
            typeof child === "string" &&
            !child.startsWith("#")
          )
            throw new SchemaCatalogError(
              "schema-reference-not-local",
              schemaFile,
            );
          visit(child);
        }
      };
      visit(schema);
      validators.set(artifactType, ajv.compile(schema));
    } catch (error) {
      if (error instanceof SchemaCatalogError) throw error;
      throw new SchemaCatalogError("schema-catalog-invalid", schemaFile);
    }
  }
  return validators;
}
