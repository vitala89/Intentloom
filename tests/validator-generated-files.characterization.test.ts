import { describe, expect, it } from "vitest";
import { checksum, generatedFile } from "@intentloom/core";
import { validateGeneratedFiles } from "@intentloom/validator";

const sources = ["policies/context-policy.md"] as const;

describe("generated-file diagnostics", () => {
  it("accepts a well-formed generated file", () => {
    expect(
      validateGeneratedFiles([generatedFile("AGENTS.md", "hello", sources)]),
    ).toEqual([]);
  });

  it("reports conflicting destinations", () => {
    const file = generatedFile("AGENTS.md", "hello", sources);
    expect(validateGeneratedFiles([file, file])).toEqual([
      {
        code: "conflicting-destination",
        path: "AGENTS.md",
        message: "more than one file has this destination",
      },
    ]);
  });

  it("locks path-traversal, missing-source, stale-checksum, and conflict order", () => {
    expect(
      validateGeneratedFiles([
        {
          path: "../escape.md",
          content: "x",
          sources: [],
          checksum: "dead",
        },
        {
          path: "../escape.md",
          content: "y",
          sources: [...sources],
          checksum: checksum("y"),
        },
      ]),
    ).toEqual([
      {
        code: "path-traversal",
        path: "../escape.md",
        message: "Error: output path escapes the project root: ../escape.md",
      },
      {
        code: "missing-source-attribution",
        path: "../escape.md",
        message: "generated files require canonical sources",
      },
      {
        code: "stale-generated-checksum",
        path: "../escape.md",
        message: "generated content has changed",
      },
      {
        code: "path-traversal",
        path: "../escape.md",
        message: "Error: output path escapes the project root: ../escape.md",
      },
      {
        code: "conflicting-destination",
        path: "../escape.md",
        message: "more than one file has this destination",
      },
    ]);
  });

  it("locks absolute-path and stale-checksum diagnostics", () => {
    expect(
      validateGeneratedFiles([
        {
          path: "/etc/passwd",
          content: "x",
          sources: [...sources],
          checksum: checksum("x"),
        },
      ]),
    ).toEqual([
      {
        code: "path-traversal",
        path: "/etc/passwd",
        message: "Error: output path must be project-relative: /etc/passwd",
      },
    ]);
    const file = generatedFile("AGENTS.md", "hello", sources);
    expect(
      validateGeneratedFiles([{ ...file, checksum: "0".repeat(64) }]),
    ).toEqual([
      {
        code: "stale-generated-checksum",
        path: "AGENTS.md",
        message: "generated content has changed",
      },
    ]);
  });
});
