import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  MEMORY_EVALUATIONS_LIST_METHOD,
  MEMORY_SEARCH_METHOD,
  PROTOCOL_VERSION,
  SECURITY_AUDIT_METHOD,
  createMemoryEvaluationsListRequest,
  createMemorySearchRequest,
  createSecurityAuditRequest,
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
const memoryMetrics = { effectiveCodeLines: 144, physicalLines: 153 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

describe("protocol daemon-read memory and security audit contracts", () => {
  it("locks method strings, barrel metrics, and public names", async () => {
    expect(SECURITY_AUDIT_METHOD).toBe("intentloom.security.audit.v1");
    expect(MEMORY_SEARCH_METHOD).toBe("intentloom.memory.search.v1");
    expect(MEMORY_EVALUATIONS_LIST_METHOD).toBe(
      "intentloom.memory.evaluations.list.v1",
    );
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    const memorySource = readFileSync(memoryPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(memorySource, memoryPath)).toMatchObject(
      memoryMetrics,
    );
    expect(existsSync(memoryPath)).toBe(true);
    expect(memorySource).toContain("export interface SecurityAuditParams {");
    expect(memorySource).toContain("export interface SecurityAuditResult {");
    expect(memorySource).toContain("export type SecurityAuditRequest =");
    expect(memorySource).toContain("export type SecurityAuditResponse =");
    expect(memorySource).toContain("export interface MemorySearchParams {");
    expect(memorySource).toContain(
      "export interface MemorySearchResultPayload {",
    );
    expect(memorySource).toContain("export type MemorySearchRequest =");
    expect(memorySource).toContain("export type MemorySearchResponse =");
    expect(memorySource).toContain(
      "export interface MemoryEvaluationsListParams {",
    );
    expect(memorySource).toContain(
      "export interface MemoryEvaluationsListResultPayload {",
    );
    expect(memorySource).toContain(
      "export type MemoryEvaluationsListRequest =",
    );
    expect(memorySource).toContain(
      "export type MemoryEvaluationsListResponse =",
    );
    expect(memorySource).toContain(
      "export function createSecurityAuditRequest(",
    );
    expect(memorySource).toContain(
      "export function createMemorySearchRequest(",
    );
    expect(memorySource).toContain(
      "export function createMemoryEvaluationsListRequest(",
    );
    expect(memorySource).toContain(
      "export function createSecurityAuditResponse(",
    );
    expect(memorySource).toContain(
      "export function createMemorySearchResponse(",
    );
    expect(memorySource).toContain(
      "export function createMemoryEvaluationsListResponse(",
    );
    expect(memorySource).toContain(
      'from "../security/security-continuous-audit.js"',
    );
    expect(memorySource).toContain(
      'from "../persistent-memory/persistent-memory-item.js"',
    );
    expect(memorySource).toContain('from "../skill/skill-evaluation.js"');
    expect(memorySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain("export interface SecurityAuditParams {");
    expect(source).not.toContain("export function createSecurityAuditRequest(");
    expect(source).not.toContain("export function createMemorySearchRequest(");
    expect(source).not.toContain(
      "export function createMemoryEvaluationsListRequest(",
    );
    expect(source).not.toContain(
      "export function createSecurityAuditResponse(",
    );
    expect(source).not.toContain("export function createMemorySearchResponse(");
    expect(source).not.toContain(
      "export function createMemoryEvaluationsListResponse(",
    );
    expect(source).toContain('from "./daemon-read/daemon-read-memory.js"');
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    const parseSource = readFileSync(
      "packages/protocol/src/daemon-read/daemon-read-dispatch-parse.ts",
      "utf8",
    );
    expect(parseSource).toContain(
      "if (value.method === SECURITY_AUDIT_METHOD)",
    );
    expect(parseSource).toContain("if (value.method === MEMORY_SEARCH_METHOD)");
    expect(parseSource).toContain(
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
});
