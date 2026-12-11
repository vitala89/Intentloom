import {
  assertDaemonFlagsAllowed,
  CliUsageError,
} from "../../project/project-metadata.js";

const supportedSubcommands = new Set([
  "create",
  "pause",
  "cancel",
  "redirect",
  "resume",
  "list",
  "delete",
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

export interface CheckpointParsedArguments {
  readonly subcommand: string;
  readonly flags: ReadonlySet<string>;
  readonly values: ReadonlyMap<string, string>;
}

export function parseCheckpointArguments(
  args: readonly string[],
): CheckpointParsedArguments {
  const subcommand = args[1] ?? "";
  if (!supportedSubcommands.has(subcommand)) {
    throw new CliUsageError(
      "checkpoint requires create, pause, cancel, redirect, resume, list, or delete subcommand",
    );
  }

  const flags = new Set<string>();
  const values = new Map<string, string>();
  const mappingValues = new Map<string, string[]>();

  for (let index = 2; index < args.length; index += 1) {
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
    "checkpoint",
    values.has("--daemon-endpoint"),
    values.has("--daemon-token-file"),
  );
  if (flags.has("--cache"))
    throw new CliUsageError("--cache is only valid with clean");

  return { subcommand, flags, values };
}
