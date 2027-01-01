import { describe, expect, it } from "vitest";
import {
  parseSpecializedPacksFlags,
  specializedPacksExternalUsage,
  specializedPacksUsage,
} from "../packages/cli/src/commands/specialized-packs/specialized-packs-parse.js";
import { runCliEntry } from "../packages/cli/src/cli-entry.js";

function thrown(args: readonly string[], usage: string) {
  try {
    parseSpecializedPacksFlags(args, usage);
    throw new Error("expected parseSpecializedPacksFlags to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  try {
    const exitCode = await runCliEntry(
      args,
      { catalogRoot: "catalog" },
      {
        stdout: (message) => stdout.push(message),
        stderr: (message) => stderr.push(message),
      },
    );
    return { kind: "exit" as const, exitCode, stdout, stderr };
  } catch (error) {
    return {
      kind: "reject" as const,
      message: error instanceof Error ? error.message : String(error),
    };
  }
}

function usageError(usage: string, detail: string) {
  return `${usage}\n${detail}`;
}

describe("specialized packs parser error characterization", () => {
  it("rejects a duplicate --json flag", () => {
    expect(thrown(["--json", "--json"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "--json specified more than once"),
    );
    expect(thrown(["--json", "--json"], specializedPacksExternalUsage)).toBe(
      usageError(
        specializedPacksExternalUsage,
        "--json specified more than once",
      ),
    );
  });

  it.each([
    [["--root"], "missing value for --root"],
    [["--root", "--json"], "missing value for --root"],
    [["--pack-id"], "missing value for --pack-id"],
    [["--pack-ids"], "missing value for --pack-ids"],
    [["--pack-ids", "--json"], "missing value for --pack-ids"],
    [["--manifest-file"], "missing value for --manifest-file"],
    [["--manifest-json", "--json"], "missing value for --manifest-json"],
    [["--source-json"], "missing value for --source-json"],
    [["--approval-file"], "missing value for --approval-file"],
    [["--approval-json"], "missing value for --approval-json"],
    [["--declared-publisher"], "missing value for --declared-publisher"],
    [["--declared-license", "--json"], "missing value for --declared-license"],
  ] as const)("rejects missing values: %j", (args, detail) => {
    expect(thrown(args, specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, detail),
    );
  });

  it("rejects unknown arguments with the caller usage text", () => {
    expect(thrown(["nope"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "unknown argument: nope"),
    );
    expect(thrown(["--nope"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "unknown argument: --nope"),
    );
    expect(thrown(["--json=true"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "unknown argument: --json=true"),
    );
    expect(thrown([""], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "unknown argument: "),
    );
    expect(thrown(["--wrong"], specializedPacksExternalUsage)).toBe(
      usageError(specializedPacksExternalUsage, "unknown argument: --wrong"),
    );
  });

  it("keeps validation precedence in scan order", () => {
    expect(thrown(["--root", "--nope"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "missing value for --root"),
    );
    expect(thrown(["nope", "--json", "--json"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "unknown argument: nope"),
    );
    expect(thrown(["--json", "--json", "nope"], specializedPacksUsage)).toBe(
      usageError(specializedPacksUsage, "--json specified more than once"),
    );
    expect(
      thrown(
        ["--root", "/a", "--root", "/b", "--json", "--json"],
        specializedPacksUsage,
      ),
    ).toBe(
      usageError(specializedPacksUsage, "--json specified more than once"),
    );
  });

  it("rejects parser failures from the CLI instead of mapping them to exit 2", async () => {
    const duplicate = await invoke([
      "specialized-packs",
      "list",
      "--json",
      "--json",
    ]);
    expect(duplicate).toEqual({
      kind: "reject",
      message: usageError(
        specializedPacksUsage,
        "--json specified more than once",
      ),
    });

    const missing = await invoke(["specialized-packs", "list", "--root"]);
    expect(missing).toEqual({
      kind: "reject",
      message: usageError(specializedPacksUsage, "missing value for --root"),
    });

    const unknown = await invoke(["specialized-packs", "list", "nope"]);
    expect(unknown).toEqual({
      kind: "reject",
      message: usageError(specializedPacksUsage, "unknown argument: nope"),
    });

    const external = await invoke([
      "specialized-packs",
      "external",
      "preview",
      "--wrong",
    ]);
    expect(external).toEqual({
      kind: "reject",
      message: usageError(
        specializedPacksExternalUsage,
        "unknown argument: --wrong",
      ),
    });
  });

  it("maps unknown subcommands to usage on stderr with exit 2", async () => {
    const missing = await invoke(["specialized-packs"]);
    expect(missing).toEqual({
      kind: "exit",
      exitCode: 2,
      stdout: [],
      stderr: [`${specializedPacksUsage}\n${specializedPacksExternalUsage}`],
    });

    const unknown = await invoke(["specialized-packs", "unknown"]);
    expect(unknown).toEqual({
      kind: "exit",
      exitCode: 2,
      stdout: [],
      stderr: [`${specializedPacksUsage}\n${specializedPacksExternalUsage}`],
    });

    const external = await invoke(["specialized-packs", "external", "unknown"]);
    expect(external).toEqual({
      kind: "exit",
      exitCode: 2,
      stdout: [],
      stderr: [specializedPacksExternalUsage],
    });
  });
});
