import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  DOCTOR_METHOD,
  PROJECT_TIMELINE_METHOD,
  PROTOCOL_VERSION,
  ProtocolValidationError,
  createDoctorResponse,
  createInspectResponse,
  createProjectTimelineRequest,
  parseDaemonRequest,
  parseDoctorResponse,
  parseInspectResponse,
  validateConformanceTrendSummaryReport,
} from "../packages/protocol/src/index.js";
import {
  collectDependencyReport,
  cyclesForRoot,
  loadTrackedSources,
} from "../scripts/check-dependencies.mjs";
import { measureProductionSource } from "../scripts/production-file-metrics.mjs";

const indexPath = "packages/protocol/src/index.ts";
const protocolValuePath =
  "packages/protocol/src/protocol-value/protocol-value.ts";
const protocolRoot = "packages/protocol/src";
const privateHelpers = [
  "isObject",
  "requestId",
  "stringValue",
  "stringArray",
  "positiveInteger",
  "nonNegativeIntegerField",
] as const;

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
const protocolValueMetrics = {
  effectiveCodeLines: 47,
  physicalLines: 53,
};

const baselineExportNames = JSON.parse(
  readFileSync(
    new URL("./fixtures/protocol-b0-public-export-names.json", import.meta.url),
    "utf8",
  ),
) as string[];

const validInspect = createInspectResponse("inspect-ok", {
  projectId: "project-local",
  root: "/canonical/project",
});

const validDoctor = createDoctorResponse("doctor-ok", {
  findings: [],
  diagnostics: ["configuration is missing"],
  exitCode: 0,
});

const validTrendReport = {
  operationVersion: 1 as const,
  caseType: "release" as const,
  policyId: "policy:release-v1",
  reportCount: 2,
  findingCount: 4,
  statusCounts: {
    pass: 2,
    violation: 1,
    "missing-evidence": 1,
    "ambiguous-evidence": 0,
    unsupported: 0,
  },
  severityCounts: { error: 1, warning: 1, info: 2 },
};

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

function timelineRequest(params: Record<string, unknown>): unknown {
  return {
    jsonrpc: "2.0",
    id: "timeline-1",
    method: PROJECT_TIMELINE_METHOD,
    params: {
      protocolVersion: PROTOCOL_VERSION,
      root: "/project",
      caseId: "release:project",
      limit: 50,
      timeoutMs: 30_000,
      maxOutputBytes: 1_048_576,
      ...params,
    },
  };
}

describe("protocol private value helpers (P2.B0 Stage A)", () => {
  it("records barrel and protocol-value metrics, package exports, and public name set", async () => {
    const source = readFileSync(indexPath, "utf8");
    const protocolValueSource = readFileSync(protocolValuePath, "utf8");
    expect(measureProductionSource(source, indexPath)).toMatchObject(
      barrelMetrics,
    );
    expect(
      measureProductionSource(protocolValueSource, protocolValuePath),
    ).toMatchObject(protocolValueMetrics);
    expect(source).toContain('from "./protocol-value/protocol-value.js"');
    expect(protocolValueSource).toContain(
      'from "../protocol-validation-error.js"',
    );
    expect(protocolValueSource).toContain('from "../jsonrpc.js"');

    const packageJson = JSON.parse(
      readFileSync("packages/protocol/package.json", "utf8"),
    ) as { exports: Record<string, string> };
    expect(packageJson.exports).toEqual(packageExports);
    expect(packageJson.exports).not.toHaveProperty("./protocol-value");

    const protocol = await import("../packages/protocol/src/index.js");
    const names = Object.keys(protocol).toSorted();
    expect(names).toEqual(baselineExportNames);
    expect(names).toHaveLength(514);
    for (const helper of privateHelpers) {
      expect(names).not.toContain(helper);
      expect(source).not.toMatch(
        new RegExp(`^export (?:async )?function ${helper}\\(`, "m"),
      );
      expect(source).not.toMatch(
        new RegExp(`^export \\{[^}]*\\b${helper}\\b`, "m"),
      );
      expect(source).not.toMatch(new RegExp(`^function ${helper}\\(`, "m"));
      expect(protocolValueSource).toMatch(
        new RegExp(`^export function ${helper}\\(`, "m"),
      );
    }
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
  });

  it("locks isObject and requestId success, rejection, and precedence", () => {
    const accepted = parseDaemonRequest({
      jsonrpc: "2.0",
      id: "doctor-1",
      method: DOCTOR_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        profile: "generic",
        adapters: ["codex"],
      },
    });
    expect(accepted.id).toBe("doctor-1");
    expect(accepted.method).toBe(DOCTOR_METHOD);

    const numeric = parseDaemonRequest({
      jsonrpc: "2.0",
      id: 42,
      method: DOCTOR_METHOD,
      params: {
        protocolVersion: PROTOCOL_VERSION,
        root: "/project",
        profile: "generic",
        adapters: [],
      },
    });
    expect(numeric.id).toBe(42);

    expect(thrownProtocolError(() => parseDaemonRequest(null))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(thrownProtocolError(() => parseDaemonRequest([]))).toEqual({
      code: -32600,
      message: "jsonrpc must equal 2.0",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "1.0",
          id: true,
          method: "not-a-method",
          params: "bad",
        }),
      ),
    ).toEqual({ code: -32600, message: "jsonrpc must equal 2.0" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: true,
          method: "not-a-method",
          params: "bad",
        }),
      ),
    ).toEqual({
      code: -32600,
      message: "request id must be a string or number",
    });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: "ok",
          method: "not-a-method",
          params: "bad",
        }),
      ),
    ).toEqual({ code: -32601, message: "unsupported protocol method" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest({
          jsonrpc: "2.0",
          id: "ok",
          method: DOCTOR_METHOD,
          params: "bad",
        }),
      ),
    ).toEqual({ code: -32602, message: "params must be an object" });
  });

  it("locks stringValue success, rejection, and field precedence", () => {
    expect(parseInspectResponse(validInspect).result.root).toBe(
      "/canonical/project",
    );
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          ...validInspect,
          result: { ...validInspect.result, root: "" },
        }),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseInspectResponse({
          ...validInspect,
          result: { ...validInspect.result, root: 7, projectId: "" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "projectId must be a non-empty string",
    });
  });

  it("locks stringArray success and rejection through parseDoctorResponse", () => {
    expect(parseDoctorResponse(validDoctor).result.diagnostics).toEqual([
      "configuration is missing",
    ]);
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, diagnostics: [1] },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "diagnostics must be an array of strings",
    });
    expect(
      thrownProtocolError(() =>
        parseDoctorResponse({
          ...validDoctor,
          result: { ...validDoctor.result, diagnostics: "nope" },
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "diagnostics must be an array of strings",
    });
  });

  it("locks positiveInteger success, rejection, and timeline field precedence", () => {
    const accepted = parseDaemonRequest(timelineRequest({}));
    expect(accepted).toMatchObject({
      method: PROJECT_TIMELINE_METHOD,
      params: { limit: 50, timeoutMs: 30_000, maxOutputBytes: 1_048_576 },
    });
    expect(
      createProjectTimelineRequest("factory-ok", {
        root: "/project",
        caseId: "release:project",
      }).params.limit,
    ).toBe(50);

    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineRequest({ limit: 0 })),
      ),
    ).toEqual({ code: -32602, message: "limit must be a positive integer" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(timelineRequest({ limit: 1.5 })),
      ),
    ).toEqual({ code: -32602, message: "limit must be a positive integer" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineRequest({ root: "", limit: 0, timeoutMs: 0 }),
        ),
      ),
    ).toEqual({ code: -32602, message: "root must be a non-empty string" });
    expect(
      thrownProtocolError(() =>
        parseDaemonRequest(
          timelineRequest({ caseId: "", timeoutMs: 0, maxOutputBytes: 0 }),
        ),
      ),
    ).toEqual({ code: -32602, message: "caseId must be a non-empty string" });
  });

  it("locks nonNegativeIntegerField success, rejection, and count precedence", () => {
    expect(validateConformanceTrendSummaryReport(validTrendReport)).toEqual(
      validTrendReport,
    );
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: 1.5,
          findingCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "reportCount must be a non-negative integer",
    });
    expect(
      thrownProtocolError(() =>
        validateConformanceTrendSummaryReport({
          ...validTrendReport,
          reportCount: 2,
          findingCount: -1,
        }),
      ),
    ).toEqual({
      code: -32602,
      message: "findingCount must be a non-negative integer",
    });
  });
});
