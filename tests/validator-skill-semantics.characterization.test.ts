import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  type ArtifactValidationIssue,
  type ArtifactValidator,
} from "@intentloom/validator";

const skillBody = `# aif-example

## Trigger

Use when testing. Do not trigger otherwise.

## Inputs

- input

## Exact outputs

Return output.

## Stop conditions

Stop when done.
`;

let validator: ArtifactValidator;

beforeAll(async () => {
  validator = await createArtifactValidator(resolve("catalog/schemas"));
});

function skill(
  body = skillBody,
  documentPath = "skills/aif-example/SKILL.md",
  skillPolicy?: "open-format" | "aif-catalog",
) {
  return validator.validate({
    artifactType: "agent-skill",
    documentPath,
    format: "skill",
    source: `---\nname: aif-example\ndescription: Example skill. Use when testing.\n---\n${body}`,
    ...(skillPolicy ? { skillPolicy } : {}),
  });
}

function expectSemantic(
  result: ReturnType<ArtifactValidator["validate"]>,
  errors: readonly ArtifactValidationIssue[],
): void {
  expect(result.status).toBe("invalid");
  expect(result.structuralErrors).toEqual([]);
  expect(result.semanticErrors).toEqual(errors);
}

const missingSection = (code: string): ArtifactValidationIssue => ({
  code,
  message: "required Intentloom policy section is missing",
  fieldPath: "",
});
const escapeIssue: ArtifactValidationIssue = {
  code: "skill-reference-escape",
  message: "skill reference must remain inside the skill directory",
  fieldPath: "",
};

describe("agent skill semantic characterization", () => {
  it("locks catalog policy sections, aliases, and open-format independence", () => {
    expect(skill(skillBody, undefined, "aif-catalog").status).toBe("valid");
    expect(
      skill(
        skillBody.replace("## Exact outputs", "## Outputs"),
        undefined,
        "aif-catalog",
      ).status,
    ).toBe("valid");
    expect(
      skill(
        skillBody.replace("## Stop conditions", "## Stop condition"),
        undefined,
        "aif-catalog",
      ).status,
    ).toBe("valid");
    expect(skill("# Portable\n\nUse this skill carefully.\n").status).toBe(
      "valid",
    );
    expect(
      skill(
        "# Portable\n\nUse this skill carefully.\n",
        undefined,
        "open-format",
      ).status,
    ).toBe("valid");
    expectSemantic(
      skill(
        "# Portable\n\nUse this skill carefully.\n",
        undefined,
        "aif-catalog",
      ),
      [
        missingSection("skill-trigger-required"),
        missingSection("skill-inputs-required"),
        missingSection("skill-outputs-required"),
        missingSection("skill-stop-condition-required"),
        {
          code: "skill-non-trigger-required",
          message:
            "Intentloom skills require an explicit non-trigger condition",
          fieldPath: "",
        },
      ],
    );
    expectSemantic(
      skill(
        skillBody.replace("## Inputs", "## Data"),
        undefined,
        "aif-catalog",
      ),
      [missingSection("skill-inputs-required")],
    );
    expectSemantic(
      skill(
        skillBody.replace("## Exact outputs", "## Results"),
        undefined,
        "aif-catalog",
      ),
      [missingSection("skill-outputs-required")],
    );
    expectSemantic(
      skill(
        skillBody.replace("## Trigger", "## Activation"),
        undefined,
        "aif-catalog",
      ),
      [missingSection("skill-trigger-required")],
    );
    expectSemantic(
      skill(
        skillBody.replace("## Stop conditions", "## Completion"),
        undefined,
        "aif-catalog",
      ),
      [missingSection("skill-stop-condition-required")],
    );
    expectSemantic(
      skill(
        skillBody.replace("Do not trigger otherwise.", "Use carefully."),
        undefined,
        "aif-catalog",
      ),
      [
        {
          code: "skill-non-trigger-required",
          message:
            "Intentloom skills require an explicit non-trigger condition",
          fieldPath: "",
        },
      ],
    );
  });

  it("locks directory names, fail-closed skill references, and diagnostic order", () => {
    expect(skill(skillBody, "skills\\aif-example\\SKILL.md").status).toBe(
      "valid",
    );
    expectSemantic(skill(skillBody, "skills/other/SKILL.md"), [
      {
        code: "skill-directory-name-mismatch",
        message: "skill name must match its parent directory",
        fieldPath: "/name",
      },
    ]);
    expect(
      skill(`${skillBody}\nSee [local](references/note.md).\n`).status,
    ).toBe("valid");
    expect(
      skill(`${skillBody}\nSee [docs](https://example.com).\n`).status,
    ).toBe("valid");
    expect(
      skill(`${skillBody}\nSee [m](mailto:dev@example.com) and [h](#top).\n`)
        .status,
    ).toBe("valid");
    expect(
      skill(`${skillBody}\nSee [outside](references/%zz.md).\n`).status,
    ).toBe("valid");
    for (const body of [
      `${skillBody}\nSee [outside](../outside.md).\n`,
      `${skillBody}\nSee [outside](<../outside.md>).\n`,
      `${skillBody}\nSee [outside](/etc/passwd).\n`,
      `${skillBody}\nSee [outside](references\\\\secret.md).\n`,
      `${skillBody}\nSee [outside](C:/Windows/x).\n`,
      `${skillBody}\nSee [outside](file:///etc/passwd).\n`,
      `${skillBody}\nSee [outside](references/%2e%2e/secret.md).\n`,
      `${skillBody}\nSee references/../secret.md\n`,
    ]) {
      expectSemantic(skill(body), [escapeIssue]);
    }
    expectSemantic(
      skill(`${skillBody}\nSee [a](../a.md) and [b](../b.md).\n`),
      [escapeIssue, escapeIssue],
    );
    expectSemantic(
      skill(
        `${skillBody
          .replace("## Trigger", "## Activation")
          .replace(
            "Do not trigger otherwise.",
            "Use carefully.",
          )}\nSee [outside](../outside.md).\n`,
        "skills/other/SKILL.md",
        "aif-catalog",
      ),
      [
        {
          code: "skill-directory-name-mismatch",
          message: "skill name must match its parent directory",
          fieldPath: "/name",
        },
        missingSection("skill-trigger-required"),
        {
          code: "skill-non-trigger-required",
          message:
            "Intentloom skills require an explicit non-trigger condition",
          fieldPath: "",
        },
        escapeIssue,
      ],
    );
  });
});
