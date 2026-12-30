import { resolveDoctorCommandContext } from "./doctor-configuration.js";
import type {
  DoctorCliDependencies,
  DoctorCliExitCode,
  DoctorCliIo,
} from "./doctor-contracts.js";
import { runDaemonDoctorCommand } from "./doctor-daemon-command.js";
import { runDirectDoctorCommand } from "./doctor-direct-command.js";
import { writeDoctorCommandError } from "./doctor-error.js";
import { parseDoctorArguments } from "./doctor-parse.js";

export async function runDoctorCommand(
  args: readonly string[],
  dependencies: DoctorCliDependencies,
  io: DoctorCliIo,
): Promise<DoctorCliExitCode> {
  try {
    const parsed = parseDoctorArguments(args);
    const context = await resolveDoctorCommandContext(
      parsed,
      dependencies.catalogRoot,
      dependencies.fileSystem,
    );
    if (parsed.daemonEndpoint !== undefined) {
      return await runDaemonDoctorCommand(parsed, context, io);
    }
    return await runDirectDoctorCommand(parsed, context, dependencies, io);
  } catch (error) {
    return writeDoctorCommandError(error, args, io);
  }
}
