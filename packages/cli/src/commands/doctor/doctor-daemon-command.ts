import { readFile } from "node:fs/promises";
import { requestDaemonDoctor } from "@intentloom/daemon";
import { createDoctorRequest } from "@intentloom/protocol";
import { formatDaemonDoctor } from "../../output/output-formatters.js";
import type { DoctorCommandContext } from "./doctor-configuration.js";
import type { DoctorCliExitCode, DoctorCliIo } from "./doctor-contracts.js";
import type { DoctorArguments } from "./doctor-parse.js";

export async function runDaemonDoctorCommand(
  parsed: DoctorArguments,
  context: DoctorCommandContext,
  io: DoctorCliIo,
): Promise<DoctorCliExitCode> {
  const sessionToken = (await readFile(parsed.daemonTokenFile!, "utf8")).trim();
  const result = await requestDaemonDoctor({
    endpoint: parsed.daemonEndpoint!,
    sessionToken,
    request: createDoctorRequest(1, {
      root: parsed.root,
      profile: context.profile,
      adapters: context.adapterNames,
    }),
  });
  io.stdout(
    parsed.json ? JSON.stringify(result, null, 2) : formatDaemonDoctor(result),
  );
  return result.exitCode;
}
