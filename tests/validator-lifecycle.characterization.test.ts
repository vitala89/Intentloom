import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  type ArtifactType,
  type ArtifactValidationIssue,
  type ArtifactValidator,
} from "@intentloom/validator";

const brief = {
  schemaVersion: "1",
  id: "F-1",
  title: "Feature",
  status: "draft",
  priority: "high",
  effort: "m",
  risk: "medium",
  impact: "Improves safety",
  ownerMode: "team",
  problem: "Invalid documents pass",
  userValue: "Clear failures",
  goal: "Validate",
  scope: ["schemas"],
  outOfScope: ["network"],
  acceptanceCriteria: ["invalid input fails"],
  architectureBoundaries: ["local only"],
  reuseCandidates: ["validator"],
  contextPack: "plans/F-1-context.json",
  allowedFiles: ["packages/validator/src/index.ts"],
  forbiddenFiles: [".env"],
  edgeCases: ["malformed input"],
  verification: ["pnpm test"],
  liveVerification: false,
  technicalDebtDecision: "none",
  stopCondition: "All checks pass",
};
const changeRequest = {
  schemaVersion: "1",
  changeId: "C-1",
  relatedFeature: "F-1",
  originalSpecification: "plans/F-1.json",
  requestedChange: "Add field",
  reason: "Needed",
  scopeImpact: "Small",
  architectureImpact: "None",
  dataMigrationImpact: "None",
  testImpact: "Add cases",
  acceptanceCriteriaChanges: [],
  decision: "pending",
};
const debt = {
  schemaVersion: "1",
  id: "TD-1",
  status: "active",
  severity: "medium",
  area: "validation",
  description: "Gap",
  reasonAccepted: "Schedule",
  workaround: "Manual check",
  doNot: "Do not bypass",
  risk: "Invalid data",
  resolutionTrigger: "Before release",
  relatedFeature: "F-1",
  relatedFiles: ["packages/validator/src/index.ts"],
};

let validator: ArtifactValidator;

beforeAll(async () => {
  validator = await createArtifactValidator(resolve("catalog/schemas"), {
    knownProfiles: ["generic"],
    knownWorkflows: ["feature-delivery"],
    supportedAdapters: ["codex"],
  });
});

function validateJson(
  artifactType: ArtifactType,
  document: unknown,
  semanticContext?: Parameters<
    ArtifactValidator["validate"]
  >[0]["semanticContext"],
) {
  return validator.validate({
    artifactType,
    documentPath: `artifacts/${artifactType}.json`,
    format: "json",
    source: JSON.stringify(document),
    ...(semanticContext ? { semanticContext } : {}),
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

describe("artifact lifecycle and reference characterization", () => {
  it("returns structural errors before semantic config checks", () => {
    const structural = validateJson("aif-config", {
      schemaVersion: "1",
      profile: "missing",
      adapters: ["codex"],
      extra: true,
    });
    expect(structural.status).toBe("invalid");
    expect(structural.semanticErrors).toEqual([]);
    expect(structural.structuralErrors).toEqual([
      {
        code: "schema-unknown-property",
        message: "property is not allowed",
        fieldPath: "/extra",
      },
    ]);
  });

  it("locks lifecycle transitions, document references, and multi-error order", () => {
    expect(
      validateJson(
        "feature-brief",
        { ...brief, status: "approved" },
        { previousDocument: { status: "draft" } },
      ).status,
    ).toBe("valid");
    expect(
      validateJson("feature-brief", { ...brief, status: "done" }).status,
    ).toBe("valid");
    expectSemantic(
      validateJson(
        "feature-brief",
        { ...brief, status: "done" },
        { previousDocument: { status: "draft" } },
      ),
      [
        {
          code: "lifecycle-transition-invalid",
          message: "artifact lifecycle transition is not allowed",
          fieldPath: "/status",
        },
      ],
    );
    expect(
      validateJson("change-request", changeRequest, {
        previousDocument: { decision: "deferred" },
      }).status,
    ).toBe("valid");
    expectSemantic(
      validateJson("change-request", changeRequest, {
        previousDocument: { decision: "accepted" },
      }),
      [
        {
          code: "lifecycle-transition-invalid",
          message: "artifact lifecycle transition is not allowed",
          fieldPath: "/decision",
        },
      ],
    );
    expectSemantic(
      validateJson("feature-brief", brief, { knownDocumentPaths: [] }),
      [
        {
          code: "feature-reference-missing",
          message: "referenced context pack is not available",
          fieldPath: "/contextPack",
        },
      ],
    );
    expect(
      validateJson("feature-brief", brief, {
        knownDocumentPaths: ["plans/F-1-context.json"],
      }).status,
    ).toBe("valid");
    expectSemantic(
      validateJson("change-request", changeRequest, { knownFeatureIds: [] }),
      [
        {
          code: "feature-reference-missing",
          message: "related feature is not available",
          fieldPath: "/relatedFeature",
        },
      ],
    );
    expectSemantic(
      validateJson("technical-debt", debt, { knownFeatureIds: [] }),
      [
        {
          code: "feature-reference-missing",
          message: "related feature is not available",
          fieldPath: "/relatedFeature",
        },
      ],
    );
    expectSemantic(
      validateJson("technical-debt", debt, { knownProjectPaths: [] }),
      [
        {
          code: "related-file-missing",
          message: "related file is not available in the project",
          fieldPath: "/relatedFiles",
        },
      ],
    );
    expectSemantic(
      validateJson(
        "technical-debt",
        { ...debt, status: "rejected" },
        {
          previousDocument: { status: "active" },
          knownFeatureIds: [],
          knownProjectPaths: [],
        },
      ),
      [
        {
          code: "lifecycle-transition-invalid",
          message: "artifact lifecycle transition is not allowed",
          fieldPath: "/status",
        },
        {
          code: "feature-reference-missing",
          message: "related feature is not available",
          fieldPath: "/relatedFeature",
        },
        {
          code: "related-file-missing",
          message: "related file is not available in the project",
          fieldPath: "/relatedFiles",
        },
      ],
    );
  });
});
