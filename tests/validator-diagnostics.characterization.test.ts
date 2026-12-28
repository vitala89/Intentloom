import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  ArtifactValidationError,
  createArtifactValidator,
  validateCanonicalReferences,
  validateConfigDocument,
  validateManifest,
  validateSkillDocuments,
  validateSkillSet,
  type ArtifactValidator,
} from "@intentloom/validator";

const validSkill = "---\nname: aif-test\ndescription: Test skill\n---\n";
const catalogBody = `# aif-example

## Trigger

Use when testing. Do not trigger otherwise.

## Inputs

- input

## Exact outputs

Return output.

## Stop conditions

Stop when done.
`;
const catalogSkill = {
  path: "skills/aif-example/SKILL.md",
  content: `---\nname: aif-example\ndescription: Example skill. Use when testing.\n---\n${catalogBody}`,
};

let validator: ArtifactValidator;
beforeAll(async () => {
  validator = await createArtifactValidator(resolve("catalog/schemas"));
});

describe("artifact validation diagnostics", () => {
  it("locks malformed and duplicate skill document diagnostics", () => {
    expect(
      validateSkillDocuments([
        { path: "a/SKILL.md", content: validSkill },
        { path: "b/SKILL.md", content: validSkill },
        { path: "c/SKILL.md", content: "# bad" },
        {
          path: "d/SKILL.md",
          content: "---\nname: BAD\ndescription: x\n---\n",
        },
      ]),
    ).toEqual([
      {
        code: "duplicate-skill-name",
        path: "b/SKILL.md",
        message: "aif-test also appears in a/SKILL.md",
      },
      {
        code: "malformed-skill",
        path: "c/SKILL.md",
        message: "c/SKILL.md: missing YAML frontmatter",
      },
      {
        code: "malformed-skill",
        path: "d/SKILL.md",
        message: "d/SKILL.md: invalid skill name",
      },
    ]);
  });

  it("locks invalid and valid configuration document diagnostics", () => {
    expect(validateConfigDocument("profile: generic")).toEqual([
      {
        code: "invalid-config",
        message: "config does not satisfy Intentloom schema version 1",
      },
    ]);
    expect(validateConfigDocument("[]")).toEqual([
      {
        code: "invalid-config",
        message: "config does not satisfy Intentloom schema version 1",
      },
    ]);
    expect(validateConfigDocument("schemaVersion: [")).toEqual([
      {
        code: "invalid-config",
        message:
          "Flow sequence in block collection must be sufficiently indented and end with a ] at line 1, column 17:\n\nschemaVersion: [\n                ^\n",
      },
    ]);
    expect(
      validateConfigDocument(
        "schemaVersion: '1'\nprofile: generic\nadapters: [codex]\n",
      ),
    ).toEqual([]);
  });

  it("locks invalid and valid manifest diagnostics", () => {
    expect(validateManifest(null)).toEqual([
      { code: "invalid-manifest", message: "manifest must be an object" },
    ]);
    expect(validateManifest("lock")).toEqual([
      { code: "invalid-manifest", message: "manifest must be an object" },
    ]);
    expect(validateManifest({})).toEqual([
      {
        code: "invalid-manifest",
        message: "manifest requires lockVersion and frameworkVersion",
      },
    ]);
    expect(
      validateManifest({ lockVersion: "1", frameworkVersion: "0.1.0" }),
    ).toEqual([]);
  });

  it("locks broken canonical reference diagnostics and order", () => {
    expect(
      validateCanonicalReferences(
        ["policies/missing.md", "policies/context-policy.md", "x.md"],
        ["policies/context-policy.md"],
      ),
    ).toEqual([
      {
        code: "broken-canonical-reference",
        path: "policies/missing.md",
        message: "reference does not exist in the supplied canonical catalog",
      },
      {
        code: "broken-canonical-reference",
        path: "x.md",
        message: "reference does not exist in the supplied canonical catalog",
      },
    ]);
  });

  it("locks catalog duplicate skill-set errors and open-format copies", () => {
    const catalog = validateSkillSet(validator, [catalogSkill, catalogSkill], {
      aifCatalogPolicy: true,
    });
    expect(catalog.errors).toEqual([
      {
        code: "duplicate-skill-name",
        message: "skill names must be unique within the catalog",
        fieldPath: "/name",
      },
    ]);
    expect(catalog.results.map((result) => result.status)).toEqual([
      "valid",
      "valid",
    ]);
    expect(catalog.results[0]).toMatchObject({
      status: "valid",
      artifactType: "agent-skill",
      schemaId: "urn:aif:schema:agent-skill:1",
      schemaVersion: "1",
      documentPath: "skills/aif-example/SKILL.md",
      structuralErrors: [],
      semanticErrors: [],
      warnings: [],
    });

    const open = validateSkillSet(validator, [catalogSkill, catalogSkill]);
    expect(open.errors).toEqual([]);
    expect(open.results.map((result) => result.status)).toEqual([
      "valid",
      "valid",
    ]);

    const mixed = validateSkillSet(
      validator,
      [{ path: "a/SKILL.md", content: "# bad" }, catalogSkill, catalogSkill],
      { aifCatalogPolicy: true },
    );
    expect(mixed.errors).toEqual(catalog.errors);
    expect(mixed.results[0]?.status).toBe("invalid");
    expect(
      mixed.results[0]?.structuralErrors.map((issue) => issue.code),
    ).toEqual(["skill-frontmatter-malformed"]);
  });

  it("locks the ArtifactValidationError public contract", () => {
    const issues = [
      { code: "demo-code", message: "m", fieldPath: "/x" },
    ] as const;
    const error = new ArtifactValidationError("demo-code", issues);
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(ArtifactValidationError);
    expect(error.name).toBe("Error");
    expect(error.message).toBe("demo-code");
    expect(error.code).toBe("demo-code");
    expect(error.issues).toEqual(issues);
  });
});
