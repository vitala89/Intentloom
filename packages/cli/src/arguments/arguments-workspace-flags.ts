import { applyWorkspaceBooleanFlag } from "./arguments-workspace-boolean-parse.js";
import {
  createWorkspaceFlagParseState,
  type ParsedWorkspaceFlags,
} from "./arguments-workspace-flags-contracts.js";
import { assembleParsedWorkspaceFlags } from "./arguments-workspace-result.js";
import { consumeWorkspaceValueFlag } from "./arguments-workspace-value-parse.js";

export function parseWorkspaceFlags(
  args: readonly string[],
  usage: string,
): ParsedWorkspaceFlags {
  const state = createWorkspaceFlagParseState();

  for (let index = 0; index < args.length; index += 1) {
    const token = args[index]!;
    if (applyWorkspaceBooleanFlag(state, token, usage)) continue;
    consumeWorkspaceValueFlag(state, args, index, token, usage);
    index += 1;
  }

  return assembleParsedWorkspaceFlags(state);
}

export function parseAnswerJson<T>(raw: string, usage: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`${usage}\n--json-input must be valid JSON`);
  }
}
