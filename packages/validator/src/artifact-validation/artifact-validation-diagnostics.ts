import {
  checksum,
  normalizeOutputPath,
  parseAifConfig,
  parseSkill,
  type GeneratedFile,
} from "@intentloom/core";
import type { ExtensionCapabilities } from "@intentloom/protocol";

import type {
  ArtifactValidationIssue,
  ArtifactValidator,
  SkillSetValidationResult,
} from "./artifact-validation-contracts.js";
import { issue } from "./artifact-validation-issue.js";

export class ArtifactValidationError extends Error {
  constructor(
    readonly code: string,
    readonly issues: readonly ArtifactValidationIssue[],
  ) {
    super(code);
  }
}

export function validateSkillSet(
  validator: ArtifactValidator,
  documents: readonly { readonly path: string; readonly content: string }[],
  options: { readonly aifCatalogPolicy?: boolean } = {},
): SkillSetValidationResult {
  const results = documents.map((document) =>
    validator.validate({
      artifactType: "agent-skill",
      documentPath: document.path,
      format: "skill",
      source: document.content,
      skillPolicy: options.aifCatalogPolicy ? "aif-catalog" : "open-format",
    }),
  );
  const errors: ArtifactValidationIssue[] = [];
  if (!options.aifCatalogPolicy) return { results, errors };
  const names = new Map<string, string>();
  for (const result of results) {
    if (
      result.status === "invalid" ||
      typeof result.document !== "object" ||
      result.document === null
    )
      continue;
    const name = (result.document as Record<string, unknown>).name;
    if (typeof name !== "string") continue;
    if (names.has(name))
      errors.push(
        issue(
          "duplicate-skill-name",
          "skill names must be unique within the catalog",
          "/name",
        ),
      );
    else names.set(name, result.documentPath);
  }
  return { results, errors };
}

export interface Diagnostic {
  readonly code: string;
  readonly message: string;
  readonly path?: string;
}

export function validateSkillDocuments(
  documents: readonly { path: string; content: string }[],
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const names = new Map<string, string>();
  for (const document of documents) {
    try {
      const skill = parseSkill(document.path, document.content);
      const previous = names.get(skill.name);
      if (previous)
        diagnostics.push({
          code: "duplicate-skill-name",
          path: document.path,
          message: `${skill.name} also appears in ${previous}`,
        });
      else names.set(skill.name, document.path);
    } catch (error) {
      diagnostics.push({
        code: "malformed-skill",
        path: document.path,
        message: error instanceof Error ? error.message : String(error),
      });
    }
  }
  return diagnostics;
}

export function validateConfigDocument(value: string): Diagnostic[] {
  try {
    parseAifConfig(value);
    return [];
  } catch (error) {
    return [
      {
        code: "invalid-config",
        message: error instanceof Error ? error.message : String(error),
      },
    ];
  }
}

export function validateGeneratedFiles(
  files: readonly GeneratedFile[],
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  const destinations = new Set<string>();
  for (const file of files) {
    try {
      normalizeOutputPath(file.path);
    } catch (error) {
      diagnostics.push({
        code: "path-traversal",
        path: file.path,
        message: String(error),
      });
    }
    if (destinations.has(file.path))
      diagnostics.push({
        code: "conflicting-destination",
        path: file.path,
        message: "more than one file has this destination",
      });
    destinations.add(file.path);
    if (file.sources.length === 0)
      diagnostics.push({
        code: "missing-source-attribution",
        path: file.path,
        message: "generated files require canonical sources",
      });
    if (checksum(file.content) !== file.checksum)
      diagnostics.push({
        code: "stale-generated-checksum",
        path: file.path,
        message: "generated content has changed",
      });
  }
  return diagnostics;
}

export function validateManifest(value: unknown): Diagnostic[] {
  if (typeof value !== "object" || value === null)
    return [
      { code: "invalid-manifest", message: "manifest must be an object" },
    ];
  const manifest = value as Record<string, unknown>;
  return typeof manifest.lockVersion === "string" &&
    typeof manifest.frameworkVersion === "string"
    ? []
    : [
        {
          code: "invalid-manifest",
          message: "manifest requires lockVersion and frameworkVersion",
        },
      ];
}

export function validateCanonicalReferences(
  references: readonly string[],
  knownSources: readonly string[],
): Diagnostic[] {
  const known = new Set(knownSources);
  return references
    .filter((reference) => !known.has(reference))
    .map((reference) => ({
      code: "broken-canonical-reference",
      path: reference,
      message: "reference does not exist in the supplied canonical catalog",
    }));
}

export function validateExtensionCapabilityGrant(
  requested: ExtensionCapabilities | undefined,
  granted: ExtensionCapabilities | undefined,
): Diagnostic[] {
  const diagnostics: Diagnostic[] = [];
  if (!granted) return diagnostics;

  const reqFsRead = requested?.filesystem?.read ?? [];
  for (const path of granted.filesystem?.read ?? []) {
    if (!reqFsRead.includes(path)) {
      diagnostics.push({
        code: "extension-capability-exceeded",
        path: `/filesystem/read/${path}`,
        message: `granted filesystem read capability "${path}" was not declared in extension manifest`,
      });
    }
  }

  const reqFsWrite = requested?.filesystem?.write ?? [];
  for (const path of granted.filesystem?.write ?? []) {
    if (!reqFsWrite.includes(path)) {
      diagnostics.push({
        code: "extension-capability-exceeded",
        path: `/filesystem/write/${path}`,
        message: `granted filesystem write capability "${path}" was not declared in extension manifest`,
      });
    }
  }

  const reqProc = requested?.process?.exec ?? [];
  for (const cmd of granted.process?.exec ?? []) {
    if (!reqProc.includes(cmd)) {
      diagnostics.push({
        code: "extension-capability-exceeded",
        path: `/process/exec/${cmd}`,
        message: `granted process exec capability "${cmd}" was not declared in extension manifest`,
      });
    }
  }
  const reqNet = requested?.network?.connect ?? [];
  for (const host of granted.network?.connect ?? []) {
    if (!reqNet.includes(host)) {
      diagnostics.push({
        code: "extension-capability-exceeded",
        path: `/network/connect/${host}`,
        message: `granted network connect capability "${host}" was not declared in extension manifest`,
      });
    }
  }
  return diagnostics;
}
