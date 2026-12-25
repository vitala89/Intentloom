import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  APPROVED_APPLY_METHOD,
  DAEMON_INFO_METHOD,
  DOCTOR_METHOD,
  INSPECT_METHOD,
  PROJECT_DIFF_METHOD,
  PROJECT_TIMELINE_METHOD,
  PROTOCOL_VERSION,
  QUALITY_STANDARDS_METHOD,
  SESSION_GET_METHOD,
  SPECIALIZED_PACKS_CHECKS_METHOD,
  createApprovedApplyRpcRequest,
  createDaemonInfoRequest,
  createDoctorRequest,
  createInspectRequest,
  createProjectDiffRequest,
  createProjectTimelineRequest,
  createQualityStandardsRequest,
  createSessionGetRequest,
  createSpecializedPacksChecksRequest,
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

const dispatchPath =
  "packages/protocol/src/daemon-read/daemon-read-dispatch.ts";
const parsePath =
  "packages/protocol/src/daemon-read/daemon-read-dispatch-parse.ts";

const barrelMetrics = { effectiveCodeLines: 126, physicalLines: 136 };
const dispatchMetrics = { effectiveCodeLines: 206, physicalLines: 212 };
const parseMetrics = { effectiveCodeLines: 325, physicalLines: 332 };

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

describe("protocol daemon-read dispatcher contracts", () => {
  it("locks public names, barrel metrics, and package exports", async () => {
    const source = readFileSync(indexPath, "utf8");
    const dispatchSource = readFileSync(dispatchPath, "utf8");
    const parseSource = readFileSync(parsePath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(measureProductionSource(dispatchSource, dispatchPath)).toMatchObject(
      dispatchMetrics,
    );
    expect(measureProductionSource(parseSource, parsePath)).toMatchObject(
      parseMetrics,
    );
    expect(source).not.toContain("export function parseDaemonRequest(");
    expect(source).not.toContain("export function serializeRequest(");
    expect(source).not.toContain("export function parseSerializedRequest(");
    expect(source).not.toContain("export type DaemonRequest =");
    expect(source).not.toContain("export type DaemonResponse =");
    expect(source).toContain('from "./daemon-read/daemon-read-dispatch.js"');
    expect(dispatchSource).toContain("export function parseDaemonRequest(");
    expect(dispatchSource).toContain("export function serializeRequest(");
    expect(dispatchSource).toContain("export function parseSerializedRequest(");
    expect(dispatchSource).toContain("export type DaemonRequest =");
    expect(dispatchSource).toContain("export type DaemonResponse =");
    expect(dispatchSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(parseSource).not.toMatch(/from ["']\.\.\/index(?:\.js)?["']/);
    expect(parseSource).toContain(
      "export function parseProjectReadDaemonRequest(",
    );
    expect(parseSource).toContain("export function parseMemoryDaemonRequest(");
    expect(parseSource).toContain(
      "export function parseConformanceDaemonRequest(",
    );
    expect(parseSource).toContain("export function parseSessionDaemonRequest(");
    expect(parseSource).toContain("export function parseQualityDaemonRequest(");
    expect(source).toMatch(/^export type NeutronSubagentRole =/m);
    expect(source).toContain("export interface NeutronSubagentTaskRecord");

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./daemon-read-dispatch");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    expect(typeof protocol.parseDaemonRequest).toBe("function");
    expect(typeof protocol.serializeRequest).toBe("function");
    expect(typeof protocol.parseSerializedRequest).toBe("function");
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

  it("locks serializeRequest as JSON.stringify and dispatcher round-trips", () => {
    const info = createDaemonInfoRequest("info-1", 1);
    expect(serializeRequest(info)).toBe(JSON.stringify(info));
    expect(serializeRequest(info)).toBe(
      '{"jsonrpc":"2.0","id":"info-1","method":"intentloom.daemon.info.v1","params":{"protocolVersion":1,"clientProtocolVersion":1}}',
    );
    expect(parseSerializedRequest(serializeRequest(info))).toEqual(info);
    expect(parseDaemonRequest(info)).toEqual(info);

    const doctor = createDoctorRequest("doctor-1", {
      root: "/project",
      profile: "generic",
      adapters: ["codex"],
    });
    expect(doctor.method).toBe(DOCTOR_METHOD);
    expect(parseDaemonRequest(doctor)).toEqual(doctor);
    expect(
      parseDaemonRequest({
        ...doctor,
        extra: true,
        params: { ...doctor.params, extra: true },
      }),
    ).toEqual(doctor);

    const inspect = createInspectRequest("inspect-1", { root: "/project" });
    expect(inspect.method).toBe(INSPECT_METHOD);
    expect(parseDaemonRequest(inspect)).toEqual(inspect);

    const diff = createProjectDiffRequest("diff-1", {
      root: "/project",
      profile: "generic",
      adapters: ["codex"],
    });
    expect(diff.method).toBe(PROJECT_DIFF_METHOD);
    expect(parseSerializedRequest(serializeRequest(diff))).toEqual(diff);

    const timeline = createProjectTimelineRequest("timeline-1", {
      root: "/project",
      caseId: "release:project",
      limit: 50,
      timeoutMs: 30_000,
      maxOutputBytes: 1_048_576,
    });
    expect(timeline.method).toBe(PROJECT_TIMELINE_METHOD);
    expect(parseDaemonRequest(timeline)).toEqual(timeline);

    const session = createSessionGetRequest("session-1", {
      root: "/project",
      sessionId: "sess-1",
    });
    expect(session.method).toBe(SESSION_GET_METHOD);
    expect(parseDaemonRequest(session)).toEqual(session);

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
    const apply = createApprovedApplyRpcRequest("apply-1", applyRequest);
    expect(apply.method).toBe(APPROVED_APPLY_METHOD);
    expect(parseDaemonRequest(apply)).toEqual(apply);
    expect(parseDaemonRequest(apply).params.request).toBe(apply.params.request);

    const quality = createQualityStandardsRequest("quality-1", "/project");
    expect(quality.method).toBe(QUALITY_STANDARDS_METHOD);
    expect(parseDaemonRequest(quality)).toEqual(quality);

    const checks = createSpecializedPacksChecksRequest("checks-1", "/project");
    expect(checks.method).toBe(SPECIALIZED_PACKS_CHECKS_METHOD);
    expect(parseDaemonRequest(checks)).toEqual(checks);
    expect(
      parseDaemonRequest({
        ...checks,
        extra: true,
        params: { ...checks.params, extra: true },
      }),
    ).toEqual(checks);

    expect(DAEMON_INFO_METHOD).toBe("intentloom.daemon.info.v1");
    expect(PROTOCOL_VERSION).toBe(1);
  });
});
