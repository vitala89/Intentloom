import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  type SkillProposal,
  type SkillProposalState,
  type TrustClass,
  validateSkillProposal,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const proposalPath = "packages/protocol/src/skill/skill-proposal.ts";
const evaluationPath = "packages/protocol/src/skill/skill-evaluation.ts";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
  "./neutron-graph-snapshot": "./src/neutron/graph/neutron-graph.ts",
  "./neutron-session-activity":
    "./src/neutron/session/neutron-session-activity.ts",
  "./neutron-graph-mutation":
    "./src/neutron/mutation/neutron-graph-mutation.ts",
  "./neutron-mutation-apply":
    "./src/neutron/mutation/apply/neutron-mutation-apply.ts",
  "./neutron-mutation-approval":
    "./src/neutron/mutation/approval/neutron-mutation-approval.ts",
  "./neutron-mutation-approval-intent":
    "./src/neutron/mutation/approval/neutron-mutation-approval-intent.ts",
  "./neutron-mutation-approve-apply-result":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-result.ts",
  "./neutron-mutation-approve-apply-rpc":
    "./src/neutron/mutation/approval/neutron-mutation-approve-apply-rpc.ts",
  "./neutron-mutation-proposal-candidate":
    "./src/neutron/mutation/proposal/neutron-mutation-proposal-candidate.ts",
  "./neutron-mutation-review-artifact":
    "./src/neutron/mutation/review/neutron-mutation-review-artifact.ts",
  "./neutron-mutation-review-view":
    "./src/neutron/mutation/review/neutron-mutation-review-view.ts",
  "./neutron-mutation-status-result":
    "./src/neutron/mutation/status/neutron-mutation-status-result.ts",
  "./neutron-mutation-status-rpc":
    "./src/neutron/mutation/status/neutron-mutation-status-rpc.ts",
  "./neutron-mutation-undo":
    "./src/neutron/mutation/undo/neutron-mutation-undo.ts",
  "./neutron-mutation-undo-execution":
    "./src/neutron/mutation/undo/neutron-mutation-undo-execution.ts",
  "./neutron-mutation-undo-request":
    "./src/neutron/mutation/undo/neutron-mutation-undo-request.ts",
  "./neutron-mutation-undo-result":
    "./src/neutron/mutation/undo/neutron-mutation-undo-result.ts",
  "./neutron-mutation-undo-snapshot":
    "./src/neutron/mutation/undo/neutron-mutation-undo-snapshot.ts",
  "./neutron-mutation-verification":
    "./src/neutron/mutation/verification/neutron-mutation-verification.ts",
  "./neutron-mutation-verification-retry-result":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-result.ts",
  "./neutron-mutation-verification-retry-rpc":
    "./src/neutron/mutation/verification/neutron-mutation-verification-retry-rpc.ts",
  "./approved-apply": "./src/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const proposalMetrics = { effectiveCodeLines: 181, physicalLines: 195 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const stateDefinition = `export type SkillProposalState =
  | "proposed"
  | "under-review"
  | "approved"
  | "rejected"
  | "active"
  | "deprecated"
  | "archived"
  | "superseded"
  | "rolled-back";`;

const proposalDefinition = `export interface SkillProposal {
  readonly schemaVersion: "1";
  readonly id: string;
  readonly name: string;
  readonly version: string;
  readonly state: SkillProposalState;
  readonly sourceTaskIds: readonly string[];
  readonly observedPattern: string;
  readonly confidence: number;
  readonly uncertainty: string;
  readonly requestedCapabilities: readonly string[];
  readonly supportedProfiles: readonly string[];
  readonly validationExpectations: readonly string[];
  readonly privacyImpact: string;
  readonly licenseNotice?: string;
  readonly trustClass: TrustClass;
  readonly content: string;
  readonly approvalEvidence?: string;
  readonly previousVersion?: string;
  readonly createdAt: string;
  readonly updatedAt: string;
}`;

const validateProposalSignature =
  "export function validateSkillProposal(value: unknown): SkillProposal {";

const catalogDefinition = `export interface SkillCatalogMetadata {`;
const neutronSubagentDefinition = `export type NeutronSubagentRole =`;

const proposalStates = [
  "proposed",
  "under-review",
  "approved",
  "rejected",
  "active",
  "deprecated",
  "archived",
  "superseded",
  "rolled-back",
] as const satisfies readonly SkillProposalState[];

const trustClasses = [
  "canonical-policy",
  "verified-evidence",
  "user-supplied",
  "agent-generated",
] as const satisfies readonly TrustClass[];

const validProposal = {
  schemaVersion: "1",
  id: "prop-001",
  name: "auth-guard-pattern",
  version: "1.0.0",
  state: "proposed",
  sourceTaskIds: ["task-101"],
  observedPattern: "Pattern X",
  confidence: 0.85,
  uncertainty: "Low risk",
  requestedCapabilities: ["auth"],
  supportedProfiles: ["api"],
  validationExpectations: ["Pass unit tests"],
  privacyImpact: "None",
  trustClass: "agent-generated",
  content: "# Instructions",
  createdAt: "2026-07-26T00:00:00.000Z",
  updatedAt: "2026-07-26T00:00:00.000Z",
} as const satisfies SkillProposal;

const validProposalSerialized =
  '{"schemaVersion":"1","id":"prop-001","name":"auth-guard-pattern","version":"1.0.0","state":"proposed","sourceTaskIds":["task-101"],"observedPattern":"Pattern X","confidence":0.85,"uncertainty":"Low risk","requestedCapabilities":["auth"],"supportedProfiles":["api"],"validationExpectations":["Pass unit tests"],"privacyImpact":"None","trustClass":"agent-generated","content":"# Instructions","createdAt":"2026-07-26T00:00:00.000Z","updatedAt":"2026-07-26T00:00:00.000Z"}';

describe("protocol skill proposal (P2.B16 Stage A)", () => {
  it("locks skill proposal extraction structure, baseline metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const proposalSource = readFileSync(proposalPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(proposalSource, proposalPath)).toMatchObject(
      proposalMetrics,
    );
    expect(existsSync(proposalPath)).toBe(true);
    expect(existsSync(evaluationPath)).toBe(true);
    expect(proposalSource).toContain(stateDefinition);
    expect(proposalSource).toContain(proposalDefinition);
    expect(proposalSource).toContain(validateProposalSignature);
    expect(proposalSource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(proposalSource).toContain('from "../protocol-validation-error.js"');
    expect(proposalSource).toContain(
      'from "../lifecycle/lifecycle-contracts.js"',
    );
    expect(proposalSource).toMatch(/^export type SkillProposalState =/m);
    expect(proposalSource).toMatch(/^export interface SkillProposal \{/m);
    expect(proposalSource).toMatch(/^export function validateSkillProposal\(/m);
    expect(proposalSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain(stateDefinition);
    expect(source).not.toContain(proposalDefinition);
    expect(source).not.toContain(validateProposalSignature);
    expect(source).toContain('from "./skill/skill-proposal.js"');
    expect(source).toContain('export * from "./skill/skill-proposal.js"');
    expect(source).toContain('export * from "./skill/skill-proposal.js"');
    expect(source).not.toMatch(/^export type SkillProposalState =/m);
    expect(source).not.toContain(catalogDefinition);
    expect(
      readFileSync("packages/protocol/src/skill/skill-catalog.ts", "utf8"),
    ).toContain(catalogDefinition);
    expect(source).toContain(neutronSubagentDefinition);
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toContain('from "./semantic-ranking/semantic-ranking.js"');

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./skill");
    expect(packageJson.exports).not.toHaveProperty("./skill-proposal");
    expect(packageJson.exports).not.toHaveProperty("./skill-proposal.ts");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.validateSkillProposal).toBe("function");
  });

  it("records zero protocol SCCs and layer violations on the live tree", () => {
    const sources = loadTrackedSources();
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: false }),
    ).toEqual([]);
    expect(
      cyclesForRoot(sources, protocolRoot, { includeReexports: true }),
    ).toEqual([]);

    const report = collectDependencyReport(sources);
    expect(
      report.cycles.filter(
        (cycle: { root: string; files: string[] }) =>
          cycle.root === protocolRoot ||
          cycle.files.some((file) => file.includes("packages/protocol/")),
      ),
    ).toEqual([]);
    expect(
      report.layerViolations.filter((violation: string) =>
        violation.includes("protocol"),
      ),
    ).toEqual([]);
  }, 60_000);

  it("locks validateSkillProposal through the public API", () => {
    const accepted = validateSkillProposal(validProposal);
    expect(accepted).toStrictEqual(validProposal);
    expect(accepted).not.toBe(validProposal);
    expect(accepted.sourceTaskIds).toBe(validProposal.sourceTaskIds);
    expect(accepted.requestedCapabilities).toBe(
      validProposal.requestedCapabilities,
    );
    expect(accepted.supportedProfiles).toBe(validProposal.supportedProfiles);
    expect(accepted.validationExpectations).toBe(
      validProposal.validationExpectations,
    );
    expect(Object.keys(accepted)).toEqual([
      "schemaVersion",
      "id",
      "name",
      "version",
      "state",
      "sourceTaskIds",
      "observedPattern",
      "confidence",
      "uncertainty",
      "requestedCapabilities",
      "supportedProfiles",
      "validationExpectations",
      "privacyImpact",
      "trustClass",
      "content",
      "createdAt",
      "updatedAt",
    ]);
    expect(JSON.stringify(accepted)).toBe(validProposalSerialized);

    expect(
      validateSkillProposal({ ...validProposal, extra: "drop-me" }),
    ).toStrictEqual(validProposal);
    expect(
      validateSkillProposal({
        ...validProposal,
        sourceTaskIds: [],
        requestedCapabilities: [],
        supportedProfiles: [],
        validationExpectations: [],
      }),
    ).toMatchObject({
      sourceTaskIds: [],
      requestedCapabilities: [],
      supportedProfiles: [],
      validationExpectations: [],
    });
    expect(
      validateSkillProposal({
        ...validProposal,
        sourceTaskIds: [""],
      }).sourceTaskIds,
    ).toEqual([""]);
    expect(
      validateSkillProposal({
        ...validProposal,
        sourceTaskIds: ["a", "a"],
      }).sourceTaskIds,
    ).toEqual(["a", "a"]);
    expect(validateSkillProposal({ ...validProposal, id: " " }).id).toBe(" ");

    for (const state of proposalStates) {
      expect(validateSkillProposal({ ...validProposal, state }).state).toBe(
        state,
      );
    }
    for (const trustClass of trustClasses) {
      expect(
        validateSkillProposal({ ...validProposal, trustClass }).trustClass,
      ).toBe(trustClass);
    }

    expect(
      validateSkillProposal({ ...validProposal, confidence: undefined }),
    ).toMatchObject({ confidence: 0.5 });
    expect(
      validateSkillProposal({ ...validProposal, confidence: "0.9" }),
    ).toMatchObject({ confidence: 0.5 });
    expect(
      validateSkillProposal({ ...validProposal, confidence: -1 }).confidence,
    ).toBe(-1);
    expect(
      validateSkillProposal({ ...validProposal, confidence: 2 }).confidence,
    ).toBe(2);
    expect(
      JSON.stringify(
        validateSkillProposal({ ...validProposal, confidence: Number.NaN }),
      ),
    ).toContain('"confidence":null');
    expect(
      JSON.stringify(
        validateSkillProposal({
          ...validProposal,
          confidence: Number.POSITIVE_INFINITY,
        }),
      ),
    ).toContain('"confidence":null');

    expect(
      validateSkillProposal({
        ...validProposal,
        licenseNotice: "",
        approvalEvidence: "",
        previousVersion: "",
      }),
    ).toStrictEqual(validProposal);
    expect(
      validateSkillProposal({
        ...validProposal,
        licenseNotice: 1,
        approvalEvidence: 1,
        previousVersion: 1,
      }),
    ).toStrictEqual(validProposal);

    const withOptional = validateSkillProposal({
      ...validProposal,
      licenseNotice: "MIT",
      approvalEvidence: "Reviewed",
      previousVersion: "0.9.0",
    });
    expect(withOptional).toStrictEqual({
      ...validProposal,
      licenseNotice: "MIT",
      approvalEvidence: "Reviewed",
      previousVersion: "0.9.0",
    });
    expect(Object.keys(withOptional)).toEqual([
      "schemaVersion",
      "id",
      "name",
      "version",
      "state",
      "sourceTaskIds",
      "observedPattern",
      "confidence",
      "uncertainty",
      "requestedCapabilities",
      "supportedProfiles",
      "validationExpectations",
      "privacyImpact",
      "licenseNotice",
      "trustClass",
      "content",
      "approvalEvidence",
      "previousVersion",
      "createdAt",
      "updatedAt",
    ]);
    expect(JSON.stringify(withOptional)).toBe(
      '{"schemaVersion":"1","id":"prop-001","name":"auth-guard-pattern","version":"1.0.0","state":"proposed","sourceTaskIds":["task-101"],"observedPattern":"Pattern X","confidence":0.85,"uncertainty":"Low risk","requestedCapabilities":["auth"],"supportedProfiles":["api"],"validationExpectations":["Pass unit tests"],"privacyImpact":"None","licenseNotice":"MIT","trustClass":"agent-generated","content":"# Instructions","approvalEvidence":"Reviewed","previousVersion":"0.9.0","createdAt":"2026-07-26T00:00:00.000Z","updatedAt":"2026-07-26T00:00:00.000Z"}',
    );
    expect(
      validateSkillProposal({
        ...validProposal,
        licenseNotice: " ",
        approvalEvidence: " ",
        previousVersion: " ",
      }),
    ).toMatchObject({
      licenseNotice: " ",
      approvalEvidence: " ",
      previousVersion: " ",
    });

    expect(
      validateSkillProposal({
        ...validProposal,
        state: "approved",
      }),
    ).toMatchObject({ state: "approved" });
    expect(
      validateSkillProposal({
        ...validProposal,
        state: "active",
      }),
    ).not.toHaveProperty("approvalEvidence");
  });
});
