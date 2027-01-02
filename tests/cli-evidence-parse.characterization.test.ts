import { cwd } from "node:process";
import { describe, expect, it } from "vitest";
import { parseEvidenceArguments } from "../packages/cli/src/commands/evidence/evidence-parse.js";

function thrown(args: readonly string[]) {
  try {
    parseEvidenceArguments(args);
    throw new Error("expected parseEvidenceArguments to throw");
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  }
}

describe("evidence parser characterization", () => {
  it("requires fetch, import, or analyze before reading flags", () => {
    expect(thrown(["evidence"])).toBe(
      "evidence requires fetch, import, or analyze",
    );
    expect(thrown(["evidence", "list", "--provider", "github"])).toBe(
      "evidence requires fetch, import, or analyze",
    );
    expect(thrown(["evidence", "Fetch", "--provider", "github"])).toBe(
      "evidence requires fetch, import, or analyze",
    );
  });

  it("defaults root to cwd, json to false, and omits unset optional fields", () => {
    const parsed = parseEvidenceArguments([
      "evidence",
      "import",
      "--provider",
      "github",
      "--project-key",
      "org/repo",
    ]);
    expect(parsed).toEqual({
      subcommand: "import",
      provider: "github",
      projectKey: "org/repo",
      root: cwd(),
      json: false,
    });
    expect(Object.keys(parsed)).toEqual([
      "subcommand",
      "provider",
      "projectKey",
      "root",
      "json",
    ]);
  });

  it("accepts every supported flag and keeps returned property order", () => {
    const parsed = parseEvidenceArguments([
      "evidence",
      "analyze",
      "--json",
      "--token",
      "secret",
      "--case-id",
      "case-1",
      "--file",
      "export.json",
      "--root",
      "/tmp/root",
      "--project-key",
      "group/project",
      "--provider",
      "gitlab",
    ]);
    expect(parsed).toEqual({
      subcommand: "analyze",
      provider: "gitlab",
      projectKey: "group/project",
      root: "/tmp/root",
      json: true,
      file: "export.json",
      caseId: "case-1",
      token: "secret",
    });
    expect(Object.keys(parsed)).toEqual([
      "subcommand",
      "provider",
      "projectKey",
      "root",
      "json",
      "file",
      "caseId",
      "token",
    ]);
  });

  it("keeps last-value-wins for --root and rejects other duplicate flags", () => {
    expect(
      parseEvidenceArguments([
        "evidence",
        "fetch",
        "--root",
        "one",
        "--root",
        "two",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]).root,
    ).toBe("two");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--json",
        "--json",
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
        "--provider",
        "github",
        "--provider",
        "gitlab",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("evidence --provider specified more than once");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--project-key",
        "a",
        "--project-key",
        "b",
        "--provider",
        "github",
      ]),
    ).toBe("evidence --project-key specified more than once");
    expect(
      thrown([
        "evidence",
        "import",
        "--file",
        "a.json",
        "--file",
        "b.json",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("evidence --file specified more than once");
    expect(
      thrown([
        "evidence",
        "analyze",
        "--case-id",
        "a",
        "--case-id",
        "b",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("evidence --case-id specified more than once");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--token",
        "a",
        "--token",
        "b",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]),
    ).toBe("evidence --token specified more than once");
  });

  it("accepts fetch-only flags on import and analyze", () => {
    expect(
      parseEvidenceArguments([
        "evidence",
        "import",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
        "--file",
        "export.json",
        "--token",
        "secret",
        "--case-id",
        "unused",
      ]),
    ).toMatchObject({
      subcommand: "import",
      file: "export.json",
      token: "secret",
      caseId: "unused",
    });
  });

  it("keeps an empty --token value and rejects an empty --project-key", () => {
    expect(
      parseEvidenceArguments([
        "evidence",
        "fetch",
        "--token",
        "",
        "--provider",
        "github",
        "--project-key",
        "org/repo",
      ]).token,
    ).toBe("");
    expect(
      thrown([
        "evidence",
        "fetch",
        "--provider",
        "github",
        "--project-key",
        "",
      ]),
    ).toBe("evidence fetch requires --project-key");
  });
});
