import type { FoundationScaffoldCliCommand } from "../../foundation/foundation-scaffold-command.js";
import {
  createScaffoldParseState,
  foundationScaffoldUsage,
  type ParsedScaffoldFlags,
} from "./foundation-scaffold-parse-contracts.js";
import { assembleParsedScaffoldFlags } from "./foundation-scaffold-result.js";
import { scanScaffoldFlags } from "./foundation-scaffold-scan.js";

export { foundationScaffoldUsage };

const scaffoldSubcommands = [
  "scaffold-prepare",
  "scaffold-get",
  "scaffold-compare",
  "scaffold-validate",
  "scaffold-apply",
  "scaffold-rollback",
] as const satisfies readonly FoundationScaffoldCliCommand[];

export function isFoundationScaffoldSubcommand(
  value: string | undefined,
): value is FoundationScaffoldCliCommand {
  return (
    value !== undefined &&
    (scaffoldSubcommands as readonly string[]).includes(value)
  );
}

export function parseScaffoldFlags(
  args: readonly string[],
): ParsedScaffoldFlags {
  const state = createScaffoldParseState();
  scanScaffoldFlags(state, args);
  return assembleParsedScaffoldFlags(state);
}
