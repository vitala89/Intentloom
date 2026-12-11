import { parseInspectArguments, inspectUsage } from "./inspect-parse.js";
import {
  inspectProject,
  nodeFileSystem,
  type FileSystem,
} from "@intentloom/application";
import { formatInspection } from "../../output/output-formatters.js";

export type InspectCliExitCode = 0 | 2 | 3;

export interface InspectCliIo {
  readonly stdout: (message: string) => void;
  readonly stderr: (message: string) => void;
}

export interface InspectCliDependencies {
  readonly fileSystem?: FileSystem;
}

export async function runInspectCommand(
  args: readonly string[],
  dependencies: InspectCliDependencies,
  io: InspectCliIo,
): Promise<InspectCliExitCode> {
  try {
    const parsed = parseInspectArguments(args);
    const fileSystem = dependencies.fileSystem ?? nodeFileSystem;
    const result = await inspectProject(parsed.root, fileSystem);
    io.stdout(
      parsed.json ? JSON.stringify(result, null, 2) : formatInspection(result),
    );
    return result.findings.some((finding) => finding.severity === "error")
      ? 3
      : 0;
  } catch (error) {
    io.stderr(error instanceof Error ? error.message : inspectUsage);
    return 2;
  }
}
