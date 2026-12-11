import type { InceptionCliCommand } from "../../inception/inception-session-command.js";

const inceptionSubcommands = [
  "start",
  "get",
  "questions",
  "answer",
  "summarize",
  "conflicts",
  "export",
  "delete",
] as const satisfies readonly InceptionCliCommand[];

export const inceptionUsage =
  "Usage: intentloom inception <start|get|questions|answer|summarize|conflicts|export|delete> " +
  "[--root PATH] [--idea TEXT] [--session-id ID] [--pending-only] [--json-input JSON] [--json]";

export function isInceptionSubcommand(
  value: string | undefined,
): value is InceptionCliCommand {
  return (
    value !== undefined &&
    (inceptionSubcommands as readonly string[]).includes(value)
  );
}
