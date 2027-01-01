import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { foundationUsage } from "../packages/cli/src/commands/foundation/foundation-parse.js";
import {
  foundationScaffoldUsage,
  parseScaffoldFlags,
} from "../packages/cli/src/commands/foundation/foundation-scaffold-parse.js";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

function thrown(args: readonly string[]) {
  try {
    parseScaffoldFlags(args);
    throw new Error("expected parseScaffoldFlags to throw");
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
  return `${foundationScaffoldUsage}\n${detail}`;
}

describe("foundation scaffold parser error characterization", () => {
  it.each([
    [["--json", "--json"], "--json specified more than once"],
    [
      ["--workshop-id", "a", "--workshop-id", "b"],
      "--workshop-id specified more than once",
    ],
    [["--root", "a", "--root", "b"], "--root specified more than once"],
    [
      ["--plan-id", "a", "--plan-id", "b"],
      "--plan-id specified more than once",
    ],
    [
      ["--existing-paths", "a", "--existing-paths", "b"],
      "--existing-paths specified more than once",
    ],
    [
      ["--granted-capabilities", "a", "--granted-capabilities", "b"],
      "--granted-capabilities specified more than once",
    ],
  ] as const)("rejects duplicate flags: %j", (args, detail) => {
    expect(thrown(args)).toBe(usageError(detail));
  });

  it.each([
    [["--workshop-id"], "missing value for --workshop-id"],
    [["--workshop-id", "--json"], "missing value for --workshop-id"],
    [["--root"], "missing value for --root"],
    [["--plan-id"], "missing value for --plan-id"],
    [["--existing-paths"], "missing value for --existing-paths"],
    [
      ["--granted-capabilities", "--json"],
      "missing value for --granted-capabilities",
    ],
  ] as const)("rejects missing values: %j", (args, detail) => {
    expect(thrown(args)).toBe(usageError(detail));
  });

  it("rejects unexpected arguments with the usage text", () => {
    expect(thrown(["nope"])).toBe(usageError("unexpected argument: nope"));
    expect(thrown(["--nope"])).toBe(usageError("unexpected argument: --nope"));
  });

  it("keeps validation precedence in scan order", () => {
    expect(thrown(["--root", "--root", "x"])).toBe(
      usageError("missing value for --root"),
    );
    expect(thrown(["nope", "--json", "--json"])).toBe(
      usageError("unexpected argument: nope"),
    );
    expect(thrown(["--json", "--json", "nope"])).toBe(
      usageError("--json specified more than once"),
    );
    expect(thrown(["--workshop-id", "a", "--json", "--json"])).toBe(
      usageError("--json specified more than once"),
    );
  });

  it("maps parser failures and unknown scaffold names to CLI exit 2", async () => {
    const duplicate = await invoke([
      "foundation",
      "scaffold-prepare",
      "--json",
      "--json",
    ]);
    expect(duplicate.exitCode).toBe(2);
    expect(duplicate.stdout).toEqual([]);
    expect(duplicate.stderr).toEqual([
      usageError("--json specified more than once"),
    ]);

    const unexpected = await invoke([
      "foundation",
      "scaffold-apply",
      "--workshop-id",
      "w1",
      "extra",
    ]);
    expect(unexpected.exitCode).toBe(2);
    expect(unexpected.stderr).toEqual([
      usageError("unexpected argument: extra"),
    ]);

    const unknown = await invoke(["foundation", "scaffold-nope"]);
    expect(unknown.exitCode).toBe(2);
    expect(unknown.stderr).toEqual([foundationUsage]);
  });
});
