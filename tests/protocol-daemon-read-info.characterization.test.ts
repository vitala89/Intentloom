import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DAEMON_INFO_METHOD,
  PROJECT_DIFF_METHOD,
  PROTOCOL_VERSION,
  QUALITY_CATALOG_METHOD,
  QUALITY_CHECKERS_METHOD,
  QUALITY_GRAPH_METHOD,
  QUALITY_STANDARDS_METHOD,
  createDaemonInfoRequest,
  createDaemonInfoResponse,
  createProjectDiffRequest,
  createProjectDiffResponse,
  createQualityCatalogResponse,
  createQualityCheckersResponse,
  createQualityGraphResponse,
  createQualityStandardsResponse,
  parseDaemonInfoResponse,
  parseDaemonRequest,
  parseProjectDiffResponse,
  parseQualityCatalogResponse,
  parseQualityCheckersResponse,
  parseQualityGraphResponse,
  parseQualityStandardsResponse,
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
const infoPath = "packages/protocol/src/daemon-read/daemon-read-info.ts";
const qualityPath = "packages/protocol/src/daemon-read/daemon-read-quality.ts";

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
const infoMetrics = { effectiveCodeLines: 249, physicalLines: 258 };
const qualityMetrics = { effectiveCodeLines: 53, physicalLines: 58 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const infoCapability = {
  method: DAEMON_INFO_METHOD,
  operation: "daemon.info",
  classification: "read-only" as const,
};

const infoLimits = {
  maxMessageBytes: 1024,
  maxResponseBytes: 2048,
  maxConnections: 4,
  requestTimeoutMs: 5000,
};

describe("protocol daemon-read info, diff, and quality contracts", () => {
  it("locks method strings, barrel metrics, and public names", async () => {
    expect(DAEMON_INFO_METHOD).toBe("intentloom.daemon.info.v1");
    expect(PROJECT_DIFF_METHOD).toBe("intentloom.project.diff.v1");
    expect(QUALITY_STANDARDS_METHOD).toBe("intentloom.quality.standards.v1");
    expect(QUALITY_CATALOG_METHOD).toBe("intentloom.quality.catalog.v1");
    expect(QUALITY_CHECKERS_METHOD).toBe("intentloom.quality.checkers.v1");
    expect(QUALITY_GRAPH_METHOD).toBe("intentloom.quality.graph.v1");
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    const infoSource = readFileSync(infoPath, "utf8");
    const qualitySource = readFileSync(qualityPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(infoSource, infoPath)).toMatchObject(
      infoMetrics,
    );
    expect(measureProductionSource(qualitySource, qualityPath)).toMatchObject(
      qualityMetrics,
    );
    expect(existsSync(infoPath)).toBe(true);
    expect(existsSync(qualityPath)).toBe(true);
    expect(infoSource).toContain("export function createDaemonInfoRequest(");
    expect(infoSource).toContain("export function parseDaemonInfoResponse(");
    expect(infoSource).toContain("export function parseProjectDiffResponse(");
    expect(infoSource).toContain("function parseDaemonInfoCapabilities(");
    expect(infoSource).toContain("function parseDaemonInfoLimits(");
    expect(infoSource).toContain("function parseDaemonInfoCompatibility(");
    expect(qualitySource).toContain("function parseQualityResponse(");
    expect(qualitySource).toContain(
      "export function parseQualityStandardsResponse(",
    );
    expect(qualitySource).not.toContain(
      "export function parseQualityResponse(",
    );
    expect(infoSource).toContain('from "../protocol-value/protocol-value.js"');
    expect(qualitySource).toContain(
      'from "../protocol-value/protocol-value.js"',
    );
    expect(infoSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(qualitySource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain("export function createDaemonInfoRequest(");
    expect(source).not.toContain("export function parseDaemonInfoResponse(");
    expect(source).not.toContain("function parseQualityResponse(");
    expect(source).toContain('from "./daemon-read/daemon-read-info.js"');
    expect(source).toContain('from "./daemon-read/daemon-read-quality.js"');
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-info");
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-quality");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.createDaemonInfoRequest).toBe("function");
    expect(typeof protocol.parseDaemonInfoResponse).toBe("function");
    expect(typeof protocol.createProjectDiffRequest).toBe("function");
    expect(typeof protocol.parseProjectDiffResponse).toBe("function");
    expect(typeof protocol.parseQualityStandardsResponse).toBe("function");
    expect(typeof protocol.parseQualityCatalogResponse).toBe("function");
    expect(typeof protocol.parseQualityCheckersResponse).toBe("function");
    expect(typeof protocol.parseQualityGraphResponse).toBe("function");
    expect("parseQualityResponse" in protocol).toBe(false);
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

  it("locks daemon info request defaults, serialization, and dispatcher parsing", () => {
    const defaults = createDaemonInfoRequest("info-1");
    expect(defaults).toEqual({
      jsonrpc: "2.0",
      id: "info-1",
      method: DAEMON_INFO_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        clientProtocolVersion: PROTOCOL_VERSION,
      },
    });
    expect(createDaemonInfoRequest(2, 2).params.clientProtocolVersion).toBe(2);

    const serialized = serializeRequest(defaults);
    expect(serialized).toBe(
      '{"jsonrpc":"2.0","id":"info-1","method":"intentloom.daemon.info.v1","params":{"protocolVersion":1,"clientProtocolVersion":1}}',
    );
    expect(parseSerializedRequest(serialized)).toEqual(defaults);
    expect(parseDaemonRequest(defaults)).toEqual(defaults);
    expect(
      parseDaemonRequest({
        ...defaults,
        extra: true,
        params: { ...defaults.params, extra: true },
      }),
    ).toEqual(defaults);
  });

  it("locks project diff request factories, optional fields, and serialization", () => {
    const adapters = ["codex"];
    const request = createProjectDiffRequest("diff-1", {
      root: "/project",
      profile: "generic",
      adapters,
    });
    expect(request).toEqual({
      jsonrpc: "2.0",
      id: "diff-1",
      method: PROJECT_DIFF_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        profile: "generic",
        adapters: ["codex"],
      },
    });
    expect(request.params.adapters).not.toBe(adapters);
    expect(createProjectDiffRequest(3, { root: "/project" }).params).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
    });
    expect(createProjectDiffRequest(4, { root: "" }).params.root).toBe("");

    const serialized = serializeRequest(request);
    expect(serialized).toBe(
      '{"jsonrpc":"2.0","id":"diff-1","method":"intentloom.project.diff.v1","params":{"protocolVersion":1,"root":"/project","profile":"generic","adapters":["codex"]}}',
    );
    expect(parseSerializedRequest(serialized)).toEqual(request);
    expect(parseDaemonRequest(request)).toEqual(request);
  });

  it("locks daemon info and project diff response factories and parsers", () => {
    const capabilities = [infoCapability];
    const info = createDaemonInfoResponse("info-1", {
      daemonVersion: "0.6.0-dev",
      capabilities,
      limits: infoLimits,
      compatibility: {
        status: "incompatible",
        clientProtocolVersion: 2,
        daemonProtocolVersion: PROTOCOL_VERSION,
        reason: "client protocol version is not supported",
      },
    });
    expect(info.result.protocolVersion).toBe(PROTOCOL_VERSION);
    expect(info.result.capabilities).not.toBe(capabilities);
    expect(info.result.capabilities[0]).not.toBe(capabilities[0]);
    expect(info.result.limits).not.toBe(infoLimits);
    expect(parseDaemonInfoResponse(info).result).toEqual(info.result);
    expect(
      parseDaemonInfoResponse({
        ...info,
        extra: true,
        result: {
          ...info.result,
          extra: true,
          compatibility: { ...info.result.compatibility, extra: true },
        },
      }).result,
    ).toEqual(info.result);
    expect(
      parseDaemonInfoResponse({
        ...info,
        result: {
          ...info.result,
          capabilities: [],
          compatibility: {
            status: "compatible",
            clientProtocolVersion: 1,
            daemonProtocolVersion: PROTOCOL_VERSION,
            reason: 12,
          },
        },
      }).result.compatibility,
    ).toEqual({
      status: "compatible",
      clientProtocolVersion: 1,
      daemonProtocolVersion: PROTOCOL_VERSION,
    });

    const changes = [
      {
        path: ".aif/config.yaml",
        kind: "create" as const,
        reason: "configuration is missing",
        content: "profile: generic\n",
      },
    ];
    const diagnostics = ["ok"];
    const diff = createProjectDiffResponse("diff-1", {
      operationVersion: 1,
      root: "/canonical/project",
      changes,
      diagnostics,
    });
    expect(diff.result.operationVersion).toBe(1);
    expect(diff.result.changes).not.toBe(changes);
    expect(diff.result.changes[0]).not.toBe(changes[0]);
    expect(diff.result.diagnostics).not.toBe(diagnostics);
    expect(parseProjectDiffResponse(diff).result).toEqual(diff.result);
    expect(
      parseProjectDiffResponse({
        ...diff,
        result: {
          ...diff.result,
          extra: true,
          changes: [{ ...changes[0], extra: true }],
        },
      }).result.changes[0],
    ).toEqual(changes[0]);
    expect(
      parseProjectDiffResponse(
        createProjectDiffResponse("diff-2", {
          operationVersion: 1,
          root: "/canonical/project",
          changes: [],
          diagnostics: [],
        }),
      ).result.changes,
    ).toEqual([]);
  });

  it("locks the four quality response parsers on accepted payloads", () => {
    const viewmodel = { title: "standards", nested: { ok: true } };
    const standards = createQualityStandardsResponse("quality-1", {
      viewmodel,
    });
    expect(parseQualityStandardsResponse(standards).result).toEqual(
      standards.result,
    );
    expect(parseQualityStandardsResponse(standards).result.viewmodel).toBe(
      standards.result.viewmodel,
    );
    expect(
      parseQualityStandardsResponse({
        ...standards,
        extra: true,
        result: { ...standards.result, extra: true, viewmodel: {} },
      }).result.viewmodel,
    ).toEqual({});

    const catalog = createQualityCatalogResponse("quality-2", {
      viewmodel: {},
    });
    const checkers = createQualityCheckersResponse("quality-3", {
      viewmodel: { checkers: [] },
    });
    const graph = createQualityGraphResponse("quality-4", {
      viewmodel: { nodes: [] },
    });
    expect(parseQualityCatalogResponse(catalog).result).toEqual(catalog.result);
    expect(parseQualityCheckersResponse(checkers).result).toEqual(
      checkers.result,
    );
    expect(parseQualityGraphResponse(graph).result).toEqual(graph.result);
  });
});
