import { describe, expect, it } from "vitest";
import { parseEvidenceArguments } from "../packages/cli/src/commands/evidence/evidence-parse.js";
import { runEvidenceCommand } from "../packages/cli/src/commands/evidence/evidence-command.js";

function thrown(args: readonly string[]) {
  try {
    parseEvidenceArguments(args);
    throw new Error("expected parseEvidenceArguments to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

async function invoke(args: readonly string[]) {
  const stdout: string[] = [];
  const stderr: string[] = [];
  const exitCode = await runEvidenceCommand(args, {
    stdout: (message) => stdout.push(message),
    stderr: (message) => stderr.push(message),
  });
  return { exitCode, stdout, stderr };
}

describe("evidence parser error characterization", () => {
  it("rejects unknown options, missing values, and invalid providers", () => {
    expect(thrown(["evidence", "fetch", "--unknown"])).toBe(
      "unknown evidence option: --unknown",
    );
    expect(thrown(["evidence", "fetch", "--provider", "github", "extra"])).toBe(
      "unknown evidence option: extra",
    );
    expect(thrown(["evidence", "fetch", "--provider"])).toBe(
      "missing value for --provider",
    );
    expect(
      thrown([
        "evidence",
        "fetch",
        "--provider",
        "--json",
        "--project-key",
        "k",
      ]),
    ).toBe("missing value for --provider");
    expect(thrown(["evidence", "fetch"])).toBe(
      "--provider must be github or gitlab",
    );
    expect(
      thrown([
        "evidence",
        "fetch",
        "--provider",
        "bitbucket",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("--provider must be github or gitlab");
    expect(thrown(["evidence", "analyze", "--provider", "github"])).toBe(
      "evidence analyze requires --project-key",
    );
  });

  it("lets scan order decide which parse error wins", () => {
    expect(
      thrown([
        "evidence",
        "fetch",
        "--json",
        "--json",
        "--unknown",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("evidence --json specified more than once");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--unknown",
        "--json",
        "--json",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("unknown evidence option: --unknown");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--provider",
        "--unknown",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("missing value for --provider");
    expect(thrown(["evidence", "fetch", "--unknown"])).toBe(
      "unknown evidence option: --unknown",
    );
  });

  it("maps parser failures to stderr and exit 2", async () => {
    expect(await invoke(["evidence"])).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["evidence requires fetch, import, or analyze"],
    });
    expect(await invoke(["evidence", "fetch", "--provider", "github"])).toEqual(
      {
        exitCode: 2,
        stdout: [],
        stderr: ["evidence fetch requires --project-key"],
      },
    );
    expect(
      await invoke([
        "evidence",
        "import",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
        "--json",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["evidence import requires --file and --project-key"],
    });
    expect(
      await invoke([
        "evidence",
        "analyze",
        "--provider",
        "gitlab",
        "--project-key",
        "group/project",
      ]),
    ).toEqual({
      exitCode: 2,
      stdout: [],
      stderr: ["evidence analyze requires --file and --project-key"],
    });
  });
});
