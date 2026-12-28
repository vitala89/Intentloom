import { resolve } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import {
  createArtifactValidator,
  type ArtifactType,
  type ArtifactValidationIssue,
  type ArtifactValidator,
  type ArtifactValidatorPolicy,
} from "@intentloom/validator";

const schemaRoot = resolve("catalog/schemas");
const policy: ArtifactValidatorPolicy = {
  knownProfiles: ["generic"],
  knownWorkflows: ["feature-delivery"],
  supportedAdapters: ["codex"],
};
const checksum = "a".repeat(64);
const metadata = {
  schemaVersion: "1",
  metadataFormatVersion: "1",
  frameworkVersion: "0.1.0-alpha.0",
  adapterOutputVersion: "0.1.0",
  adapterId: "aif:generated-files",
  canonicalSourceId: "b".repeat(64),
};
const config = {
  schemaVersion: "1",
  profile: "generic",
  adapters: ["codex"],
};
const manifest = {
  ...metadata,
  lockVersion: "1",
  ownershipPolicy: "aif-owned-generated",
  profile: "generic",
  schemaVersions: {
    config: "1",
    manifestLock: "1",
    sourceMap: "1",
    planning: "1",
    agentSkillPolicy: "1",
  },
  adapters: [{ id: "codex", version: "0.1.0" }],
  sourceHashes: [{ id: "policies/core.md", checksum }],
  generated: [],
};
const sourceMap = { ...metadata, files: [] };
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
const contextPack = {
  schemaVersion: "1",
  taskId: "F-1",
  mustRead: ["docs/spec.md"],
  readIfNeeded: [],
  excluded: [],
  forbiddenToChange: [".env"],
  relevantSourceAreas: ["packages/validator"],
  contextMode: "minimal",
  expansionReasons: [],
  fileBudget: 12,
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
const extensionManifest = {
  $schema: "urn:aif:schema:extension-manifest:1",
  extensionId: "ext:org/graphify-provider",
  name: "Graphify Code-Graph Provider",
  category: "knowledge-provider",
  version: "1.2.0",
  publisher: { name: "Intentloom Ecosystem" },
  compatibility: { intentloomCore: "^0.2.0" },
  license: { spdxId: "MIT" },
};
const extensionLock = {
  lockVersion: 1,
  updatedAt: "2026-07-24T02:49:00Z",
  extensions: {
    "ext:org/graphify-provider": {
      extensionId: "ext:org/graphify-provider",
      category: "knowledge-provider",
      requestedVersion: "^1.2.0",
      resolvedVersion: "1.2.0",
      integrity:
        "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
      grantedCapabilities: {},
      approvedAt: "2026-07-24T02:49:00Z",
      approvedBy: "human-interactive",
    },
  },
};
const skillSource =
  "---\nname: aif-example\ndescription: Example skill. Use when testing.\n---\n# aif-example\n\n## Trigger\n\nUse when testing. Do not trigger otherwise.\n\n## Inputs\n\n- input\n\n## Exact outputs\n\nReturn output.\n\n## Stop conditions\n\nStop when done.\n";

let validator: ArtifactValidator;
let openValidator: ArtifactValidator;

beforeAll(async () => {
  validator = await createArtifactValidator(schemaRoot, policy);
  openValidator = await createArtifactValidator(schemaRoot);
});

function validateJson(
  artifactType: ArtifactType,
  document: unknown,
  semanticContext?: Parameters<
    ArtifactValidator["validate"]
  >[0]["semanticContext"],
  target: ArtifactValidator = validator,
) {
  return target.validate({
    artifactType,
    documentPath: `artifacts/${artifactType}.json`,
    format: "json",
    source: JSON.stringify(document),
    ...(semanticContext ? { semanticContext } : {}),
  });
}

function expectAccepted(artifactType: ArtifactType, document: unknown): void {
  const result = validateJson(artifactType, document);
  expect(result.status).toBe("valid");
  expect(result.structuralErrors).toEqual([]);
  expect(result.semanticErrors).toEqual([]);
}

function expectSemantic(
  result: ReturnType<ArtifactValidator["validate"]>,
  errors: readonly ArtifactValidationIssue[],
): void {
  expect(result.status).toBe("invalid");
  expect(result.structuralErrors).toEqual([]);
  expect(result.semanticErrors).toEqual(errors);
}

describe("artifact semantic characterization", () => {
  it("accepts one document for every artifact type", () => {
    expectAccepted("aif-config", config);
    expectAccepted("manifest-lock", manifest);
    expectAccepted("source-map", sourceMap);
    expectAccepted("feature-brief", brief);
    expectAccepted("context-pack", contextPack);
    expectAccepted("change-request", changeRequest);
    expectAccepted("technical-debt", debt);
    expectAccepted("extension-manifest", extensionManifest);
    expectAccepted("extension-lock", extensionLock);
    const skill = validator.validate({
      artifactType: "agent-skill",
      documentPath: "skills/aif-example/SKILL.md",
      format: "skill",
      source: skillSource,
      skillPolicy: "aif-catalog",
    });
    expect(skill.status).toBe("valid");
    expect(skill.semanticErrors).toEqual([]);
  });

  it("locks policy-dependent config codes, messages, and order", () => {
    expect(
      validateJson(
        "aif-config",
        { ...config, profile: "missing" },
        undefined,
        openValidator,
      ).status,
    ).toBe("valid");
    expectSemantic(
      validateJson("aif-config", { ...config, profile: "missing" }),
      [
        {
          code: "profile-unsupported",
          message: "selected project profile is not available",
          fieldPath: "/profile",
        },
      ],
    );
    expectSemantic(
      validateJson("aif-config", { ...config, adapters: ["cursor"] }),
      [
        {
          code: "adapter-capability-unsupported",
          message: "selected adapter is not supported by this runtime",
          fieldPath: "/adapters",
        },
      ],
    );
    expectSemantic(
      validateJson("aif-config", { ...config, workflows: ["missing"] }),
      [
        {
          code: "workflow-unsupported",
          message: "enabled workflow is not available",
          fieldPath: "/workflows",
        },
      ],
    );
    expectSemantic(
      validateJson("aif-config", {
        ...config,
        profile: "missing",
        adapters: ["cursor"],
        workflows: ["missing"],
      }),
      [
        {
          code: "profile-unsupported",
          message: "selected project profile is not available",
          fieldPath: "/profile",
        },
        {
          code: "adapter-capability-unsupported",
          message: "selected adapter is not supported by this runtime",
          fieldPath: "/adapters",
        },
        {
          code: "workflow-unsupported",
          message: "enabled workflow is not available",
          fieldPath: "/workflows",
        },
      ],
    );
  });

  it("locks metadata, manifest, and context-pack semantic rejections", () => {
    const duplicateDestination = validateJson("manifest-lock", {
      ...manifest,
      generated: [
        { path: "AGENTS.md", checksum },
        { path: "agents.md", checksum },
      ],
    });
    expect(duplicateDestination.semanticErrors[0]?.code).toBe(
      "metadata-duplicate-destination",
    );
    expectSemantic(duplicateDestination, [
      {
        code: "metadata-duplicate-destination",
        message: "metadata destinations must be unique after normalization",
        fieldPath: "",
      },
    ]);
    expectSemantic(
      validateJson("source-map", {
        ...sourceMap,
        files: [
          {
            path: "caf\u00e9.md",
            checksum,
            sources: ["policies/core.md"],
            ownership: "aif-owned-generated",
          },
          {
            path: "cafe\u0301.md",
            checksum,
            sources: ["policies/core.md"],
            ownership: "aif-owned-generated",
          },
        ],
      }),
      [
        {
          code: "metadata-duplicate-destination",
          message: "metadata destinations must be unique after normalization",
          fieldPath: "",
        },
      ],
    );
    expectSemantic(
      validateJson("manifest-lock", {
        ...manifest,
        adapters: [manifest.adapters[0], { id: "codex", version: "9.0.0" }],
      }),
      [
        {
          code: "manifest-duplicate-adapter",
          message: "adapters identifiers must be unique",
          fieldPath: "/adapters",
        },
      ],
    );
    expectSemantic(
      validateJson("manifest-lock", {
        ...manifest,
        sourceHashes: [
          manifest.sourceHashes[0],
          { id: "policies/core.md", checksum: "d".repeat(64) },
        ],
      }),
      [
        {
          code: "manifest-duplicate-source",
          message: "sourceHashes identifiers must be unique",
          fieldPath: "/sourceHashes",
        },
      ],
    );
    expectSemantic(
      validateJson("manifest-lock", {
        ...manifest,
        generated: [
          { path: "AGENTS.md", checksum },
          { path: "AGENTS.md", checksum },
        ],
        adapters: [manifest.adapters[0], { id: "codex", version: "9.0.0" }],
        sourceHashes: [
          manifest.sourceHashes[0],
          { id: "policies/core.md", checksum: "d".repeat(64) },
        ],
      }),
      [
        {
          code: "metadata-duplicate-destination",
          message: "metadata destinations must be unique after normalization",
          fieldPath: "",
        },
        {
          code: "manifest-duplicate-adapter",
          message: "adapters identifiers must be unique",
          fieldPath: "/adapters",
        },
        {
          code: "manifest-duplicate-source",
          message: "sourceHashes identifiers must be unique",
          fieldPath: "/sourceHashes",
        },
      ],
    );
    expectSemantic(
      validateJson("context-pack", {
        ...contextPack,
        excluded: ["docs/spec.md"],
      }),
      [
        {
          code: "context-path-set-overlap",
          message: "a path cannot be both required and excluded",
          fieldPath: "/excluded",
        },
      ],
    );
  });
});
