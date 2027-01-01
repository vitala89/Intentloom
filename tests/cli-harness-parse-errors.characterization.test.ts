import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseHarnessArguments } from "../packages/cli/src/commands/harness/harness-parse.js";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";

const usage =
  "Usage: intentloom harness <inspect|replay> --file SCORECARD.json [--root PATH] [--mode simulate|strict] [--json]\n" +
  "       intentloom harness benchmark --profile calibration|local-repeat [--warmup N] [--samples N] [--output PATH] [--root PATH] [--json]";

function thrown(args: readonly string[]) {
  try {
    parseHarnessArguments(args);
    throw new Error("expected parseHarnessArguments to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot: resolve("catalog") },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("harness argument parser error characterization", () => {
  it("rejects a missing or unknown subcommand with the harness usage text", () => {
    expect(thrown(["harness"])).toBe(usage);
    expect(thrown(["harness", "nope"])).toBe(usage);
  });

  it("requires --file for inspect and replay and --profile for benchmark", () => {
    expect(thrown(["harness", "inspect"])).toBe(
      "inspect requires --file SCORECARD.json",
    );
    expect(thrown(["harness", "replay"])).toBe(
      "replay requires --file SCORECARD.json",
    );
    expect(thrown(["harness", "inspect", "--file", ""])).toBe(
      "inspect requires --file SCORECARD.json",
    );
    expect(thrown(["harness", "benchmark"])).toBe(
      "harness benchmark requires --profile calibration|local-repeat",
    );
  });

  it.each([
    [
      ["harness", "inspect", "--file", "a", "--file", "b"],
      "harness --file specified more than once",
    ],
    [
      ["harness", "inspect", "--root", "/a", "--root", "/b", "--file", "s"],
      "harness --root specified more than once",
    ],
    [
      ["harness", "inspect", "--file", "s", "--json", "--json"],
      "harness --json specified more than once",
    ],
    [
      [
        "harness",
        "replay",
        "--file",
        "s",
        "--mode",
        "strict",
        "--mode",
        "simulate",
      ],
      "harness --mode specified more than once",
    ],
    [
      [
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--profile",
        "local-repeat",
      ],
      "harness --profile specified more than once",
    ],
    [
      [
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--warmup",
        "1",
        "--warmup",
        "2",
      ],
      "harness --warmup specified more than once",
    ],
    [
      [
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--samples",
        "1",
        "--samples",
        "2",
      ],
      "harness --samples specified more than once",
    ],
    [
      [
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--output",
        "a",
        "--output",
        "b",
      ],
      "harness --output specified more than once",
    ],
  ])("rejects duplicate flags: %j", (args, message) => {
    expect(thrown(args)).toBe(message);
  });

  it.each([
    [
      ["harness", "inspect", "--file", "s", "--mode", "strict"],
      "harness --mode is only supported by replay",
    ],
    [
      ["harness", "benchmark", "--profile", "calibration", "--file", "s"],
      "harness benchmark does not support --file",
    ],
    [
      ["harness", "inspect", "--file", "s", "--profile", "calibration"],
      "harness --profile is only supported by benchmark",
    ],
    [
      ["harness", "replay", "--file", "s", "--warmup", "1"],
      "harness --warmup is only supported by benchmark",
    ],
    [
      ["harness", "inspect", "--file", "s", "--samples", "1"],
      "harness --samples is only supported by benchmark",
    ],
    [
      ["harness", "inspect", "--file", "s", "--output", "x"],
      "harness --output is only supported by benchmark",
    ],
    [
      ["harness", "benchmark", "--profile", "calibration", "--mode", "strict"],
      "harness --mode is only supported by replay",
    ],
  ])(
    "rejects flags that the subcommand does not support: %j",
    (args, message) => {
      expect(thrown(args)).toBe(message);
    },
  );

  it.each([
    ["--root"],
    ["--file"],
    ["--mode"],
    ["--profile"],
    ["--warmup"],
    ["--samples"],
    ["--output"],
  ])("rejects a missing value for %s", (flag) => {
    const subcommand =
      flag === "--file" || flag === "--mode" ? "replay" : "benchmark";
    const prefix =
      subcommand === "replay"
        ? ["harness", "replay", "--file", "s"]
        : ["harness", "benchmark", "--profile", "calibration"];
    const args =
      flag === "--file"
        ? ["harness", "inspect", flag]
        : flag === "--profile"
          ? ["harness", "benchmark", flag]
          : [...prefix, flag];
    expect(thrown(args)).toBe(`missing value for ${flag}`);
    expect(thrown([...args, "--json"])).toBe(`missing value for ${flag}`);
  });

  it("rejects unknown options and positional tokens", () => {
    expect(thrown(["harness", "inspect", "--nope"])).toBe(
      "unknown harness option: --nope",
    );
    expect(thrown(["harness", "inspect", "scorecard.json"])).toBe(
      "unknown harness option: scorecard.json",
    );
  });

  it("rejects invalid constrained values with the current messages", () => {
    expect(thrown(["harness", "replay", "--file", "s", "--mode", "nope"])).toBe(
      "harness replay --mode must be simulate or strict",
    );
    expect(thrown(["harness", "benchmark", "--profile", "nope"])).toBe(
      "harness benchmark --profile must be calibration, local-repeat, or matrix-observation",
    );
    expect(
      thrown([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--warmup",
        "-1",
      ]),
    ).toBe("harness --warmup must be a non-negative integer");
    expect(
      thrown([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--samples",
        "1.9",
      ]),
    ).toBe("harness --samples must be a non-negative integer");
    expect(
      thrown([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--warmup",
        "10abc",
      ]),
    ).toBe("harness --warmup must be a non-negative integer");
  });

  it("keeps validation precedence: json duplicate, unknown, missing, then flag rules", () => {
    expect(thrown(["harness", "inspect", "--json", "--json", "--nope"])).toBe(
      "harness --json specified more than once",
    );
    expect(thrown(["harness", "inspect", "--nope", "--file"])).toBe(
      "unknown harness option: --nope",
    );
    expect(thrown(["harness", "inspect", "--file", "--json"])).toBe(
      "missing value for --file",
    );
    expect(
      thrown([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--file",
        "a",
        "--file",
        "b",
      ]),
    ).toBe("harness benchmark does not support --file");
    expect(
      thrown([
        "harness",
        "inspect",
        "--file",
        "s",
        "--mode",
        "strict",
        "--mode",
        "simulate",
      ]),
    ).toBe("harness --mode is only supported by replay");
    expect(
      thrown([
        "harness",
        "replay",
        "--file",
        "s",
        "--mode",
        "strict",
        "--mode",
        "nope",
      ]),
    ).toBe("harness --mode specified more than once");
    expect(
      thrown([
        "harness",
        "benchmark",
        "--profile",
        "calibration",
        "--warmup",
        "1",
        "--warmup",
      ]),
    ).toBe("missing value for --warmup");
    expect(thrown(["harness", "inspect", "--profile", "calibration"])).toBe(
      "harness --profile is only supported by benchmark",
    );
  });

  it("maps parser failures to CLI stderr and exit 2", async () => {
    const missing = await invoke(["harness", "inspect"]);
    expect(missing.exitCode).toBe(2);
    expect(missing.stdout).toEqual([]);
    expect(missing.stderr).toEqual(["inspect requires --file SCORECARD.json"]);

    const unknown = await invoke(["harness", "nope"]);
    expect(unknown.exitCode).toBe(2);
    expect(unknown.stderr).toEqual([usage]);
  });
});
