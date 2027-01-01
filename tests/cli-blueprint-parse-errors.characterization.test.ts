import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  blueprintUsage,
  parseBlueprintFlags,
} from "../packages/cli/src/commands/blueprint/blueprint-parse.js";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

function thrown(args: readonly string[]) {
  try {
    parseBlueprintFlags(args);
    throw new Error("expected parseBlueprintFlags to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCliEntry(
    args,
    { catalogRoot: resolve("catalog") },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

function usageError(detail: string) {
  return `${blueprintUsage}\n${detail}`;
}

describe("blueprint parser error characterization", () => {
  it.each([
    [["--json", "--json"], "--json specified more than once"],
    [
      ["--workshop-id", "a", "--workshop-id", "b"],
      "--workshop-id specified more than once",
    ],
    [
      ["--tier", "minimal", "--tier", "recommended"],
      "--tier specified more than once",
    ],
    [
      ["--left-tier", "minimal", "--left-tier", "recommended"],
      "--left-tier specified more than once",
    ],
    [
      ["--right-tier", "minimal", "--right-tier", "recommended"],
      "--right-tier specified more than once",
    ],
    [
      ["--approver", "a", "--approver", "b"],
      "--approver specified more than once",
    ],
  ] as const)("rejects duplicate flags: %j", (args, detail) => {
    expect(thrown(args)).toBe(usageError(detail));
  });

  it.each([
    [["--workshop-id"], "missing value for --workshop-id"],
    [["--workshop-id", "--json"], "missing value for --workshop-id"],
    [["--tier"], "missing value for --tier"],
    [["--left-tier", "--json"], "missing value for --left-tier"],
    [["--right-tier"], "missing value for --right-tier"],
    [["--approver"], "missing value for --approver"],
  ] as const)("rejects missing values: %j", (args, detail) => {
    expect(thrown(args)).toBe(usageError(detail));
  });

  it.each([
    [
      ["--tier", "Minimal"],
      "--tier must be minimal, recommended, or extensible",
    ],
    [
      ["--left-tier", "huge"],
      "--left-tier must be minimal, recommended, or extensible",
    ],
    [
      ["--right-tier", "huge"],
      "--right-tier must be minimal, recommended, or extensible",
    ],
    [
      ["huge", "recommended"],
      "--left-tier must be minimal, recommended, or extensible",
    ],
    [
      ["minimal", "huge"],
      "--right-tier must be minimal, recommended, or extensible",
    ],
    [
      ["nope", "also"],
      "--left-tier must be minimal, recommended, or extensible",
    ],
  ] as const)("rejects invalid tiers: %j", (args, detail) => {
    expect(thrown(args)).toBe(usageError(detail));
  });

  it("rejects unknown options with the usage text", () => {
    expect(thrown(["--nope"])).toBe(usageError("unknown option: --nope"));
    expect(thrown(["--json=true"])).toBe(
      usageError("unknown option: --json=true"),
    );
  });

  it("keeps validation precedence in scan order, then positional tiers", () => {
    expect(thrown(["--tier", "minimal", "--tier"])).toBe(
      usageError("missing value for --tier"),
    );
    expect(thrown(["--tier", "minimal", "--tier", "nope"])).toBe(
      usageError("--tier specified more than once"),
    );
    expect(thrown(["--tier", "nope", "--nope"])).toBe(
      usageError("--tier must be minimal, recommended, or extensible"),
    );
    expect(thrown(["--nope", "--json", "--json"])).toBe(
      usageError("unknown option: --nope"),
    );
    expect(thrown(["--json", "--json", "--nope"])).toBe(
      usageError("--json specified more than once"),
    );
    expect(thrown(["huge", "--tier", "nope"])).toBe(
      usageError("--tier must be minimal, recommended, or extensible"),
    );
    expect(thrown(["--nope", "huge", "nope"])).toBe(
      usageError("unknown option: --nope"),
    );
    expect(thrown(["huge", "nope", "--json"])).toBe(
      usageError("--left-tier must be minimal, recommended, or extensible"),
    );
  });

  it("maps parser failures and unknown blueprint names to CLI exit 2", async () => {
    const duplicate = await invoke([
      "blueprint",
      "propose",
      "--json",
      "--json",
    ]);
    expect(duplicate.exitCode).toBe(2);
    expect(duplicate.stdout).toEqual([]);
    expect(duplicate.stderr).toEqual([
      usageError("--json specified more than once"),
    ]);

    const unknownOption = await invoke([
      "blueprint",
      "propose",
      "--workshop-id",
      "w1",
      "--nope",
    ]);
    expect(unknownOption.exitCode).toBe(2);
    expect(unknownOption.stderr).toEqual([
      usageError("unknown option: --nope"),
    ]);

    const unknown = await invoke(["blueprint", "nope"]);
    expect(unknown.exitCode).toBe(2);
    expect(unknown.stderr).toEqual([blueprintUsage]);

    const missing = await invoke(["blueprint"]);
    expect(missing.exitCode).toBe(2);
    expect(missing.stderr).toEqual([blueprintUsage]);
  });
});
