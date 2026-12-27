import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  APPROVED_APPLY_METHOD,
  PROTOCOL_VERSION,
  SESSION_GET_METHOD,
  createApprovedApplyRpcRequest,
  createSessionGetRequest,
  createSessionGetResponse,
  parseDaemonRequest,
  parseSerializedRequest,
  serializeRequest,
} from "@intentloom/protocol";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolRoot = "packages/protocol/src";
const sessionPath = "packages/protocol/src/daemon-read/daemon-read-session.ts";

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
  "./approved-apply": "./src/approved-apply/approved-apply.ts",
  "./jsonrpc": "./src/jsonrpc.ts",
  "./protocol-validation-error": "./src/protocol-validation-error.ts",
} as const;

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const sessionMetrics = { effectiveCodeLines: 77, physicalLines: 82 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const session = {
  schemaVersion: "1" as const,
  sessionId: "s1",
  projectId: "p1",
  state: "active" as const,
  activeTask: "t",
  unresolvedQuestions: [] as string[],
  decisions: [] as string[],
  outcomes: [] as string[],
  trustClass: "local-observed-unverified" as const,
  retentionPolicy: "ephemeral" as const,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const applyRequest = {
  schemaVersion: 1 as const,
  targetResourceId: "r1",
  plan: {
    schemaVersion: 1 as const,
    planDigest: "d",
    projectStateDigest: "s",
    targetRoot: "/p",
    changedPaths: ["a"],
  },
  grantedApprovals: ["a"],
};

describe("protocol daemon-read session get and approved apply contracts", () => {
  it("locks method strings, barrel metrics, and public names", async () => {
    expect(SESSION_GET_METHOD).toBe("intentloom.session.get.v1");
    expect(APPROVED_APPLY_METHOD).toBe("intentloom.project.approvedApply.v1");
    expect(PROTOCOL_VERSION).toBe(1);

    const source = readFileSync(indexPath, "utf8");
    const sessionSource = readFileSync(sessionPath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(sessionSource, sessionPath)).toMatchObject(
      sessionMetrics,
    );
    expect(existsSync(sessionPath)).toBe(true);
    expect(sessionSource).toContain("export interface SessionGetParams {");
    expect(sessionSource).toContain(
      "export interface SessionGetResultPayload {",
    );
    expect(sessionSource).toContain("export type SessionGetRequest =");
    expect(sessionSource).toContain("export type SessionGetResponse =");
    expect(sessionSource).toContain("export interface ApprovedApplyParams {");
    expect(sessionSource).toContain("export type ApprovedApplyRpcRequest =");
    expect(sessionSource).toContain("export type ApprovedApplyRpcResponse =");
    expect(sessionSource).toContain("export function createSessionGetRequest(");
    expect(sessionSource).toContain(
      "export function createApprovedApplyRpcRequest(",
    );
    expect(sessionSource).toContain(
      "export function createSessionGetResponse(",
    );
    expect(sessionSource).not.toContain(
      "export function createApprovedApplyRpcResponse(",
    );
    expect(sessionSource).toContain(
      'from "../approved-apply/approved-apply.js"',
    );
    expect(sessionSource).toContain(
      'from "../agent-session/agent-session-item.js"',
    );
    expect(sessionSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(source).not.toContain("export interface SessionGetParams {");
    expect(source).not.toContain("export interface ApprovedApplyParams {");
    expect(source).not.toContain("export function createSessionGetRequest(");
    expect(source).not.toContain(
      "export function createApprovedApplyRpcRequest(",
    );
    expect(source).not.toContain("export function createSessionGetResponse(");
    expect(source).not.toContain(
      "export function createApprovedApplyRpcResponse(",
    );
    expect(source).toContain('from "./daemon-read/daemon-read-session.js"');
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    const parseSource = readFileSync(
      "packages/protocol/src/daemon-read/daemon-read-dispatch-parse.ts",
      "utf8",
    );
    expect(parseSource).toContain("if (value.method === SESSION_GET_METHOD)");
    expect(parseSource).toContain(
      "if (value.method === APPROVED_APPLY_METHOD)",
    );
    expect(source).toContain('from "./approved-apply/approved-apply.js"');
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-session");

    const protocol = await import("@intentloom/protocol");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.createSessionGetRequest).toBe("function");
    expect(typeof protocol.createSessionGetResponse).toBe("function");
    expect(typeof protocol.createApprovedApplyRpcRequest).toBe("function");
    expect(protocol).not.toHaveProperty("createApprovedApplyRpcResponse");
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

  it("locks session get and approved apply factories, serialization, and dispatcher parsing", () => {
    const sessionGet = createSessionGetRequest("s1", {
      root: "/project",
      sessionId: "sess-1",
    });
    expect(sessionGet).toEqual({
      jsonrpc: "2.0",
      id: "s1",
      method: SESSION_GET_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        sessionId: "sess-1",
      },
    });
    expect(
      createSessionGetRequest(1, { root: "", sessionId: "" }).params,
    ).toEqual({
      protocolVersion: PROTOCOL_VERSION,
      root: "",
      sessionId: "",
    });
    expect(serializeRequest(sessionGet)).toBe(
      '{"jsonrpc":"2.0","id":"s1","method":"intentloom.session.get.v1","params":{"protocolVersion":1,"root":"/project","sessionId":"sess-1"}}',
    );
    expect(Buffer.byteLength(serializeRequest(sessionGet))).toBe(134);
    expect(parseSerializedRequest(serializeRequest(sessionGet))).toEqual(
      sessionGet,
    );
    expect(parseDaemonRequest(sessionGet)).toEqual(sessionGet);
    expect(
      parseDaemonRequest({
        ...sessionGet,
        extra: true,
        params: { ...sessionGet.params, extra: true },
      }),
    ).toEqual(sessionGet);

    const apply = createApprovedApplyRpcRequest("a1", applyRequest);
    expect(apply).toEqual({
      jsonrpc: "2.0",
      id: "a1",
      method: APPROVED_APPLY_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        request: applyRequest,
      },
    });
    expect(apply.params.request).toBe(applyRequest);
    expect(
      createApprovedApplyRpcRequest(1, { bogus: true } as never).params.request,
    ).toEqual({ bogus: true });
    expect(serializeRequest(apply)).toBe(
      '{"jsonrpc":"2.0","id":"a1","method":"intentloom.project.approvedApply.v1","params":{"protocolVersion":1,"request":{"schemaVersion":1,"targetResourceId":"r1","plan":{"schemaVersion":1,"planDigest":"d","projectStateDigest":"s","targetRoot":"/p","changedPaths":["a"]},"grantedApprovals":["a"]}}}',
    );
    expect(Buffer.byteLength(serializeRequest(apply))).toBe(292);
    expect(parseSerializedRequest(serializeRequest(apply))).toEqual(apply);
    expect(parseDaemonRequest(apply)).toEqual(apply);
    expect(parseDaemonRequest(apply).params.request).toBe(apply.params.request);
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: APPROVED_APPLY_METHOD,
        params: {
          protocolVersion: PROTOCOL_VERSION,
          request: { ...applyRequest, extra: true },
          extra: true,
        },
      }),
    ).toEqual({
      jsonrpc: "2.0",
      id: 1,
      method: APPROVED_APPLY_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        request: { ...applyRequest, extra: true },
      },
    });
    expect(
      parseDaemonRequest({
        jsonrpc: "2.0",
        id: 1,
        method: APPROVED_APPLY_METHOD,
        params: {
          protocolVersion: PROTOCOL_VERSION,
          request: { bogus: true },
        },
      }).params.request,
    ).toEqual({ bogus: true });

    const found = createSessionGetResponse("s1", { session });
    expect(found.result.session).toBe(session);
    expect(JSON.stringify(found)).toBe(
      '{"jsonrpc":"2.0","id":"s1","result":{"protocolVersion":1,"session":{"schemaVersion":"1","sessionId":"s1","projectId":"p1","state":"active","activeTask":"t","unresolvedQuestions":[],"decisions":[],"outcomes":[],"trustClass":"local-observed-unverified","retentionPolicy":"ephemeral","createdAt":"2026-01-01T00:00:00.000Z","updatedAt":"2026-01-01T00:00:00.000Z"}}}',
    );
    expect(
      createSessionGetResponse("s2", { session: null }).result.session,
    ).toBe(null);
    expect(
      createSessionGetResponse("s3", {
        session: { bogus: true } as never,
      }).result.session,
    ).toEqual({ bogus: true });
  });
});
