import type { FoundationCliCommand } from "../../foundation/foundation-workshop-command.js";

const foundationSubcommands = [
  "start",
  "get",
  "questions",
  "answer",
  "summarize",
  "conflicts",
  "readiness",
  "discover-questions",
  "discover-turn",
  "blueprint-propose",
  "blueprint-compare",
  "blueprint-approve",
  "blueprint-revoke",
  "export",
  "delete",
] as const satisfies readonly FoundationCliCommand[];

export const foundationUsage =
  "Usage: intentloom foundation <start|get|questions|answer|summarize|conflicts|readiness|discover-questions|discover-turn|blueprint-propose|blueprint-compare|blueprint-approve|blueprint-revoke|scaffold-prepare|scaffold-get|scaffold-compare|scaffold-validate|export|delete> " +
  "[--root PATH] [--idea TEXT] [--workshop-id ID] [--inception-session-id ID] [--effort low|medium|high] [--turn-index N] [--model-profile NAME] [--tier minimal|recommended|extensible] [--left-tier TIER] [--right-tier TIER] [--approver NAME] [--plan-id ID] [--existing-paths a,b] [--pending-only] [--json-input JSON] [--json]";

export function isFoundationSubcommand(
  value: string | undefined,
): value is FoundationCliCommand {
  return (
    value !== undefined &&
    (foundationSubcommands as readonly string[]).includes(value)
  );
}
