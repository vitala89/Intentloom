import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  type ArtifactValidationResult,
  type ArtifactValidator,
} from "@intentloom/validator";

const parseFailureMessage = "document could not be parsed safely";
const validConfig = "schemaVersion: '1'\nprofile: generic\nadapters: [codex]\n";

let validator: ArtifactValidator;
beforeAll(async () => {
  validator = await createArtifactValidator(resolve("catalog/schemas"), {
    knownProfiles: ["generic"],
    knownWorkflows: ["feature-delivery"],
    supportedAdapters: ["codex"],
  });
});

function config(
  source: string,
  format: "json" | "yaml" | "skill" = "yaml",
): ArtifactValidationResult {
  return validator.validate({
    artifactType: "aif-config",
    documentPath: ".aif/config.yaml",
    format,
    source,
  });
}

function expectParseFailure(
  result: ArtifactValidationResult,
  code: string,
  artifactType: ArtifactValidationResult["artifactType"] = "aif-config",
  documentPath = ".aif/config.yaml",
): void {
  expect(result).toEqual({
    status: "invalid",
    artifactType,
    schemaId: `urn:aif:schema:${artifactType}:1`,
    schemaVersion: null,
    documentPath,
    structuralErrors: [{ code, message: parseFailureMessage, fieldPath: "" }],
    semanticErrors: [],
    warnings: [],
  });
}

describe("artifact parse characterization", () => {
  it("locks valid and invalid artifact result shapes", () => {
    const valid = config(validConfig);
    expect(Object.keys(valid)).toEqual([
      "status",
      "artifactType",
      "schemaId",
      "schemaVersion",
      "documentPath",
      "structuralErrors",
      "semanticErrors",
      "warnings",
      "document",
    ]);
    expect(valid).toEqual({
      status: "valid",
      artifactType: "aif-config",
      schemaId: "urn:aif:schema:aif-config:1",
      schemaVersion: "1",
      documentPath: ".aif/config.yaml",
      structuralErrors: [],
      semanticErrors: [],
      warnings: [],
      document: {
        schemaVersion: "1",
        profile: "generic",
        adapters: ["codex"],
      },
    });

    const parsed = config('{"schemaVersion":', "json");
    expect(Object.keys(parsed)).toEqual([
      "status",
      "artifactType",
      "schemaId",
      "schemaVersion",
      "documentPath",
      "structuralErrors",
      "semanticErrors",
      "warnings",
    ]);
    expectParseFailure(parsed, "json-malformed");
  });

  it("locks parser rejection codes and messages", () => {
    expect(config("schemaVersion: [").structuralErrors[0]?.message).toBe(
      parseFailureMessage,
    );
    expectParseFailure(config("schemaVersion: ["), "yaml-malformed");
    expectParseFailure(
      config("schemaVersion: '1'\nprofile: a\nprofile: b\nadapters: [codex]\n"),
      "yaml-duplicate-key",
    );
    expectParseFailure(
      config("schemaVersion: '1'\nprofile: !unsafe value\nadapters: [codex]\n"),
      "yaml-unsafe-tag",
    );
    expectParseFailure(
      config(
        `schemaVersion: '1'\nprofile: generic\nadapters: [codex]\npadding: ${"x".repeat(1024 * 1024)}\n`,
      ),
      "document-too-large",
    );

    let nested: unknown = "value";
    for (let index = 0; index < 70; index += 1) nested = { child: nested };
    expectParseFailure(
      config(JSON.stringify(nested), "json"),
      "document-too-deep",
    );
    expectParseFailure(
      config(
        "schemaVersion: '1'\nprofile: &cycle\n  child: *cycle\nadapters: [codex]\n",
      ),
      "document-cycle",
    );
    expectParseFailure(
      validator.validate({
        artifactType: "agent-skill",
        documentPath: "skills/demo/SKILL.md",
        format: "skill",
        source: "# no frontmatter\n",
      }),
      "skill-frontmatter-malformed",
      "agent-skill",
      "skills/demo/SKILL.md",
    );
  });

  it("locks rejection precedence across parse, object, version, and schema checks", () => {
    expectParseFailure(
      config(`{"schemaVersion":${"x".repeat(1024 * 1024)}`, "json"),
      "document-too-large",
    );
    expectParseFailure(config("[]broken", "json"), "json-malformed");
    expect(config("[]", "json").structuralErrors).toEqual([
      {
        code: "document-object-required",
        message: "document must be an object",
        fieldPath: "",
      },
    ]);
    expect(config("null", "json").structuralErrors[0]).toEqual({
      code: "document-object-required",
      message: "document must be an object",
      fieldPath: "",
    });
    expect(
      config("profile: generic\nadapters: [codex]\n").structuralErrors,
    ).toEqual([
      {
        code: "schema-version-missing",
        message: "required schema version is missing",
        fieldPath: "/schemaVersion",
      },
    ]);
    expect(
      config(JSON.stringify({ schemaVersion: 1, extra: true }), "json")
        .structuralErrors,
    ).toEqual([
      {
        code: "schema-version-missing",
        message: "required schema version is missing",
        fieldPath: "/schemaVersion",
      },
    ]);
    expect(
      config(
        "schemaVersion: '2'\nprofile: generic\nadapters: [codex]\nextra: true\n",
      ).structuralErrors,
    ).toEqual([
      {
        code: "schema-version-unsupported",
        message: "schema version is not supported",
        fieldPath: "/schemaVersion",
      },
    ]);
    expect(
      config(
        "schemaVersion: '1'\nprofile: generic\nadapters: [codex]\napiToken: private-value\n",
      ),
    ).toMatchObject({
      status: "invalid",
      schemaVersion: "1",
      structuralErrors: [
        {
          code: "schema-unknown-property",
          message: "property is not allowed",
          fieldPath: "/apiToken",
        },
      ],
      semanticErrors: [],
    });
  });

  it("locks semantic invalid result shape and fail-closed secret handling", () => {
    const semantic = config(
      "schemaVersion: '1'\nprofile: missing\nadapters: [codex]\n",
    );
    expect(Object.keys(semantic)).toEqual([
      "status",
      "artifactType",
      "schemaId",
      "schemaVersion",
      "documentPath",
      "structuralErrors",
      "semanticErrors",
      "warnings",
      "document",
    ]);
    expect(semantic).toMatchObject({
      status: "invalid",
      schemaId: "urn:aif:schema:aif-config:1",
      schemaVersion: "1",
      structuralErrors: [],
      semanticErrors: [
        {
          code: "profile-unsupported",
          message: "selected project profile is not available",
          fieldPath: "/profile",
        },
      ],
      warnings: [],
    });

    const secret = "SUPER-SECRET-PRIVATE-VALUE";
    const outcome = config(
      `schemaVersion: '1'\nprofile: generic\nadapters: [codex]\napiToken: ${secret}\n`,
    );
    expect(JSON.stringify(outcome)).not.toContain(secret);
    expect(JSON.stringify(outcome)).not.toContain("apiToken:");
    expect(config(`\uFEFF${validConfig}`).status).toBe("valid");
  });
});
