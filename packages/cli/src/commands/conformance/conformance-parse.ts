import { cwd } from "node:process";
import type { EngineeringWorkflowCaseType } from "@intentloom/evidence-analysis";

interface ConformanceArguments {
  readonly root: string;
  readonly policyFile?: string;
  readonly timelineFile?: string;
  readonly caseId: string;
  readonly caseType: EngineeringWorkflowCaseType;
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
const valueFlags = new Set([
  "--root",
  "--policy",
  "--timeline",
  "--case-id",
  "--case-type",
]);

export const conformanceUsage =
  "Usage: intentloom conformance [PROJECT_PATH|--root PATH] [--policy PATH] [--timeline PATH] [--case-id ID] [--case-type TYPE] [--json]";

export function parseConformanceArguments(
  args: readonly string[],
): ConformanceArguments {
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
    ...(values.has("--policy") ? { policyFile: values.get("--policy")! } : {}),
    ...(values.has("--timeline")
      ? { timelineFile: values.get("--timeline")! }
      : {}),
    caseId: values.get("--case-id") ?? "current",
    caseType:
      (values.get("--case-type") as EngineeringWorkflowCaseType) ??
      "pull-request",
    json: flags.has("--json"),
  };
}
