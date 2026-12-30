import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { INTENTLOOM_VERSION } from "@intentloom/core";
import { runCli } from "../packages/cli/src/dispatch/dispatch-command.js";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

const catalogRoot = resolve("catalog");
const packedUsage = readFileSync(
  resolve("tests/fixtures/cli/dispatch-usage.txt"),
  "utf8",
);
const usage = packedUsage.endsWith("\n")
  ? packedUsage.slice(0, -1)
  : packedUsage;

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runCli(
    args,
    { catalogRoot },
    {
      stdout: (message) => stdout.push(message),
      stderr: (message) => stderr.push(message),
    },
  );
  return { exitCode, stdout, stderr };
}

describe("CLI usage characterization", () => {
  it.each([
    { label: "--help", args: ["--help"] },
    { label: "help", args: ["help"] },
    { label: "empty argv", args: [] },
  ])("prints the frozen usage text for $label", async ({ args }) => {
    const result = await invoke(args);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toEqual([usage]);
    expect(result.stderr).toEqual([]);
  });

  it("prints the current version and exits 0", async () => {
    const result = await invoke(["--version"]);
    expect(result.exitCode).toBe(0);
    expect(result.stdout).toEqual([INTENTLOOM_VERSION]);
    expect(result.stderr).toEqual([]);
    expect(INTENTLOOM_VERSION).toBe("1.0.2");
  });

  it("prints usage on stderr for an unknown command", async () => {
    const result = await invoke(["not-a-command"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual([usage]);
  });

  it("treats doctor --help as global usage", async () => {
    const stdout: string[] = [];
    const stderr: string[] = [];
    const exitCode = await runCliEntry(
      ["doctor", "--help"],
      { catalogRoot },
      {
        stdout: (message) => stdout.push(message),
        stderr: (message) => stderr.push(message),
      },
    );
    expect(exitCode).toBe(0);
    expect(stdout).toEqual([usage]);
    expect(stderr).toEqual([]);
  });

  it("rejects a missing doctor root value before the operation", async () => {
    const result = await invoke(["doctor", "--root"]);
    expect(result.exitCode).toBe(2);
    expect(result.stdout).toEqual([]);
    expect(result.stderr).toEqual(["missing value for --root"]);
  });
});
