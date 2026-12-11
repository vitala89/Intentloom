interface ParsedWorkspaceFlags {
  readonly json: boolean;
  readonly root?: string;
  readonly idea?: string;
  readonly sessionId?: string;
  readonly workshopId?: string;
  readonly inceptionSessionId?: string;
  readonly pendingOnly: boolean;
  readonly jsonInput?: string;
  readonly effort?: "low" | "medium" | "high";
  readonly turnIndex?: number;
  readonly modelProfile?: string;
  readonly tier?: "minimal" | "recommended" | "extensible";
  readonly leftTier?: "minimal" | "recommended" | "extensible";
  readonly rightTier?: "minimal" | "recommended" | "extensible";
  readonly approver?: string;
}

function parseBlueprintTierFlag(
  value: string,
  flag: string,
  usage: string,
): "minimal" | "recommended" | "extensible" {
  if (
    value !== "minimal" &&
    value !== "recommended" &&
    value !== "extensible"
  ) {
    throw new Error(
      `${usage}\n${flag} must be minimal, recommended, or extensible`,
    );
  }
  return value;
}

export function parseWorkspaceFlags(
  args: readonly string[],
  usage: string,
): ParsedWorkspaceFlags {
  let json = false;
  let pendingOnly = false;
  let root: string | undefined;
  let idea: string | undefined;
  let sessionId: string | undefined;
  let workshopId: string | undefined;
  let inceptionSessionId: string | undefined;
  let jsonInput: string | undefined;
  let effort: ParsedWorkspaceFlags["effort"];
  let turnIndex: number | undefined;
  let modelProfile: string | undefined;
  let tier: ParsedWorkspaceFlags["tier"];
  let leftTier: ParsedWorkspaceFlags["leftTier"];
  let rightTier: ParsedWorkspaceFlags["rightTier"];
  let approver: string | undefined;

  for (let index = 0; index < args.length; index += 1) {
    const token = args[index];
    if (token === "--json") {
      if (json) throw new Error(`${usage}\n--json specified more than once`);
      json = true;
      continue;
    }
    if (token === "--pending-only") {
      if (pendingOnly)
        throw new Error(`${usage}\n--pending-only specified more than once`);
      pendingOnly = true;
      continue;
    }
    if (
      token !== "--root" &&
      token !== "--idea" &&
      token !== "--session-id" &&
      token !== "--workshop-id" &&
      token !== "--inception-session-id" &&
      token !== "--json-input" &&
      token !== "--effort" &&
      token !== "--turn-index" &&
      token !== "--model-profile" &&
      token !== "--tier" &&
      token !== "--left-tier" &&
      token !== "--right-tier" &&
      token !== "--approver"
    ) {
      throw new Error(`${usage}\nunknown option: ${token}`);
    }
    const value = args[index + 1];
    if (value === undefined || value.startsWith("--")) {
      throw new Error(`${usage}\nmissing value for ${token}`);
    }
    if (token === "--root") {
      if (root !== undefined)
        throw new Error(`${usage}\n--root specified more than once`);
      root = value;
    } else if (token === "--idea") {
      if (idea !== undefined)
        throw new Error(`${usage}\n--idea specified more than once`);
      idea = value;
    } else if (token === "--session-id") {
      if (sessionId !== undefined)
        throw new Error(`${usage}\n--session-id specified more than once`);
      sessionId = value;
    } else if (token === "--workshop-id") {
      if (workshopId !== undefined)
        throw new Error(`${usage}\n--workshop-id specified more than once`);
      workshopId = value;
    } else if (token === "--inception-session-id") {
      if (inceptionSessionId !== undefined) {
        throw new Error(
          `${usage}\n--inception-session-id specified more than once`,
        );
      }
      inceptionSessionId = value;
    } else if (token === "--effort") {
      if (effort !== undefined)
        throw new Error(`${usage}\n--effort specified more than once`);
      if (value !== "low" && value !== "medium" && value !== "high") {
        throw new Error(`${usage}\n--effort must be low, medium, or high`);
      }
      effort = value;
    } else if (token === "--turn-index") {
      if (turnIndex !== undefined)
        throw new Error(`${usage}\n--turn-index specified more than once`);
      const parsed = Number.parseInt(value, 10);
      if (!Number.isFinite(parsed) || parsed < 0) {
        throw new Error(
          `${usage}\n--turn-index must be a non-negative integer`,
        );
      }
      turnIndex = parsed;
    } else if (token === "--model-profile") {
      if (modelProfile !== undefined) {
        throw new Error(`${usage}\n--model-profile specified more than once`);
      }
      modelProfile = value;
    } else if (token === "--tier") {
      if (tier !== undefined)
        throw new Error(`${usage}\n--tier specified more than once`);
      tier = parseBlueprintTierFlag(value, "--tier", usage);
    } else if (token === "--left-tier") {
      if (leftTier !== undefined)
        throw new Error(`${usage}\n--left-tier specified more than once`);
      leftTier = parseBlueprintTierFlag(value, "--left-tier", usage);
    } else if (token === "--right-tier") {
      if (rightTier !== undefined)
        throw new Error(`${usage}\n--right-tier specified more than once`);
      rightTier = parseBlueprintTierFlag(value, "--right-tier", usage);
    } else if (token === "--approver") {
      if (approver !== undefined)
        throw new Error(`${usage}\n--approver specified more than once`);
      approver = value;
    } else if (jsonInput !== undefined) {
      throw new Error(`${usage}\n--json-input specified more than once`);
    } else {
      jsonInput = value;
    }
    index += 1;
  }

  return {
    json,
    pendingOnly,
    ...(root !== undefined ? { root } : {}),
    ...(idea !== undefined ? { idea } : {}),
    ...(sessionId !== undefined ? { sessionId } : {}),
    ...(workshopId !== undefined ? { workshopId } : {}),
    ...(inceptionSessionId !== undefined ? { inceptionSessionId } : {}),
    ...(jsonInput !== undefined ? { jsonInput } : {}),
    ...(effort !== undefined ? { effort } : {}),
    ...(turnIndex !== undefined ? { turnIndex } : {}),
    ...(modelProfile !== undefined ? { modelProfile } : {}),
    ...(tier !== undefined ? { tier } : {}),
    ...(leftTier !== undefined ? { leftTier } : {}),
    ...(rightTier !== undefined ? { rightTier } : {}),
    ...(approver !== undefined ? { approver } : {}),
  };
}

export function parseAnswerJson<T>(raw: string, usage: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new Error(`${usage}\n--json-input must be valid JSON`);
  }
}
