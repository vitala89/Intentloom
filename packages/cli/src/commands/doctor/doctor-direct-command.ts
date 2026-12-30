import { doctorProject } from "@intentloom/application";
import { formatDoctor } from "../../output/output-formatters.js";
import { doctorExitCode } from "./doctor-exit-code.js";
import type { DoctorCommandContext } from "./doctor-configuration.js";
import type {
  DoctorCliDependencies,
  DoctorCliExitCode,
  DoctorCliIo,
} from "./doctor-contracts.js";
import type { DoctorArguments } from "./doctor-parse.js";

export async function runDirectDoctorCommand(
  parsed: DoctorArguments,
  context: DoctorCommandContext,
  dependencies: DoctorCliDependencies,
  io: DoctorCliIo,
): Promise<DoctorCliExitCode> {
  const result = await doctorProject(
    {
      root: parsed.root,
      profile: context.profile,
      adapters: context.adapterNames,
      dryRun: true,
      catalogRoot: dependencies.catalogRoot,
      validator: context.validator,
      projectOwnedMappings: context.projectOwnedMappings,
      documentationMappings: context.documentationMappings,
    },
    context.fileSystem,
    context.invalidMetadata,
  );
  io.stdout(
    parsed.json ? JSON.stringify(result, null, 2) : formatDoctor(result),
  );
  return doctorExitCode(result);
}
