import {
  assertDaemonFlagsAllowed,
  CliUsageError,
} from "../../project/project-metadata.js";

const supportedSubcommands = new Set([
  "import",
  "inspect",
  "coverage",
  "dismiss",
  "accept-risk",
  "list",
  "scan",
  "baseline",
  "policy",
  "sandbox",
  "audit",
  "verify",
]);

const booleanFlags = new Set([
  "--cache",
  "--dry-run",
  "--force",
  "--json",
  "--plan",
  "--strict",
  "--enable",
  "--disable",
  "--clear",
]);
const valueFlags = new Set([
  "--root",
  "--profile",
  "--adapters",
  "--task",
  "--daemon-endpoint",
  "--daemon-token-file",
  "--case-id",
  "--provider",
  "--file",
  "--project-key",
  "--policy",
  "--timeline",
  "--case-type",
  "--output",
  "--apply",
  "--id",
  "--trust-class",
  "--retention-state",
  "--json-input",
  "--level",
  "--pack",
  "--role",
  "--query",
  "--max-budget",
  "--state",
  "--severity",
  "--reason",
  "--category",
  "--evidence",
  "--proposal-id",
  "--skill-id",
  "--action",
  "--plan-file",
  "--new-intent",
  "--task-id",
  "--name",
  "--max-tokens",
  "--max-items",
  "--approved-by",
  "--project-id",
  "--target",
  "--path",
  "--conversation-id",
  "--content",
  "--mode",
  "--input",
  "--view",
]);
const mappingValueFlags = new Set([
  "--project-owned-mapping",
  "--documentation-mapping",
]);

export interface SecurityParsedArguments {
  readonly subcommand: string;
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
}

function optionParseStartIndex(args: readonly string[]): number {
  const subcommand = args[1];
  if (
    (subcommand === "baseline" || subcommand === "sandbox") &&
    args[2] !== undefined &&
    !args[2].startsWith("--")
  ) {
    return 3;
  }
  return 2;
}

export function parseSecurityArguments(
  args: readonly string[],
): SecurityParsedArguments {
  const subcommand = args[1] ?? "";
  if (!supportedSubcommands.has(subcommand))
    throw new CliUsageError(
      "security requires import, inspect, coverage, dismiss, accept-risk, list, scan, baseline, policy, sandbox, audit, or verify subcommand",
    );

  const flags = new Set<string>();
  const values = new Map<string, string>();
  const mappingValues = new Map<string, string[]>();

  for (
    let index = optionParseStartIndex(args);
    index < args.length;
    index += 1
  ) {
    const token = args[index]!;
    if (booleanFlags.has(token)) {
      flags.add(token);
      continue;
    }
    if (!token.startsWith("--"))
      throw new CliUsageError(`unexpected argument: ${token}`);
    if (!valueFlags.has(token) && !mappingValueFlags.has(token))
      throw new CliUsageError(`unknown option: ${token}`);
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--"))
      throw new CliUsageError(`missing value for ${token}`);
    if (token === "--root" && values.has("--root"))
      throw new CliUsageError("project path specified more than once");
    if (mappingValueFlags.has(token)) {
      const entries = mappingValues.get(token) ?? [];
      entries.push(value);
      mappingValues.set(token, entries);
    } else values.set(token, value);
    index += 1;
  }

  if (flags.has("--force"))
    throw new CliUsageError("--force is only valid with sync");
  if (mappingValues.size > 0)
    throw new CliUsageError(
      "adoption mappings are only valid with init or adopt",
    );
  assertDaemonFlagsAllowed(
    "security",
    values.has("--daemon-endpoint"),
    values.has("--daemon-token-file"),
  );
  if (flags.has("--cache"))
    throw new CliUsageError("--cache is only valid with clean");

  return { subcommand, flags, values };
}
