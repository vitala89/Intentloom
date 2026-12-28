import { readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  type ArtifactValidationInput,
  type ArtifactValidationIssue,
} from "@intentloom/validator";

const bundledSchemas = resolve("catalog/schemas");
const validConfig = {
  schemaVersion: "1",
  profile: "generic",
  adapters: ["codex"],
};

function configInput(
  document: Record<string, unknown>,
): ArtifactValidationInput {
  return {
    artifactType: "aif-config",
    documentPath: ".aif/config.yaml",
    format: "json",
    source: JSON.stringify(document),
  };
}

function validatorSources(): string {
  const files: string[] = [];
  const visit = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
      const path = join(directory, entry.name);
      if (entry.isDirectory()) visit(path);
      else if (entry.name.endsWith(".ts")) files.push(path);
    }
  };
  visit("packages/validator/src");
  return files.map((path) => readFileSync(path, "utf8")).join("\n");
}

describe("schema mapping characterization", () => {
  it("locks Ajv structural mapping, JSON Pointer escaping, and sort order", async () => {
    const validator = await createArtifactValidator(bundledSchemas);
    const cases: readonly [
      Record<string, unknown>,
      readonly ArtifactValidationIssue[],
    ][] = [
      [validConfig, []],
      [
        { schemaVersion: "1", profile: "generic" },
        [
          {
            code: "schema-required-property",
            message: "required property is missing",
            fieldPath: "/adapters",
          },
        ],
      ],
      [
        { schemaVersion: "1", profile: 1, adapters: ["codex"] },
        [
          {
            code: "schema-type-mismatch",
            message: "property has the wrong type",
            fieldPath: "/profile",
          },
        ],
      ],
      [
        { ...validConfig, extra: true },
        [
          {
            code: "schema-unknown-property",
            message: "property is not allowed",
            fieldPath: "/extra",
          },
        ],
      ],
      [
        { ...validConfig, profile: "Generic" },
        [
          {
            code: "schema-constraint-failed",
            message: "property does not satisfy the schema",
            fieldPath: "/profile",
          },
        ],
      ],
      [
        { ...validConfig, adapters: ["nope"] },
        [
          {
            code: "schema-constraint-failed",
            message: "property does not satisfy the schema",
            fieldPath: "/adapters/0",
          },
        ],
      ],
      [
        { ...validConfig, "a/b~c": 1 },
        [
          {
            code: "schema-unknown-property",
            message: "property is not allowed",
            fieldPath: "/a~1b~0c",
          },
        ],
      ],
      [
        {
          ...validConfig,
          frameworkCompatibility: { minimum: "1.0.0", extra: true },
        },
        [
          {
            code: "schema-unknown-property",
            message: "property is not allowed",
            fieldPath: "/frameworkCompatibility/extra",
          },
        ],
      ],
      [
        { ...validConfig, frameworkCompatibility: {} },
        [
          {
            code: "schema-required-property",
            message: "required property is missing",
            fieldPath: "/frameworkCompatibility/minimum",
          },
        ],
      ],
      [
        { schemaVersion: "1", profile: 1, extraB: true, extraA: true },
        [
          {
            code: "schema-required-property",
            message: "required property is missing",
            fieldPath: "/adapters",
          },
          {
            code: "schema-unknown-property",
            message: "property is not allowed",
            fieldPath: "/extraA",
          },
          {
            code: "schema-unknown-property",
            message: "property is not allowed",
            fieldPath: "/extraB",
          },
          {
            code: "schema-type-mismatch",
            message: "property has the wrong type",
            fieldPath: "/profile",
          },
        ],
      ],
      [
        { ...validConfig, frameworkCompatibility: { minimum: 1 } },
        [
          {
            code: "schema-type-mismatch",
            message: "property has the wrong type",
            fieldPath: "/frameworkCompatibility/minimum",
          },
        ],
      ],
    ];
    for (const [document, expected] of cases) {
      expect(
        validator.validate(configInput(document)).structuralErrors,
      ).toEqual(expected);
    }
  });

  it("locks schema identity, parse-before-schema precedence, and Ajv security options", async () => {
    const validator = await createArtifactValidator(bundledSchemas);
    expect(validator.validate(configInput(validConfig))).toMatchObject({
      status: "valid",
      schemaId: "urn:aif:schema:aif-config:1",
      schemaVersion: "1",
    });
    expect(
      validator.validate({
        artifactType: "aif-config",
        documentPath: ".aif/config.yaml",
        format: "json",
        source: "{",
      }).structuralErrors,
    ).toEqual([
      {
        code: "json-malformed",
        message: "document could not be parsed safely",
        fieldPath: "",
      },
    ]);
    expect(
      validator.validate({
        artifactType: "manifest-lock",
        documentPath: ".aif/manifest.lock.json",
        format: "json",
        source: JSON.stringify({ lockVersion: "1" }),
      }).structuralErrors,
    ).toEqual([
      {
        code: "schema-version-missing",
        message: "required schema version is missing",
        fieldPath: "/schemaVersion",
      },
    ]);

    const sources = validatorSources();
    expect(sources).toContain("new Ajv2020({");
    expect(sources).toContain("allErrors: true");
    expect(sources).toContain("coerceTypes: false");
    expect(sources).toContain("messages: false");
    expect(sources).toContain("strict: true");
    expect(sources).toContain("useDefaults: false");
    expect(sources).toContain(
      "`${fieldPath(left)}:${left.keyword}`.localeCompare(",
    );
  });
});
