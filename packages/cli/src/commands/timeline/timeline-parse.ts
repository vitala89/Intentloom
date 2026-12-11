import { cwd } from "node:process";

interface TimelineArguments {
  readonly root: string;
  readonly caseId: string;
  readonly json: boolean;
}

const legacyBooleanFlags = new Set([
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
const valueFlags = new Set(["--root", "--case-id"]);

export const timelineUsage =
  "Usage: intentloom timeline [PROJECT_PATH|--root PATH] [--case-id ID] [--json]";

export function parseTimelineArguments(
  args: readonly string[],
): TimelineArguments {
  const flags = new Set<string>();
  const values = new Map<string, string>();

  for (let index = 1; index < args.length; index += 1) {
    const token = args[index]!;
    if (legacyBooleanFlags.has(token)) {
      flags.add(token);
      continue;
    }
    if (!token.startsWith("--")) {
      if (values.has("--root"))
        throw new Error("project path specified more than once");
      values.set("--root", token);
      continue;
    }
    if (!valueFlags.has(token)) throw new Error(`unknown option: ${token}`);
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--"))
      throw new Error(`missing value for ${token}`);
    if (token === "--root" && values.has("--root"))
      throw new Error("project path specified more than once");
    values.set(token, value);
    index += 1;
  }

  return {
    root: values.get("--root") ?? cwd(),
    caseId: values.get("--case-id") ?? "release",
    json: flags.has("--json"),
  };
}
