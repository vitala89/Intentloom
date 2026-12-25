import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type SkillCatalogMetadata,
  type SkillDiscoveryResult,
  type SkillLoadingLevel,
  type TrustClass,
  validateSkillCatalogMetadata,
  validateSkillDiscoveryResult,
} from "../packages/protocol/src/index.js";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const summaryPath = "packages/protocol/src/task-summary/task-summary.ts";
const catalogPath = "packages/protocol/src/skill/skill-catalog.ts";
const barrelMetrics = { effectiveCodeLines: 1171, physicalLines: 1217 };
const catalogMetrics = { effectiveCodeLines: 172, physicalLines: 188 };

const loadingLevelDefinition =
  'export type SkillLoadingLevel = "catalog" | "contract" | "procedure";';

const contextCostDefinition = `export interface SkillContextCost {
  readonly catalogCost: number;
  readonly contractCost: number;
  readonly procedureCost: number;
}`;

const catalogDefinition = `export interface SkillCatalogMetadata {
  readonly level: "catalog";
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly description: string;
  readonly packs: readonly string[];
  readonly roles: readonly string[];
  readonly trustClass: TrustClass;
  readonly compatibility: readonly string[];
  readonly capabilities: readonly string[];
  readonly permissions: readonly string[];
  readonly contextCost: SkillContextCost;
}`;

const contractDefinition = `export interface SkillExecutionContract extends Omit<
  SkillCatalogMetadata,
  "level"
> {
  readonly level: "contract";
  readonly inputs: readonly {
    readonly name: string;
    readonly description: string;
    readonly required: boolean;
  }[];
  readonly outputs: readonly {
    readonly name: string;
    readonly description: string;
  }[];
  readonly triggers: readonly string[];
  readonly toolRequirements: readonly string[];
  readonly executionConstraints: readonly string[];
}`;

const procedureDefinition = `export interface SkillProcedure extends Omit<SkillExecutionContract, "level"> {
  readonly level: "procedure";
  readonly content: string;
}`;

const decisionDefinition = `export interface SkillDiscoveryDecision {
  readonly skillId: string;
  readonly status: "selected" | "rejected" | "incompatible" | "unavailable";
  readonly reason: string;
}`;

const discoveryDefinition = `export interface SkillDiscoveryResult {
  readonly level: SkillLoadingLevel;
  readonly totalBudgetEstimate: number;
  readonly eagerBudgetEstimate: number;
  readonly budgetSavingsPercentage: number;
  readonly skills: readonly (
    SkillCatalogMetadata | SkillExecutionContract | SkillProcedure
  )[];
  readonly decisions: readonly SkillDiscoveryDecision[];
}`;

const validateCatalogSignature =
  "export function validateSkillCatalogMetadata(\n  value: unknown,\n): SkillCatalogMetadata {";
const validateDiscoverySignature =
  "export function validateSkillDiscoveryResult(\n  value: unknown,\n): SkillDiscoveryResult {";

const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

const loadingLevels = [
  "catalog",
  "contract",
  "procedure",
] as const satisfies readonly SkillLoadingLevel[];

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

const validCatalogSerialized =
  '{"level":"catalog","id":"safe-code-format","name":"Safe Code Format","version":"1.0.0","description":"Format code","packs":["quality"],"roles":["developer"],"trustClass":"canonical-policy","compatibility":["generic"],"capabilities":["format"],"permissions":["read"],"contextCost":{"catalogCost":10,"contractCost":20,"procedureCost":30}}';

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

const validDiscoverySerialized =
  '{"level":"catalog","totalBudgetEstimate":10,"eagerBudgetEstimate":20,"budgetSavingsPercentage":50,"skills":[{"level":"catalog","id":"safe-code-format","name":"Safe Code Format","version":"1.0.0","description":"Format code","packs":["quality"],"roles":["developer"],"trustClass":"canonical-policy","compatibility":["generic"],"capabilities":["format"],"permissions":["read"],"contextCost":{"catalogCost":10,"contractCost":20,"procedureCost":30}}],"decisions":[{"skillId":"safe-code-format","status":"selected","reason":"match"}]}';

describe("protocol skill catalog and discovery", () => {
  it("locks skill catalog extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const catalogSource = readFileSync(catalogPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(catalogSource, catalogPath)).toMatchObject(
      catalogMetrics,
    );
    expect(existsSync(summaryPath)).toBe(true);
    expect(existsSync(catalogPath)).toBe(true);
    expect(catalogSource).toContain(loadingLevelDefinition);
    expect(catalogSource).toContain(contextCostDefinition);
    expect(catalogSource).toContain(catalogDefinition);
    expect(catalogSource).toContain(contractDefinition);
    expect(catalogSource).toContain(procedureDefinition);
    expect(catalogSource).toContain(decisionDefinition);
    expect(catalogSource).toContain(discoveryDefinition);
    expect(catalogSource).toContain(validateCatalogSignature);
    expect(catalogSource).toContain(validateDiscoverySignature);
    expect(catalogSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(catalogSource).toContain('from "../protocol-validation-error.js"');
    expect(catalogSource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(catalogSource).toMatch(/^export type SkillLoadingLevel =/m);
    expect(catalogSource).toMatch(/^export interface SkillCatalogMetadata \{/m);
    expect(catalogSource).toMatch(
      /^export function validateSkillCatalogMetadata\(/m,
    );
    expect(catalogSource).toMatch(
      /^export function validateSkillDiscoveryResult\(/m,
    );
    expect(catalogSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(catalogSource).not.toMatch(/from ["']\.\/skill-proposal/);
    expect(catalogSource).not.toMatch(/from ["']\.\/skill-evaluation/);
    expect(source).not.toContain(loadingLevelDefinition);
    expect(source).not.toContain(contextCostDefinition);
    expect(source).not.toContain(catalogDefinition);
    expect(source).not.toContain(contractDefinition);
    expect(source).not.toContain(procedureDefinition);
    expect(source).not.toContain(decisionDefinition);
    expect(source).not.toContain(discoveryDefinition);
    expect(source).not.toContain(validateCatalogSignature);
    expect(source).not.toContain(validateDiscoverySignature);
    expect(source).toContain('from "./skill/skill-catalog.js"');
    expect(source).toContain(
      "export type {\n  SkillCatalogMetadata,\n  SkillContextCost,\n  SkillDiscoveryDecision,\n  SkillDiscoveryResult,\n  SkillExecutionContract,\n  SkillLoadingLevel,\n  SkillProcedure,\n};",
    );
    expect(source).toContain(
      "export { validateSkillCatalogMetadata, validateSkillDiscoveryResult };",
    );
    expect(source).not.toMatch(/^export type SkillLoadingLevel =/m);
    expect(source).not.toMatch(/^export interface SkillCatalogMetadata \{/m);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).not.toHaveProperty("./skill");
    expect(packageJson.exports).not.toHaveProperty("./skill-catalog");

    const protocol = await import("../packages/protocol/src/index.js");
    expect(typeof protocol.validateSkillCatalogMetadata).toBe("function");
    expect(typeof protocol.validateSkillDiscoveryResult).toBe("function");
  });

  it("locks validateSkillCatalogMetadata through the public API", () => {
    const accepted = validateSkillCatalogMetadata(validCatalog);
    expect(accepted).toStrictEqual(validCatalog);
    expect(accepted).not.toBe(validCatalog);
    expect(accepted.packs).toBe(validCatalog.packs);
    expect(accepted.roles).toBe(validCatalog.roles);
    expect(accepted.compatibility).toBe(validCatalog.compatibility);
    expect(accepted.capabilities).toBe(validCatalog.capabilities);
    expect(accepted.permissions).toBe(validCatalog.permissions);
    expect(accepted.contextCost).not.toBe(validCatalog.contextCost);
    expect(Object.keys(accepted)).toEqual([
      "level",
      "id",
      "name",
      "version",
      "description",
      "packs",
      "roles",
      "trustClass",
      "compatibility",
      "capabilities",
      "permissions",
      "contextCost",
    ]);
    expect(Object.keys(accepted.contextCost)).toEqual([
      "catalogCost",
      "contractCost",
      "procedureCost",
    ]);
    expect(JSON.stringify(accepted)).toBe(validCatalogSerialized);

    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        extra: "drop-me",
        inputs: [],
        content: "secret",
      }),
    ).toStrictEqual(validCatalog);
    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        packs: [],
        roles: [],
        compatibility: [],
        capabilities: [],
        permissions: [],
      }),
    ).toMatchObject({
      packs: [],
      roles: [],
      compatibility: [],
      capabilities: [],
      permissions: [],
    });
    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        permissions: ["write-secrets", ""],
      }).permissions,
    ).toEqual(["write-secrets", ""]);
    expect(validateSkillCatalogMetadata({ ...validCatalog, id: " " }).id).toBe(
      " ",
    );

    for (const trustClass of trustClasses) {
      expect(
        validateSkillCatalogMetadata({ ...validCatalog, trustClass })
          .trustClass,
      ).toBe(trustClass);
    }

    expect(
      validateSkillCatalogMetadata({ ...validCatalog, contextCost: {} }),
    ).toMatchObject({
      contextCost: { catalogCost: 0, contractCost: 0, procedureCost: 0 },
    });
    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        contextCost: {
          catalogCost: "1",
          contractCost: null,
          procedureCost: false,
        },
      }),
    ).toMatchObject({
      contextCost: { catalogCost: 0, contractCost: 0, procedureCost: 0 },
    });
    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        contextCost: {
          catalogCost: Number.NaN,
          contractCost: Number.POSITIVE_INFINITY,
          procedureCost: -1,
        },
      }).contextCost,
    ).toEqual({
      catalogCost: Number.NaN,
      contractCost: Number.POSITIVE_INFINITY,
      procedureCost: -1,
    });
    expect(
      JSON.stringify(
        validateSkillCatalogMetadata({
          ...validCatalog,
          contextCost: {
            catalogCost: Number.NaN,
            contractCost: Number.POSITIVE_INFINITY,
            procedureCost: -1,
          },
        }),
      ),
    ).toBe(
      '{"level":"catalog","id":"safe-code-format","name":"Safe Code Format","version":"1.0.0","description":"Format code","packs":["quality"],"roles":["developer"],"trustClass":"canonical-policy","compatibility":["generic"],"capabilities":["format"],"permissions":["read"],"contextCost":{"catalogCost":null,"contractCost":null,"procedureCost":-1}}',
    );
    expect(
      validateSkillCatalogMetadata({
        ...validCatalog,
        contextCost: { ...validCatalog.contextCost, extra: 1 },
      }),
    ).toStrictEqual(validCatalog);
  });

  it("locks validateSkillDiscoveryResult through the public API", () => {
    const accepted = validateSkillDiscoveryResult(validDiscovery);
    expect(accepted).toStrictEqual(validDiscovery);
    expect(accepted).not.toBe(validDiscovery);
    expect(accepted.skills).not.toBe(validDiscovery.skills);
    expect(accepted.decisions).not.toBe(validDiscovery.decisions);
    expect(Object.keys(accepted)).toEqual([
      "level",
      "totalBudgetEstimate",
      "eagerBudgetEstimate",
      "budgetSavingsPercentage",
      "skills",
      "decisions",
    ]);
    expect(JSON.stringify(accepted)).toBe(validDiscoverySerialized);

    expect(
      validateSkillDiscoveryResult({ ...validDiscovery, extra: 1 }),
    ).toStrictEqual(validDiscovery);

    for (const level of loadingLevels) {
      expect(
        validateSkillDiscoveryResult({ ...validDiscovery, level }).level,
      ).toBe(level);
    }

    expect(
      validateSkillDiscoveryResult({
        level: "procedure",
        skills: [],
        decisions: [],
      }),
    ).toStrictEqual({
      level: "procedure",
      totalBudgetEstimate: 0,
      eagerBudgetEstimate: 0,
      budgetSavingsPercentage: 0,
      skills: [],
      decisions: [],
    });
    expect(
      validateSkillDiscoveryResult({
        ...validDiscovery,
        totalBudgetEstimate: "10",
        eagerBudgetEstimate: null,
        budgetSavingsPercentage: false,
      }),
    ).toMatchObject({
      totalBudgetEstimate: 0,
      eagerBudgetEstimate: 0,
      budgetSavingsPercentage: 0,
    });
    expect(
      JSON.stringify(
        validateSkillDiscoveryResult({
          ...validDiscovery,
          totalBudgetEstimate: Number.NaN,
          eagerBudgetEstimate: Number.POSITIVE_INFINITY,
          budgetSavingsPercentage: -3,
        }),
      ),
    ).toBe(
      '{"level":"catalog","totalBudgetEstimate":null,"eagerBudgetEstimate":null,"budgetSavingsPercentage":-3,"skills":[{"level":"catalog","id":"safe-code-format","name":"Safe Code Format","version":"1.0.0","description":"Format code","packs":["quality"],"roles":["developer"],"trustClass":"canonical-policy","compatibility":["generic"],"capabilities":["format"],"permissions":["read"],"contextCost":{"catalogCost":10,"contractCost":20,"procedureCost":30}}],"decisions":[{"skillId":"safe-code-format","status":"selected","reason":"match"}]}',
    );

    const normalized = validateSkillDiscoveryResult({
      ...validDiscovery,
      level: "contract",
      skills: [
        {
          ...validCatalog,
          level: "contract",
          inputs: [{ name: "a", description: "b", required: true }],
          outputs: [],
          triggers: [],
          toolRequirements: [],
          executionConstraints: [],
          content: "secret",
        },
      ],
    });
    expect(normalized.level).toBe("contract");
    expect(normalized.skills).toStrictEqual([validCatalog]);
    expect(normalized.skills[0]).not.toHaveProperty("inputs");
    expect(normalized.skills[0]).not.toHaveProperty("content");

    expect(
      validateSkillDiscoveryResult({
        ...validDiscovery,
        decisions: [
          { skillId: "a", status: "selected", reason: "r", extra: 1 },
          { skillId: "b", status: "rejected", reason: "r" },
          { skillId: "c", status: "incompatible", reason: "r" },
          { skillId: "d", status: "unavailable", reason: "r" },
        ],
      }).decisions,
    ).toEqual([
      { skillId: "a", status: "selected", reason: "r" },
      { skillId: "b", status: "rejected", reason: "r" },
      { skillId: "c", status: "incompatible", reason: "r" },
      { skillId: "d", status: "unavailable", reason: "r" },
    ]);
  });
});
