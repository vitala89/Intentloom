import { describe, expect, it } from "vitest";
import {
  PROTOCOL_VERSION,
  createMemoryEvaluationsListResponse,
  createMemorySearchResponse,
  createSecurityAuditResponse,
} from "../packages/protocol/src/index.js";

const validReport = {
  schemaVersion: "1" as const,
  projectId: "proj-1",
  healthScore: 90,
  invariantChecks: [
    {
      invariantId: 1,
      title: "Network access disabled by default",
      status: "passed" as const,
      details: "Network access disabled by default",
    },
  ],
  auditHash: "abc",
  auditedAt: "2026-01-01T00:00:00.000Z",
};

const validItem = {
  schemaVersion: "1" as const,
  id: "mem-1",
  projectId: "proj-1",
  classification: "working-context" as const,
  lifecycleState: "proposed" as const,
  trustClass: "local-observed-unverified" as const,
  content: "c",
  provenance: "p",
  retentionState: "ephemeral" as const,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  audit: [] as string[],
};

const validEvaluation = {
  schemaVersion: "1" as const,
  id: "eval-001",
  skillId: "safe-code-format",
  proposalId: "prop-eval-001",
  outcome: "passed" as const,
  passed: true,
  contextCost: 45,
  toolSelectionScore: 1,
  capabilityScore: 1,
  securityPass: true,
  details: ["Security checks passed"],
  provenance: {
    runtime: "node-v22",
    provider: "local-evaluator",
    model: "eval-gate-v1",
    environment: "test-harness",
  },
  evaluatedAt: "2026-07-26T00:00:00.000Z",
};

describe("protocol daemon-read memory and security audit responses", () => {
  it("locks security audit and memory response factories without validating payloads", () => {
    const audit = createSecurityAuditResponse("audit-1", {
      report: validReport,
    });
    expect(audit).toEqual({
      jsonrpc: "2.0",
      id: "audit-1",
      result: { protocolVersion: PROTOCOL_VERSION, report: validReport },
    });
    expect(audit.result.report).toBe(validReport);
    expect(JSON.stringify(audit)).toBe(
      '{"jsonrpc":"2.0","id":"audit-1","result":{"protocolVersion":1,"report":{"schemaVersion":"1","projectId":"proj-1","healthScore":90,"invariantChecks":[{"invariantId":1,"title":"Network access disabled by default","status":"passed","details":"Network access disabled by default"}],"auditHash":"abc","auditedAt":"2026-01-01T00:00:00.000Z"}}}',
    );
    expect(
      createSecurityAuditResponse(1, {
        report: { bogus: true } as never,
      }).result.report,
    ).toEqual({ bogus: true });

    const items = [validItem];
    const search = createMemorySearchResponse("mem-1", {
      query: "pattern",
      items,
    });
    expect(search.result.items).not.toBe(items);
    expect(search.result.items[0]).toBe(items[0]);
    expect(search.result).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      query: "pattern",
      items: [validItem],
    });
    expect(JSON.stringify(search)).toBe(
      '{"jsonrpc":"2.0","id":"mem-1","result":{"protocolVersion":1,"query":"pattern","items":[{"schemaVersion":"1","id":"mem-1","projectId":"proj-1","classification":"working-context","lifecycleState":"proposed","trustClass":"local-observed-unverified","content":"c","provenance":"p","retentionState":"ephemeral","createdAt":"2026-01-01T00:00:00.000Z","updatedAt":"2026-01-01T00:00:00.000Z","audit":[]}]}}',
    );

    const evaluations = [validEvaluation];
    const listed = createMemoryEvaluationsListResponse("eval-1", {
      evaluations,
    });
    expect(listed.result.evaluations).not.toBe(evaluations);
    expect(listed.result.evaluations[0]).toBe(evaluations[0]);
    expect(listed.result).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      evaluations: [validEvaluation],
    });
    expect(JSON.stringify(listed)).toBe(
      '{"jsonrpc":"2.0","id":"eval-1","result":{"protocolVersion":1,"evaluations":[{"schemaVersion":"1","id":"eval-001","skillId":"safe-code-format","proposalId":"prop-eval-001","outcome":"passed","passed":true,"contextCost":45,"toolSelectionScore":1,"capabilityScore":1,"securityPass":true,"details":["Security checks passed"],"provenance":{"runtime":"node-v22","provider":"local-evaluator","model":"eval-gate-v1","environment":"test-harness"},"evaluatedAt":"2026-07-26T00:00:00.000Z"}]}}',
    );
  });
});
