import { resolve } from "node:path";
import {
  detectProjectProfiles,
  nodeFileSystem,
  type FileSystem,
  type ProjectMapping,
} from "@intentloom/application";
import type { AdapterName } from "@intentloom/core";
import type {
  ArtifactValidationResult,
  ArtifactValidator,
} from "@intentloom/validator";
import {
  createCliArtifactValidator,
  parseAdapters,
  projectConfiguration,
  validateExistingMetadata,
} from "../../project/project-metadata.js";
import { validateProjectSkills } from "./doctor-artifact-validation.js";
import type { DoctorArguments } from "./doctor-parse.js";

export interface DoctorCommandContext {
  readonly fileSystem: FileSystem;
  readonly validator: ArtifactValidator;
  readonly invalidMetadata: ArtifactValidationResult[];
  readonly profile: string;
  readonly adapterNames: AdapterName[];
  readonly projectOwnedMappings: readonly ProjectMapping[];
  readonly documentationMappings: readonly ProjectMapping[];
}

async function loadStoredDoctorConfiguration(
  root: string,
  fileSystem: FileSystem,
  validator: ArtifactValidator,
  invalidMetadata: readonly ArtifactValidationResult[],
) {
  const configInvalid = invalidMetadata.some(
    (result) => result.artifactType === "aif-config",
  );
  const configPresent = await fileSystem.exists(
    resolve(root, ".aif/config.yaml"),
  );
  if (!configPresent || configInvalid) return undefined;
  return projectConfiguration(root, fileSystem, validator, false);
}

function resolveDoctorProfile(
  parsed: DoctorArguments,
  storedProfile: string | undefined,
  detectedProfile: string,
): string {
  return parsed.profile ?? storedProfile ?? detectedProfile;
}

function resolveDoctorAdapters(
  parsed: DoctorArguments,
  storedAdapters: readonly AdapterName[] | undefined,
): AdapterName[] {
  return parseAdapters(parsed.adapters ?? storedAdapters?.join(",") ?? "codex");
}

export async function resolveDoctorCommandContext(
  parsed: DoctorArguments,
  catalogRoot: string,
  fileSystemOption: FileSystem | undefined,
): Promise<DoctorCommandContext> {
  const fileSystem = fileSystemOption ?? nodeFileSystem;
  const validator = await createCliArtifactValidator(catalogRoot);
  const invalidMetadata = [
    ...(await validateExistingMetadata(parsed.root, fileSystem, validator)),
    ...(await validateProjectSkills(parsed.root, fileSystem, validator)),
  ];
  const storedDoctorConfig = await loadStoredDoctorConfiguration(
    parsed.root,
    fileSystem,
    validator,
    invalidMetadata,
  );
  const detection = await detectProjectProfiles(parsed.root, fileSystem);
  return {
    fileSystem,
    validator,
    invalidMetadata,
    profile: resolveDoctorProfile(
      parsed,
      storedDoctorConfig?.profile,
      detection.selectedProfile,
    ),
    adapterNames: resolveDoctorAdapters(parsed, storedDoctorConfig?.adapters),
    projectOwnedMappings: storedDoctorConfig?.projectOwnedMappings ?? [],
    documentationMappings: storedDoctorConfig?.documentationMappings ?? [],
  };
}
