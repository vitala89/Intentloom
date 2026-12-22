import { describe, expect, it } from "vitest";
import {
  ProtocolValidationError,
  type SkillCatalogMetadata,
  type SkillDiscoveryResult,
  validateSkillCatalogMetadata,
  validateSkillDiscoveryResult,
} from "../packages/protocol/src/index.js";

const validCatalog = {
  level: "catalog",
  id: "safe-code-format",
  name: "Safe Code Format",
  version: "1.0.0",
  description: "Format code",
  packs: ["quality"],
  roles: ["developer"],
  trustClass: "canonical-policy",
  compatibility: ["generic"],
  capabilities: ["format"],
  permissions: ["read"],
  contextCost: { catalogCost: 10, contractCost: 20, procedureCost: 30 },
} as const satisfies SkillCatalogMetadata;

const validDiscovery = {
  level: "catalog",
  totalBudgetEstimate: 10,
  eagerBudgetEstimate: 20,
  budgetSavingsPercentage: 50,
  skills: [validCatalog],
  decisions: [
    { skillId: "safe-code-format", status: "selected", reason: "match" },
  ],
} as const satisfies SkillDiscoveryResult;

function thrownProtocolError(run: () => unknown): {
  code: ProtocolValidationError["code"];
  message: string;
} {
  let caught: unknown;
  try {
    run();
  } catch (error) {
    caught = error;
  }
  expect(caught).toBeInstanceOf(ProtocolValidationError);
  const failure = caught as ProtocolValidationError;
  return { code: failure.code, message: failure.message };
}

describe("protocol skill catalog and discovery errors", () => {
  it("locks exact errors and rejection precedence for validateSkillCatalogMetadata", () => {
    expect(
      thrownProtocolError(() => validateSkillCatalogMetadata(null)),
    ).toEqual({
      code: -32602,
      message: "skill catalog metadata must be an object",
    });
    expect(thrownProtocolError(() => validateSkillCatalogMetadata([]))).toEqual(
      {
        code: -32602,
        message: "skill catalog metadata must be an object",
      },
    );
    expect(
      thrownProtocolError(() => validateSkillCatalogMetadata(undefined)),
    ).toEqual({
      code: -32602,
      message: "skill catalog metadata must be an object",
    });
    expect(
      thrownProtocolError(() => validateSkillCatalogMetadata("x")),
    ).toEqual({
      code: -32602,
      message: "skill catalog metadata must be an object",
    });
    expect(thrownProtocolError(() => validateSkillCatalogMetadata({}))).toEqual(
      {
        code: -32602,
        message: "level must be catalog",
      },
    );
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          level: "contract",
          trustClass: "nope",
        }),
      ),
    ).toEqual({ code: -32602, message: "level must be catalog" });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ level: "catalog" }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          trustClass: "nope",
          id: "",
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid trustClass" });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          contextCost: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "contextCost must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, contextCost: null }),
      ),
    ).toEqual({
      code: -32602,
      message: "contextCost must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, contextCost: [] }),
      ),
    ).toEqual({
      code: -32602,
      message: "contextCost must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          contextCost: null,
          id: "",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "contextCost must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, id: "" }),
      ),
    ).toEqual({ code: -32602, message: "id must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, name: "" }),
      ),
    ).toEqual({ code: -32602, message: "name must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, version: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "version must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, description: "" }),
      ),
    ).toEqual({
      code: -32602,
      message: "description must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, packs: undefined }),
      ),
    ).toEqual({
      code: -32602,
      message: "packs must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({ ...validCatalog, roles: [1] }),
      ),
    ).toEqual({
      code: -32602,
      message: "roles must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          compatibility: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "compatibility must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          capabilities: "x",
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "capabilities must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillCatalogMetadata({
          ...validCatalog,
          permissions: undefined,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "permissions must be an array of strings",
    });
  });

  it("locks exact errors and rejection precedence for validateSkillDiscoveryResult", () => {
    expect(
      thrownProtocolError(() => validateSkillDiscoveryResult(null)),
    ).toEqual({
      code: -32602,
      message: "skill discovery result must be an object",
    });
    expect(thrownProtocolError(() => validateSkillDiscoveryResult([]))).toEqual(
      {
        code: -32602,
        message: "skill discovery result must be an object",
      },
    );
    expect(
      thrownProtocolError(() => validateSkillDiscoveryResult(undefined)),
    ).toEqual({
      code: -32602,
      message: "skill discovery result must be an object",
    });
    expect(
      thrownProtocolError(() => validateSkillDiscoveryResult("x")),
    ).toEqual({
      code: -32602,
      message: "skill discovery result must be an object",
    });
    expect(thrownProtocolError(() => validateSkillDiscoveryResult({}))).toEqual(
      {
        code: -32602,
        message: "level must be a non-empty string",
      },
    );
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({ level: "nope" }),
      ),
    ).toEqual({ code: -32602, message: "invalid level" });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({ level: "catalog" }),
      ),
    ).toEqual({
      code: -32602,
      message: "skills must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({ level: "catalog", skills: [] }),
      ),
    ).toEqual({
      code: -32602,
      message: "decisions must be an array",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          skills: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "skill entry must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          skills: [{ level: "procedure", id: "x", content: "y" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "trustClass must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          skills: [{ ...validCatalog, trustClass: "nope" }],
          decisions: [{ skillId: "a", status: "nope", reason: "r" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid trustClass" });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          decisions: [null],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "decision must be an object",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          decisions: [{ skillId: "a", reason: "r" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "status must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          decisions: [{ skillId: "a", status: "nope", reason: "r" }],
        }),
      ),
    ).toEqual({ code: -32602, message: "invalid decision status" });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          decisions: [{ status: "selected", reason: "r" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "skillId must be a non-empty string",
    });
    expect(
      thrownProtocolError(() =>
        validateSkillDiscoveryResult({
          ...validDiscovery,
          decisions: [{ skillId: "a", status: "selected" }],
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reason must be a non-empty string",
    });
  });
});
