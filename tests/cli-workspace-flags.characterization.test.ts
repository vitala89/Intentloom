import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  parseAnswerJson,
  parseWorkspaceFlags,
} from "../packages/cli/src/arguments/arguments-workspace-flags.js";
import { foundationUsage } from "../packages/cli/src/commands/foundation/foundation-parse.js";
import { inceptionUsage } from "../packages/cli/src/commands/inception/inception-parse.js";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

const usage = "Usage: intentloom workspace";
const catalogRoot = resolve("catalog");

function parse(args: readonly string[]) {
  return parseWorkspaceFlags(args, usage);
}

function thrown(args: readonly string[]) {
  try {
    parse(args);
    throw new Error("expected parseWorkspaceFlags to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCliEntry(
    args,
    { catalogRoot },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("workspace flag parser characterization", () => {
  it("returns json and pendingOnly defaults and omits unset optional fields", () => {
    const parsed = parse([]);
    expect(parsed).toEqual({ json: false, pendingOnly: false });
    expect(Object.keys(parsed)).toEqual(["json", "pendingOnly"]);
  });

  it("accepts every supported flag and keeps returned property order", () => {
    const parsed = parse([
      "--approver",
      "owner",
      "--right-tier",
      "extensible",
      "--left-tier",
      "minimal",
      "--tier",
      "recommended",
      "--model-profile",
      "local",
      "--turn-index",
      "2",
      "--effort",
      "high",
      "--json-input",
      '{"ok":true}',
      "--inception-session-id",
      "inc_1",
      "--workshop-id",
      "fnd_1",
      "--session-id",
      "ses_1",
      "--idea",
      "Library",
      "--root",
      "/project",
      "--pending-only",
      "--json",
    ]);
    expect(parsed).toEqual({
      json: true,
      pendingOnly: true,
      root: "/project",
      idea: "Library",
      sessionId: "ses_1",
      workshopId: "fnd_1",
      inceptionSessionId: "inc_1",
      jsonInput: '{"ok":true}',
      effort: "high",
      turnIndex: 2,
      modelProfile: "local",
      tier: "recommended",
      leftTier: "minimal",
      rightTier: "extensible",
      approver: "owner",
    });
    expect(Object.keys(parsed)).toEqual([
      "json",
      "pendingOnly",
      "root",
      "idea",
      "sessionId",
      "workshopId",
      "inceptionSessionId",
      "jsonInput",
      "effort",
      "turnIndex",
      "modelProfile",
      "tier",
      "leftTier",
      "rightTier",
      "approver",
    ]);
  });

  it("keeps string flag values that do not start with --", () => {
    expect(parse(["--root", "-1", "--idea", "", "--approver", "a b"])).toEqual({
      json: false,
      pendingOnly: false,
      root: "-1",
      idea: "",
      approver: "a b",
    });
  });

  it.each([
    ["--json", ["--json", "--json"], "--json specified more than once"],
    [
      "--pending-only",
      ["--pending-only", "--pending-only"],
      "--pending-only specified more than once",
    ],
    [
      "--root",
      ["--root", "a", "--root", "b"],
      "--root specified more than once",
    ],
    [
      "--idea",
      ["--idea", "a", "--idea", "b"],
      "--idea specified more than once",
    ],
    [
      "--session-id",
      ["--session-id", "a", "--session-id", "b"],
      "--session-id specified more than once",
    ],
    [
      "--workshop-id",
      ["--workshop-id", "a", "--workshop-id", "b"],
      "--workshop-id specified more than once",
    ],
    [
      "--inception-session-id",
      ["--inception-session-id", "a", "--inception-session-id", "b"],
      "--inception-session-id specified more than once",
    ],
    [
      "--json-input",
      ["--json-input", "{}", "--json-input", "[]"],
      "--json-input specified more than once",
    ],
    [
      "--effort",
      ["--effort", "low", "--effort", "high"],
      "--effort specified more than once",
    ],
    [
      "--turn-index",
      ["--turn-index", "1", "--turn-index", "2"],
      "--turn-index specified more than once",
    ],
    [
      "--model-profile",
      ["--model-profile", "a", "--model-profile", "b"],
      "--model-profile specified more than once",
    ],
    [
      "--tier",
      ["--tier", "minimal", "--tier", "recommended"],
      "--tier specified more than once",
    ],
    [
      "--left-tier",
      ["--left-tier", "minimal", "--left-tier", "recommended"],
      "--left-tier specified more than once",
    ],
    [
      "--right-tier",
      ["--right-tier", "minimal", "--right-tier", "recommended"],
      "--right-tier specified more than once",
    ],
    [
      "--approver",
      ["--approver", "a", "--approver", "b"],
      "--approver specified more than once",
    ],
  ])("rejects a duplicate %s", (_flag, args, detail) => {
    expect(thrown(args)).toBe(`${usage}\n${detail}`);
  });

  it.each([
    ["--root"],
    ["--idea"],
    ["--session-id"],
    ["--workshop-id"],
    ["--inception-session-id"],
    ["--json-input"],
    ["--effort"],
    ["--turn-index"],
    ["--model-profile"],
    ["--tier"],
    ["--left-tier"],
    ["--right-tier"],
    ["--approver"],
  ])("rejects a missing value for %s", (flag) => {
    expect(thrown([flag])).toBe(`${usage}\nmissing value for ${flag}`);
    expect(thrown([flag, "--json"])).toBe(
      `${usage}\nmissing value for ${flag}`,
    );
  });

  it("rejects unknown options before checking a following value", () => {
    expect(thrown(["--unknown"])).toBe(`${usage}\nunknown option: --unknown`);
    expect(thrown(["positional"])).toBe(`${usage}\nunknown option: positional`);
    expect(thrown(["--unknown", "--json"])).toBe(
      `${usage}\nunknown option: --unknown`,
    );
  });

  it("lets a missing value win over a later duplicate", () => {
    expect(thrown(["--root", "/a", "--root"])).toBe(
      `${usage}\nmissing value for --root`,
    );
    expect(thrown(["--effort", "low", "--effort"])).toBe(
      `${usage}\nmissing value for --effort`,
    );
  });

  it("lets a duplicate constrained flag win over invalid later values", () => {
    expect(thrown(["--effort", "low", "--effort", "nope"])).toBe(
      `${usage}\n--effort specified more than once`,
    );
    expect(thrown(["--tier", "minimal", "--tier", "nope"])).toBe(
      `${usage}\n--tier specified more than once`,
    );
    expect(thrown(["--turn-index", "1", "--turn-index", "-1"])).toBe(
      `${usage}\n--turn-index specified more than once`,
    );
  });

  it("rejects invalid effort and blueprint tiers with the current messages", () => {
    expect(thrown(["--effort", "LOW"])).toBe(
      `${usage}\n--effort must be low, medium, or high`,
    );
    expect(thrown(["--tier", "Minimal"])).toBe(
      `${usage}\n--tier must be minimal, recommended, or extensible`,
    );
    expect(thrown(["--left-tier", "full"])).toBe(
      `${usage}\n--left-tier must be minimal, recommended, or extensible`,
    );
    expect(thrown(["--right-tier", "full"])).toBe(
      `${usage}\n--right-tier must be minimal, recommended, or extensible`,
    );
  });

  it.each([
    ["0", 0],
    ["00", 0],
    ["08", 8],
    ["10abc", 10],
    ["1.9", 1],
    ["+3", 3],
    [" 5", 5],
    ["-0", -0],
    ["0x10", 0],
    ["1e2", 1],
    ["3.0", 3],
  ])("keeps Number.parseInt behavior for --turn-index %j", (value, parsed) => {
    expect(parse(["--turn-index", value]).turnIndex).toBe(parsed);
  });

  it.each(["-1", "", "  ", "Infinity", "NaN"])(
    "rejects --turn-index %j as a non-negative integer",
    (value) => {
      expect(thrown(["--turn-index", value])).toBe(
        `${usage}\n--turn-index must be a non-negative integer`,
      );
    },
  );

  it("treats a -- turn-index token as a missing value", () => {
    expect(thrown(["--turn-index", "--1"])).toBe(
      `${usage}\nmissing value for --turn-index`,
    );
  });

  it("parses valid JSON input and rejects invalid JSON with the current message", () => {
    expect(parseAnswerJson('{"answer":1}', usage)).toEqual({ answer: 1 });
    expect(parseAnswerJson("[]", usage)).toEqual([]);
    expect(parseAnswerJson("null", usage)).toBeNull();
    expect(parseAnswerJson('"text"', usage)).toBe("text");
    expect(() => parseAnswerJson("{bad", usage)).toThrow(
      `${usage}\n--json-input must be valid JSON`,
    );
  });

  it("keeps foundation and inception command error bytes for parser failures", async () => {
    const unknown = await invoke(["foundation", "get", "--unknown-flag"]);
    expect(unknown.exitCode).toBe(2);
    expect(unknown.stdout).toEqual([]);
    expect(unknown.stderr).toEqual([
      `${foundationUsage}\nunknown option: --unknown-flag`,
    ]);

    const duplicate = await invoke(["inception", "get", "--json", "--json"]);
    expect(duplicate.exitCode).toBe(2);
    expect(duplicate.stderr).toEqual([
      `${inceptionUsage}\n--json specified more than once`,
    ]);

    const invalidJson = await invoke([
      "foundation",
      "answer",
      "--json-input",
      "{bad",
    ]);
    expect(invalidJson.exitCode).toBe(2);
    expect(invalidJson.stderr).toEqual([
      `${foundationUsage}\n--json-input must be valid JSON`,
    ]);
  });
});
