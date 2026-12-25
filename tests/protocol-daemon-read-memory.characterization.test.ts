import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MEMORY_EVALUATIONS_LIST_METHOD,
  MEMORY_SEARCH_METHOD,
  PROTOCOL_VERSION,
  SECURITY_AUDIT_METHOD,
  createMemoryEvaluationsListRequest,
  createMemoryEvaluationsListResponse,
  createMemorySearchRequest,
  createMemorySearchResponse,
  createSecurityAuditRequest,
  createSecurityAuditResponse,
  parseDaemonRequest,
  parseSerializedRequest,
  serializeRequest,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const memoryPath = "packages/protocol/src/daemon-read/daemon-read-memory.ts";

const packageExports = {
  ".": "./src/index.ts",
  "./model-adapter": "./src/model-adapter.ts",
  "./neutron-runtime": "./src/neutron/runtime/neutron-runtime.ts",
  "./neutron-mutation": "./src/neutron/mutation/neutron-mutation.ts",
  "./neutron-session": "./src/neutron/session/neutron-session-rpc.ts",
  "./neutron-graph": "./src/neutron/graph/neutron-graph-rpc.ts",
  "./engineering-assessment": "./src/engineering-assessment.ts",
  "./engineering-quality": "./src/engineering-quality.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 1267, physicalLines: 1322 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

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

describe("protocol daemon-read memory and security audit contracts", () => {
  it("locks method strings, barrel metrics, and public names", async () => {
    expect(SECURITY_AUDIT_METHOD).toBe("intentloom.security.audit.v1");
    expect(MEMORY_SEARCH_METHOD).toBe("intentloom.memory.search.v1");
    expect(MEMORY_EVALUATIONS_LIST_METHOD).toBe(
      "intentloom.memory.evaluations.list.v1",
    );
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(existsSync(memoryPath)).toBe(false);
    expect(source).toContain("export interface SecurityAuditParams {");
    expect(source).toContain("export interface SecurityAuditResult {");
    expect(source).toContain("export type SecurityAuditRequest =");
    expect(source).toContain("export type SecurityAuditResponse =");
    expect(source).toContain("export interface MemorySearchParams {");
    expect(source).toContain("export interface MemorySearchResultPayload {");
    expect(source).toContain("export type MemorySearchRequest =");
    expect(source).toContain("export type MemorySearchResponse =");
    expect(source).toContain("export interface MemoryEvaluationsListParams {");
    expect(source).toContain(
      "export interface MemoryEvaluationsListResultPayload {",
    );
    expect(source).toContain("export type MemoryEvaluationsListRequest =");
    expect(source).toContain("export type MemoryEvaluationsListResponse =");
    expect(source).toContain("export function createSecurityAuditRequest(");
    expect(source).toContain("export function createMemorySearchRequest(");
    expect(source).toContain(
      "export function createMemoryEvaluationsListRequest(",
    );
    expect(source).toContain("export function createSecurityAuditResponse(");
    expect(source).toContain("export function createMemorySearchResponse(");
    expect(source).toContain(
      "export function createMemoryEvaluationsListResponse(",
    );
    expect(source).toContain("export function parseDaemonRequest(");
    expect(source).toContain("export function serializeRequest(");
    expect(source).toContain("if (value.method === SECURITY_AUDIT_METHOD)");
    expect(source).toContain("if (value.method === MEMORY_SEARCH_METHOD)");
    expect(source).toContain(
      "if (value.method === MEMORY_EVALUATIONS_LIST_METHOD)",
    );
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-memory");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.createSecurityAuditRequest).toBe("function");
    expect(typeof protocol.createSecurityAuditResponse).toBe("function");
    expect(typeof protocol.createMemorySearchRequest).toBe("function");
    expect(typeof protocol.createMemorySearchResponse).toBe("function");
    expect(typeof protocol.createMemoryEvaluationsListRequest).toBe("function");
    expect(typeof protocol.createMemoryEvaluationsListResponse).toBe(
      "function",
    );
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

  it("locks security audit and memory request factories, serialization, and dispatcher parsing", () => {
    const audit = createSecurityAuditRequest("audit-1", {
      root: "/project",
      projectId: "p1",
    });
    expect(audit).toEqual({
      jsonrpc: "2.0",
      id: "audit-1",
      method: SECURITY_AUDIT_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        projectId: "p1",
      },
    });
    expect(
      createSecurityAuditRequest(1, { root: "", projectId: "" }).params,
    ).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "",
      projectId: "",
    });
    expect(serializeRequest(audit)).toBe(
      '{"jsonrpc":"2.0","id":"audit-1","method":"intentloom.security.audit.v1","params":{"protocolVersion":1,"root":"/project","projectId":"p1"}}',
    );
    expect(Buffer.byteLength(serializeRequest(audit))).toBe(138);
    expect(parseSerializedRequest(serializeRequest(audit))).toEqual(audit);
    expect(parseDaemonRequest(audit)).toEqual(audit);
    expect(
      parseDaemonRequest({
        ...audit,
        extra: true,
        params: { ...audit.params, extra: true },
      }),
    ).toEqual(audit);

    const search = createMemorySearchRequest("mem-1", {
      root: "/project",
      query: "pattern",
    });
    expect(search).toEqual({
      jsonrpc: "2.0",
      id: "mem-1",
      method: MEMORY_SEARCH_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        query: "pattern",
      },
    });
    expect(
      createMemorySearchRequest(2, { root: "", query: "" }).params,
    ).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "",
      query: "",
    });
    expect(serializeRequest(search)).toBe(
      '{"jsonrpc":"2.0","id":"mem-1","method":"intentloom.memory.search.v1","params":{"protocolVersion":1,"root":"/project","query":"pattern"}}',
    );
    expect(Buffer.byteLength(serializeRequest(search))).toBe(136);
    expect(parseSerializedRequest(serializeRequest(search))).toEqual(search);
    expect(parseDaemonRequest(search)).toEqual(search);

    const evaluations = createMemoryEvaluationsListRequest("eval-1", {
      root: "/project",
    });
    expect(evaluations.params).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
    });
    expect(serializeRequest(evaluations)).toBe(
      '{"jsonrpc":"2.0","id":"eval-1","method":"intentloom.memory.evaluations.list.v1","params":{"protocolVersion":1,"root":"/project"}}',
    );
    expect(Buffer.byteLength(serializeRequest(evaluations))).toBe(129);
    expect(parseDaemonRequest(evaluations)).toEqual(evaluations);

    const filtered = createMemoryEvaluationsListRequest("eval-2", {
      root: "/project",
      skillId: "s1",
      outcome: "passed",
    });
    expect(filtered.params).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
      skillId: "s1",
      outcome: "passed",
    });
    expect(serializeRequest(filtered)).toBe(
      '{"jsonrpc":"2.0","id":"eval-2","method":"intentloom.memory.evaluations.list.v1","params":{"protocolVersion":1,"root":"/project","skillId":"s1","outcome":"passed"}}',
    );
    expect(Buffer.byteLength(serializeRequest(filtered))).toBe(163);
    expect(parseDaemonRequest(filtered)).toEqual(filtered);
    expect(
      createMemoryEvaluationsListRequest(3, {
        root: "/p",
        skillId: "",
      }).params,
    ).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "/p",
      skillId: "",
    });
    expect(
      createMemoryEvaluationsListRequest(4, {
        root: "/p",
        outcome: "failed" as never,
      }).params.outcome,
    ).toBe("failed");
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: MEMORY_EVALUATIONS_LIST_METHOD,
        params: {
          protocolVersion: PROTOCOL_VERSION,
          root: "/p",
          skillId: "",
        },
      }),
    ).toEqual({
      jsonrpc: "2.0",
      id: 1,
      method: MEMORY_EVALUATIONS_LIST_METHOD,
      params: { protocolVersion: PROTOCOL_VERSION, root: "/p" },
    });
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: MEMORY_EVALUATIONS_LIST_METHOD,
        params: {
          protocolVersion: PROTOCOL_VERSION,
          root: "/p",
          skillId: 12,
        },
      }).params,
    ).toEqual({ protocolVersion: PROTOCOL_VERSION, root: "/p" });
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: MEMORY_EVALUATIONS_LIST_METHOD,
        params: {
          protocolVersion: PROTOCOL_VERSION,
          root: "/p",
          outcome: "failed",
        },
      }).params.outcome,
    ).toBe("failed");
  });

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
