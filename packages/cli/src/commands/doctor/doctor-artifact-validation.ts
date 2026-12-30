import { resolve } from "node:path";
import type { FileSystem } from "@intentloom/application";
import {
  validateSkillSet,
  type ArtifactType,
  type ArtifactValidationResult,
  type ArtifactValidator,
} from "@intentloom/validator";
import {
  discoverDoctorSkillDocuments,
  normalizeDoctorScanEntries,
  readOwnedGeneratedSkillPaths,
} from "./doctor-skill-discovery.js";

const planningKinds: readonly {
  pattern: RegExp;
  artifactType: ArtifactType;
}[] = [
  {
    pattern: /(?:feature-brief|\.feature)\.json$/u,
    artifactType: "feature-brief",
  },
  {
    pattern: /(?:context-pack|\.context)\.json$/u,
    artifactType: "context-pack",
  },
  {
    pattern: /(?:change-request|\.change)\.json$/u,
    artifactType: "change-request",
  },
  {
    pattern: /(?:technical-debt|\.debt)\.json$/u,
    artifactType: "technical-debt",
  },
];

function skillSetFailureResult(
  documents: readonly { path: string }[],
  errors: ArtifactValidationResult["semanticErrors"],
): ArtifactValidationResult {
  return {
    status: "invalid",
    artifactType: "agent-skill",
    schemaId: "urn:aif:schema:agent-skill:1",
    schemaVersion: "1",
    documentPath: documents[0]?.path ?? "SKILL.md",
    structuralErrors: [],
    semanticErrors: errors,
    warnings: [],
  };
}

async function validatePlanningArtifacts(
  root: string,
  fileSystem: FileSystem,
  validator: ArtifactValidator,
  entries: readonly string[],
): Promise<ArtifactValidationResult[]> {
  const invalid: ArtifactValidationResult[] = [];
  for (const entry of entries) {
    const kind = planningKinds.find(({ pattern }) => pattern.test(entry));
    if (!kind) continue;
    const result = validator.validate({
      artifactType: kind.artifactType,
      documentPath: entry,
      format: "json",
      source: await fileSystem.read(resolve(root, entry)),
    });
    if (result.status === "invalid") invalid.push(result);
  }
  return invalid;
}

export async function validateProjectSkills(
  root: string,
  fileSystem: FileSystem,
  validator: ArtifactValidator,
): Promise<ArtifactValidationResult[]> {
  const entries = normalizeDoctorScanEntries(root, await fileSystem.list(root));
  const ownedSkillPaths = await readOwnedGeneratedSkillPaths(root, fileSystem);
  const documents = await discoverDoctorSkillDocuments(
    root,
    fileSystem,
    entries,
    ownedSkillPaths,
  );
  const validation = validateSkillSet(validator, documents);
  const invalid = validation.results.filter(
    (result) => result.status === "invalid",
  );
  if (validation.errors.length > 0)
    invalid.push(skillSetFailureResult(documents, validation.errors));
  invalid.push(
    ...(await validatePlanningArtifacts(root, fileSystem, validator, entries)),
  );
  return invalid;
}
