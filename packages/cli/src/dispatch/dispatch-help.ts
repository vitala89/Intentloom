import { INTENTLOOM_VERSION } from "@intentloom/core";
import type { CliExitCode, CliIo } from "./dispatch-contracts.js";
import { usage } from "./dispatch-usage.js";

export function resolveCliHelpOrVersion(
  args: readonly string[],
  io: CliIo,
): CliExitCode | undefined {
  if (args.includes("--version") || args[0] === "--version") {
    io.stdout(INTENTLOOM_VERSION);
    return 0;
  }
  if (
    args.includes("--help") ||
    args[0] === "--help" ||
    args[0] === "help" ||
    args.length === 0
  ) {
    io.stdout(usage);
    return 0;
  }
  return undefined;
}
